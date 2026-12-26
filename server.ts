import http from 'http';
import path from 'path';
import fs from 'fs';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import {
  applyGameAction,
  createInitialRoom,
  createLog,
} from './src/utils/gameLogic.ts';
import type { GameAction, GameRoomState, OrderMode, PawnColorId } from './src/types/game.ts';

interface ClientMeta {
  roomCode: string;
  playerId: string;
  ws: WebSocket;
}

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

const rooms = new Map<string, GameRoomState>();
const roomSockets = new Map<string, Set<ClientMeta>>();

function broadcastRoom(roomCode: string) {
  const state = rooms.get(roomCode);
  const clients = roomSockets.get(roomCode);
  if (!state || !clients) return;
  const payload = JSON.stringify({ type: 'room:state', state });
  for (const client of clients) {
    if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(payload);
    }
  }
}

function sendError(ws: WebSocket, code: string, message: string) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type: 'room:error', code, message }));
  }
}

function markPresence(roomCode: string) {
  const state = rooms.get(roomCode);
  const clients = roomSockets.get(roomCode);
  if (!state) return;
  const onlineIds = new Set(Array.from(clients ?? []).map((c) => c.playerId));
  const updated: GameRoomState = {
    ...state,
    players: state.players.map((p) => ({
      ...p,
      isOnline: Boolean(p.isBot) || onlineIds.has(p.id),
    })),
    updatedAt: Date.now(),
  };
  rooms.set(roomCode, updated);
  broadcastRoom(roomCode);
}

// Cleanup empty rooms older than 6 hours
setInterval(() => {
  const cutoff = Date.now() - 6 * 60 * 60 * 1000;
  for (const [code, room] of rooms.entries()) {
    const clients = roomSockets.get(code);
    if ((!clients || clients.size === 0) && room.updatedAt < cutoff) {
      rooms.delete(code);
      roomSockets.delete(code);
    }
  }
}, 15 * 60 * 1000);

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, rooms: rooms.size });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    let clientMeta: ClientMeta | null = null;

    ws.on('message', (raw) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(raw));
      } catch {
        return;
      }

      const type = msg.type;

      if (type === 'room:create') {
        const roomCode = String(msg.roomCode || '').trim().toUpperCase();
        const playerId = String(msg.playerId || '');
        const playerName = String(msg.playerName || '').trim();
        const color = (msg.color as PawnColorId) || 'crimson';
        const orderMode = (msg.orderMode as OrderMode) || 'highest';

        if (!roomCode || !playerId || !playerName) {
          sendError(ws, 'INVALID', 'Invalid room creation request.');
          return;
        }

        const room = createInitialRoom(
          roomCode,
          { id: playerId, name: playerName, color },
          orderMode,
          'websocket'
        );
        rooms.set(roomCode, room);

        clientMeta = { roomCode, playerId, ws };
        const set = roomSockets.get(roomCode) ?? new Set<ClientMeta>();
        set.add(clientMeta);
        roomSockets.set(roomCode, set);

        broadcastRoom(roomCode);
        return;
      }

      if (type === 'room:join') {
        const roomCode = String(msg.roomCode || '').trim().toUpperCase();
        const playerId = String(msg.playerId || '');
        const playerName = String(msg.playerName || '').trim();
        const color = (msg.color as PawnColorId) || 'sapphire';

        const room = rooms.get(roomCode);
        if (!room) {
          sendError(ws, 'NOT_FOUND', 'Room code not found.');
          return;
        }

        const existing = room.players.find((p) => p.id === playerId);
        if (!existing) {
          if (room.players.length >= 4) {
            sendError(ws, 'ROOM_FULL', 'Room is full (max 4 players).');
            return;
          }
          const colorTaken = room.players.some((p) => p.color === color);
          const fallbackColors: PawnColorId[] = ['crimson', 'sapphire', 'emerald', 'amber'];
          const assignedColor = colorTaken
            ? fallbackColors.find((c) => !room.players.some((p) => p.color === c)) || color
            : color;

          const updated: GameRoomState = {
            ...room,
            players: [
              ...room.players,
              {
                id: playerId,
                name: playerName || 'Player',
                color: assignedColor,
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
                `${playerName} bergabung ke ruangan.`,
                `${playerName} joined the room.`,
                'info'
              ),
              ...room.logs,
            ].slice(0, 60),
            updatedAt: Date.now(),
          };
          rooms.set(roomCode, updated);
        }

        clientMeta = { roomCode, playerId, ws };
        const set = roomSockets.get(roomCode) ?? new Set<ClientMeta>();
        // Remove stale socket with same playerId
        for (const c of Array.from(set)) {
          if (c.playerId === playerId) set.delete(c);
        }
        set.add(clientMeta);
        roomSockets.set(roomCode, set);

        markPresence(roomCode);
        return;
      }

      if (type === 'room:leave') {
        if (clientMeta) {
          const set = roomSockets.get(clientMeta.roomCode);
          if (set) {
            set.delete(clientMeta);
            markPresence(clientMeta.roomCode);
          }
          clientMeta = null;
        }
        return;
      }

      if (type === 'room:action') {
        const roomCode = String(msg.roomCode || clientMeta?.roomCode || '').toUpperCase();
        const action = msg.action as GameAction | undefined;
        const room = rooms.get(roomCode);
        if (!room || !action) return;

        const nextState = applyGameAction(room, action);
        // Preserve online flags from active sockets
        const clients = roomSockets.get(roomCode);
        const onlineIds = new Set(Array.from(clients ?? []).map((c) => c.playerId));
        const syncedState: GameRoomState = {
          ...nextState,
          transportMode: 'websocket',
          players: nextState.players.map((p) => ({
            ...p,
            isOnline: Boolean(p.isBot) || onlineIds.has(p.id),
          })),
        };
        rooms.set(roomCode, syncedState);
        broadcastRoom(roomCode);
      }
    });

    ws.on('close', () => {
      if (clientMeta) {
        const set = roomSockets.get(clientMeta.roomCode);
        if (set) {
          set.delete(clientMeta);
          markPresence(clientMeta.roomCode);
        }
        clientMeta = null;
      }
    });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Monopoli Penginjilan server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server boot error:', err);
  process.exit(1);
});
