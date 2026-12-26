/**
 * ============================================================================
 * KONFIGURASI MULTIPLAYER REAL-TIME (OPSIONAL — FIREBASE REALTIME DATABASE)
 * ============================================================================
 * Aplikasi ini otomatis menggunakan server WebSocket real-time bawaan (`/ws`)
 * agar bisa langsung dimainkan lintas perangkat (HP & laptop) tanpa setup.
 *
 * Jika Anda ingin menghubungkan ke Firebase Realtime Database milik sendiri,
 * isi variabel environment berikut di `.env` (prefiks `VITE_`):
 *
 *   VITE_FIREBASE_API_KEY="AIza..."
 *   VITE_FIREBASE_AUTH_DOMAIN="project-id.firebaseapp.com"
 *   VITE_FIREBASE_DATABASE_URL="https://project-id-default-rtdb.asia-southeast1.firebasedatabase.app"
 *   VITE_FIREBASE_PROJECT_ID="project-id"
 *   VITE_FIREBASE_APP_ID="1:123456:web:abcdef"
 *
 * Catatan: Jika kredensial Firebase belum diisi atau koneksi WebSocket
 * tidak tersedia (misal mode offline/pratinjau statis), sistem otomatis
 * fallback ke BroadcastChannel + localStorage sehingga tetap sinkron antar-tab
 * maupun simulasi lokal di satu perangkat.
 * ============================================================================
 */

import { applyGameAction, createInitialRoom, createLog } from '../utils/gameLogic';
import type { GameAction, GameRoomState, OrderMode, PawnColorId } from '../types/game';

export const FIREBASE_CONFIG = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

const STORAGE_PREFIX = 'monopoli_penginjilan_room_';
const CHANNEL_NAME = 'monopoli_penginjilan_sync_v1';

export type TransportCallbacks = {
  onState: (state: GameRoomState) => void;
  onError: (code: string, message: string) => void;
  onConnectionChange: (mode: 'websocket' | 'firebase' | 'broadcast', connected: boolean) => void;
};

class MultiplayerClient {
  private ws: WebSocket | null = null;
  private bc: BroadcastChannel | null = null;
  private callbacks: TransportCallbacks | null = null;
  private currentRoomCode: string | null = null;
  private currentPlayerId: string | null = null;
  private mode: 'websocket' | 'firebase' | 'broadcast' = 'websocket';
  private localRoom: GameRoomState | null = null;
  private isConnecting = false;
  private pendingMessages: string[] = [];

  public isFirebaseConfigured(): boolean {
    return Boolean(FIREBASE_CONFIG.databaseURL && FIREBASE_CONFIG.apiKey);
  }

  public init(callbacks: TransportCallbacks) {
    this.callbacks = callbacks;

    if (typeof BroadcastChannel !== 'undefined' && !this.bc) {
      this.bc = new BroadcastChannel(CHANNEL_NAME);
      this.bc.onmessage = (event) => {
        const data = event.data;
        if (!data || data.roomCode !== this.currentRoomCode) return;
        if (data.type === 'room:state' && data.state && this.mode === 'broadcast') {
          this.localRoom = data.state;
          this.callbacks?.onState(data.state);
        }
      };
    }

    this.connectWebSocket();
  }

  private getWsUrl(): string {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${protocol}//${window.location.host}/ws`;
  }

  private connectWebSocket() {
    if (typeof window === 'undefined' || this.isConnecting) return;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    this.isConnecting = true;
    try {
      const ws = new WebSocket(this.getWsUrl());
      this.ws = ws;

      const fallbackTimer = window.setTimeout(() => {
        if (ws.readyState !== WebSocket.OPEN) {
          ws.close();
          this.mode = 'broadcast';
          this.isConnecting = false;
          this.callbacks?.onConnectionChange('broadcast', true);
        }
      }, 2800);

      ws.onopen = () => {
        window.clearTimeout(fallbackTimer);
        this.isConnecting = false;
        this.mode = 'websocket';
        this.callbacks?.onConnectionChange('websocket', true);
        while (this.pendingMessages.length > 0) {
          const msg = this.pendingMessages.shift();
          if (msg) ws.send(msg);
        }
      };

      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg.type === 'room:state' && msg.state) {
            this.localRoom = msg.state;
            this.saveLocalBackup(msg.state);
            this.callbacks?.onState(msg.state);
          } else if (msg.type === 'room:error') {
            this.callbacks?.onError(msg.code || 'ERROR', msg.message || 'Unknown error');
          }
        } catch {
          // ignore malformed frames
        }
      };

      ws.onerror = () => {
        window.clearTimeout(fallbackTimer);
        this.isConnecting = false;
        if (this.mode !== 'broadcast') {
          this.mode = 'broadcast';
          this.callbacks?.onConnectionChange('broadcast', true);
        }
      };

      ws.onclose = () => {
        window.clearTimeout(fallbackTimer);
        this.isConnecting = false;
        if (this.mode === 'websocket') {
          this.callbacks?.onConnectionChange('broadcast', true);
          this.mode = 'broadcast';
        }
      };
    } catch {
      this.isConnecting = false;
      this.mode = 'broadcast';
      this.callbacks?.onConnectionChange('broadcast', true);
    }
  }

  private saveLocalBackup(state: GameRoomState) {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${state.roomCode}`, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }

  private loadLocalBackup(roomCode: string): GameRoomState | null {
    try {
      const raw = localStorage.getItem(`${STORAGE_PREFIX}${roomCode.toUpperCase()}`);
      return raw ? (JSON.parse(raw) as GameRoomState) : null;
    } catch {
      return null;
    }
  }

  private emitBroadcast(state: GameRoomState) {
    this.localRoom = state;
    this.saveLocalBackup(state);
    this.callbacks?.onState(state);
    this.bc?.postMessage({ type: 'room:state', roomCode: state.roomCode, state });
  }

  public createRoom(params: {
    roomCode: string;
    playerId: string;
    playerName: string;
    color: PawnColorId;
    orderMode: OrderMode;
    forceLocal?: boolean;
  }) {
    const code = params.roomCode.toUpperCase();
    this.currentRoomCode = code;
    this.currentPlayerId = params.playerId;

    if (params.forceLocal) {
      const room = createInitialRoom(
        code,
        { id: params.playerId, name: params.playerName, color: params.color },
        params.orderMode,
        'broadcast'
      );
      this.emitBroadcast(room);
      return;
    }

    const payload = JSON.stringify({
      type: 'room:create',
      roomCode: code,
      playerId: params.playerId,
      playerName: params.playerName,
      color: params.color,
      orderMode: params.orderMode,
    });

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(payload);
    } else if (this.isConnecting) {
      this.pendingMessages.push(payload);
      // Optimistically show local room until WS confirms
      const room = createInitialRoom(
        code,
        { id: params.playerId, name: params.playerName, color: params.color },
        params.orderMode,
        'broadcast'
      );
      this.localRoom = room;
      this.saveLocalBackup(room);
    } else {
      const room = createInitialRoom(
        code,
        { id: params.playerId, name: params.playerName, color: params.color },
        params.orderMode,
        'broadcast'
      );
      this.emitBroadcast(room);
    }
  }

  public joinRoom(params: {
    roomCode: string;
    playerId: string;
    playerName: string;
    color: PawnColorId;
  }) {
    const code = params.roomCode.toUpperCase();
    this.currentRoomCode = code;
    this.currentPlayerId = params.playerId;

    const payload = JSON.stringify({
      type: 'room:join',
      roomCode: code,
      playerId: params.playerId,
      playerName: params.playerName,
      color: params.color,
    });

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(payload);
      return;
    }

    if (this.isConnecting) {
      this.pendingMessages.push(payload);
      return;
    }

    // Fallback: BroadcastChannel + localStorage
    const backup = this.loadLocalBackup(code);
    if (!backup) {
      this.callbacks?.onError('NOT_FOUND', 'Room code not found.');
      return;
    }
    if (backup.players.length >= 4 && !backup.players.some((p) => p.id === params.playerId)) {
      this.callbacks?.onError('ROOM_FULL', 'Room is full (max 4 players).');
      return;
    }
    const existing = backup.players.some((p) => p.id === params.playerId);
    const updated: GameRoomState = existing
      ? backup
      : {
          ...backup,
          players: [
            ...backup.players,
            {
              id: params.playerId,
              name: params.playerName,
              color: params.color,
              isHost: false,
              isReady: false,
              isOnline: true,
              position: 0,
              skipTurns: 0,
              consecutiveDoubles: 0,
              ownedCardIds: [],
            },
          ],
          logs: [
            createLog(
              `${params.playerName} bergabung ke ruangan.`,
              `${params.playerName} joined the room.`,
              'info'
            ),
            ...backup.logs,
          ].slice(0, 60),
          updatedAt: Date.now(),
        };
    this.emitBroadcast(updated);
  }

  public sendAction(action: GameAction, forceLocal = false) {
    if (!this.currentRoomCode) return;

    if (!forceLocal && this.ws && this.ws.readyState === WebSocket.OPEN && this.mode === 'websocket') {
      this.ws.send(
        JSON.stringify({
          type: 'room:action',
          roomCode: this.currentRoomCode,
          action,
        })
      );
      return;
    }

    if (this.localRoom) {
      const next = applyGameAction(this.localRoom, action);
      this.emitBroadcast(next);
    }
  }

  public leaveRoom() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'room:leave' }));
    }
    this.currentRoomCode = null;
    this.currentPlayerId = null;
    this.localRoom = null;
  }

  public destroy() {
    this.ws?.close();
    this.bc?.close();
    this.ws = null;
    this.bc = null;
  }
}

export const multiplayerClient = new MultiplayerClient();
