import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Sun,
  Moon,
  BookOpen,
  Layers,
  Dices,
  LogOut,
  RotateCcw,
  Copy,
  Check,
  SkipForward,
  ScrollText,
  Trophy,
  Bot,
} from 'lucide-react';
import { BOARD_TILES, CARD_BY_ID, PAWN_COLORS } from './data/gameData';
import { t } from './data/translations';
import {
  BoardTile,
  EvangelismCard,
  GameAction,
  GameRoomState,
  Language,
  OrderMode,
  PawnColorId,
  ThemeMode,
} from './types/game';
import {
  generateRoomCode,
  getPlayerWinProgress,
} from './utils/gameLogic';
import { getNextBotAction } from './utils/botAI';
import { multiplayerClient } from './services/multiplayerService';
import {
  playClaimSound,
  playClickSound,
  playDiceSound,
  playVictorySound,
} from './utils/sound';
import { Board3D } from './components/Board3D';
import { DicePair } from './components/DiceRoller';
import { LobbyView } from './components/LobbyView';
import { OrderRollView } from './components/OrderRollView';
import {
  CardCollectionModal,
  CardOfferModal,
  CardPreviewModal,
  ChallengeModal,
  ChurchMoveBar,
  ReflectionPrayerModal,
  RulesModal,
  TradeModal,
  VictoryModal,
} from './components/GameModals';

const STORAGE_LANG_KEY = 'mp_lang_v1';
const STORAGE_THEME_KEY = 'mp_theme_v1';
const STORAGE_PLAYER_ID_KEY = 'mp_player_id_v1';

function getOrCreatePlayerId(): string {
  try {
    const existing = localStorage.getItem(STORAGE_PLAYER_ID_KEY);
    if (existing) return existing;
    const id = `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    localStorage.setItem(STORAGE_PLAYER_ID_KEY, id);
    return id;
  } catch {
    return `p-${Math.random().toString(36).slice(2, 9)}`;
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      return saved === 'en' ? 'en' : 'id';
    } catch {
      return 'id';
    }
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [myPlayerId] = useState<string>(() => getOrCreatePlayerId());
  const [room, setRoom] = useState<GameRoomState | null>(null);
  const [isLocalMode, setIsLocalMode] = useState(false);
  const [connectionMode, setConnectionMode] = useState<'websocket' | 'firebase' | 'broadcast'>('websocket');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Animations & UI overlays
  const [diceRolling, setDiceRolling] = useState(false);
  const [challengeRolling, setChallengeRolling] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [showCollection, setShowCollection] = useState(false);
  const [collectionFilter, setCollectionFilter] = useState<
    'all' | 'mine' | 'story' | 'gospel' | 'activity' | 'witness'
  >('all');
  const [previewCard, setPreviewCard] = useState<EvangelismCard | null>(null);
  const [showReflection, setShowReflection] = useState(false);

  const prevSeqRef = useRef(0);
  const prevPhaseRef = useRef<string>('LOBBY');

  const initialJoinCode = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams(window.location.search);
    return (params.get('room') || '').toUpperCase().slice(0, 6);
  }, []);

  const copy = t(lang);

  // Sync theme class on <html> and persist
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Persist language without resetting game state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  // Connect real-time multiplayer client
  useEffect(() => {
    multiplayerClient.init({
      onState: (nextState) => {
        setErrorMsg(null);
        setRoom(nextState);
      },
      onError: (code, fallbackMsg) => {
        if (code === 'ROOM_FULL') setErrorMsg(UIErrorText(lang, 'full'));
        else if (code === 'NOT_FOUND') setErrorMsg(UIErrorText(lang, 'notFound'));
        else setErrorMsg(fallbackMsg);
      },
      onConnectionChange: (mode) => {
        setConnectionMode(mode);
      },
    });
    return () => multiplayerClient.destroy();
  }, []);

  // Trigger audio + dice tumble on remote/local rolls & victory
  useEffect(() => {
    if (!room) return;
    if (room.diceRollSeq > prevSeqRef.current) {
      prevSeqRef.current = room.diceRollSeq;
      playDiceSound();
      setDiceRolling(true);
      const timer = window.setTimeout(() => setDiceRolling(false), 520);
      return () => window.clearTimeout(timer);
    }
  }, [room?.diceRollSeq]);

  useEffect(() => {
    if (!room) return;
    if (prevPhaseRef.current !== 'VICTORY' && room.phase === 'VICTORY') {
      playVictorySound();
    }
    prevPhaseRef.current = room.phase;
  }, [room?.phase]);

  function UIErrorText(language: Language, kind: 'full' | 'notFound') {
    const c = t(language);
    return kind === 'full' ? c.errorRoomFull : c.errorRoomNotFound;
  }

  const dispatchAction = (action: GameAction) => {
    multiplayerClient.sendAction(action, isLocalMode);
  };

  const handleCreateRoom = (
    name: string,
    color: PawnColorId,
    orderMode: OrderMode,
    localOnly: boolean,
    withBot = false
  ) => {
    if (!name.trim()) {
      setErrorMsg(copy.errorNameRequired);
      return;
    }
    setErrorMsg(null);
    setIsLocalMode(localOnly);
    const code = generateRoomCode();
    playClickSound();
    multiplayerClient.createRoom({
      roomCode: code,
      playerId: myPlayerId,
      playerName: name.trim(),
      color,
      orderMode,
      forceLocal: localOnly,
    });
    if (withBot) {
      window.setTimeout(() => {
        multiplayerClient.sendAction({ type: 'ADD_BOT' }, localOnly);
      }, 60);
    }
  };

  const handleJoinRoom = (code: string, name: string, color: PawnColorId) => {
    if (!name.trim()) {
      setErrorMsg(copy.errorNameRequired);
      return;
    }
    if (code.trim().length < 4) {
      setErrorMsg(copy.errorCodeRequired);
      return;
    }
    setErrorMsg(null);
    setIsLocalMode(false);
    playClickSound();
    multiplayerClient.joinRoom({
      roomCode: code.trim().toUpperCase(),
      playerId: myPlayerId,
      playerName: name.trim(),
      color,
    });
  };

  const handleLeaveRoom = () => {
    multiplayerClient.leaveRoom();
    setRoom(null);
    setIsLocalMode(false);
    setErrorMsg(null);
    setShowReflection(false);
  };

  const handleCopyRoomCode = () => {
    if (!room) return;
    navigator.clipboard?.writeText(room.roomCode).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1600);
  };

  const connectionLabel =
    connectionMode === 'websocket'
      ? copy.connectionWs
      : connectionMode === 'firebase'
        ? copy.connectionFirebase
        : copy.connectionBroadcast;

  const isHost = Boolean(room && room.hostId === myPlayerId);
  const activePlayerId =
    room && room.phase === 'PLAYING' ? room.turnOrder[room.activeTurnIndex] ?? null : null;
  const activePlayer = room?.players.find((p) => p.id === activePlayerId) ?? null;
  const isBotTurn = Boolean(activePlayer?.isBot);
  const isMyTurn = Boolean(
    activePlayerId && !isBotTurn && (isLocalMode || activePlayerId === myPlayerId)
  );

  // Automatic Host-driven Bot AI runner
  useEffect(() => {
    if (!room || !isHost) return;
    const step = getNextBotAction(room);
    if (!step) return;
    const timer = window.setTimeout(() => {
      if (step.action.type === 'CLAIM_CARD') {
        playClaimSound();
      } else if (step.action.type === 'ROLL_CHALLENGE_DIE') {
        playDiceSound();
      }
      multiplayerClient.sendAction(step.action, isLocalMode);
    }, step.delayMs);
    return () => window.clearTimeout(timer);
  }, [room, isHost, isLocalMode]);

  const hasBlockingPending = Boolean(
    room?.pendingCardOffer ||
      room?.pendingChallenge ||
      room?.pendingChurchMove ||
      room?.pendingTrade
  );

  const allowedChurchTiles = (() => {
    if (!room?.pendingChurchMove) return [];
    const chOwner = room.players.find((p) => p.id === room.pendingChurchMove!.playerId);
    if (chOwner?.isBot) return [];
    if (isLocalMode || room.pendingChurchMove.playerId === myPlayerId) {
      return room.pendingChurchMove.allowedTileIndices;
    }
    return [];
  })();

  const handleTileClick = (tile: BoardTile) => {
    // If choosing a perpendicular move from Gereja
    if (room?.pendingChurchMove && allowedChurchTiles.includes(tile.index)) {
      playClickSound();
      dispatchAction({
        type: 'CHOOSE_CHURCH_TILE',
        playerId: room.pendingChurchMove.playerId,
        targetTileIndex: tile.index,
      });
      return;
    }

    // Otherwise open full 3D flip preview for any story/gospel card
    if (tile.cardId && CARD_BY_ID[tile.cardId]) {
      playClickSound();
      setPreviewCard(CARD_BY_ID[tile.cardId]);
    } else if (tile.kind === 'activity') {
      setCollectionFilter('activity');
      setShowCollection(true);
    } else if (tile.kind === 'witness') {
      setCollectionFilter('witness');
      setShowCollection(true);
    }
  };

  const handleDeckClick = (deck: 'story' | 'gospel' | 'activity' | 'witness') => {
    playClickSound();
    setCollectionFilter(deck);
    setShowCollection(true);
  };

  const handleChallengeRoll = () => {
    if (!room?.pendingChallenge) return;
    playDiceSound();
    setChallengeRolling(true);
    window.setTimeout(() => {
      setChallengeRolling(false);
      dispatchAction({
        type: 'ROLL_CHALLENGE_DIE',
        playerId: room.pendingChallenge!.playerId,
      });
    }, 420);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-200">
      {/* Clean Single-Row Top Bar */}
      <header className="sticky top-0 z-40 h-14 px-3 sm:px-5 flex items-center justify-between gap-3 bg-[#fffdf8]/95 dark:bg-[#120d54]/95 border-b border-[var(--border-subtle)] backdrop-blur-md">
        {/* Zone 1: Brand Title & Landing Logo */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 shrink-0">
          {!room && (
            <img
              src="/logo-header.png"
              alt="Logo Universitas Negeri Jakarta, Diktisaintek Berdampak, dan Tut Wuri Handayani"
              referrerPolicy="no-referrer"
              className="h-7 sm:h-9 w-auto object-contain shrink-0"
            />
          )}
          <span
            className={`font-display font-bold text-base sm:text-lg tracking-tight text-[#2a2118] dark:text-[#fff9ec] whitespace-nowrap ${
              !room ? 'hidden sm:inline sm:pl-3 sm:border-l sm:border-[var(--border-subtle)]' : ''
            }`}
          >
            {copy.appName}
          </span>
          {room && (
            <button
              type="button"
              onClick={handleCopyRoomCode}
              title={copy.copyCode}
              className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#efe5d0] dark:bg-[#1e1a68] text-[11px] font-mono-num font-semibold text-[#3a2614] dark:text-[#f5d57a] hover:bg-[#e5d5b4] dark:hover:bg-[#2a2388] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedCode ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
              {room.roomCode}
            </button>
          )}
        </div>

        {/* Zone 2 & 3: Language, Theme & Room Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowRules(true)}
            title={copy.rulesBtn}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium hover:bg-black/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            {copy.rulesBtn}
          </button>
          <button
            type="button"
            onClick={() => {
              setCollectionFilter('all');
              setShowCollection(true);
            }}
            title={copy.collectionBtn}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium hover:bg-black/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" />
            {copy.collectionBtn}
          </button>

          {/* ID / EN Switcher */}
          <div className="flex items-center p-0.5 rounded-lg bg-[#efe5d0] dark:bg-[#0c0a33]">
            {(['id', 'en'] as Language[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                className={`px-2 py-1 rounded-md text-[11px] font-bold uppercase transition-colors cursor-pointer ${
                  lang === l
                    ? 'bg-white dark:bg-[#231d73] text-[#2a2118] dark:text-white shadow-sm'
                    : 'text-[#685846] dark:text-[#b4add1]'
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          {/* Light / Dark Toggle */}
          <button
            type="button"
            onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            aria-label={theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#efe5d0] dark:bg-[#1e1a68] text-[#2a2118] dark:text-[#f5d57a] hover:bg-[#e5d5b4] dark:hover:bg-[#2a2388] transition-colors cursor-pointer"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          {room && isHost && (
            <button
              type="button"
              onClick={() =>
                dispatchAction({ type: 'HOST_RESET_GAME', byPlayerId: myPlayerId })
              }
              title={copy.hostReset}
              aria-label={copy.hostReset}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 h-8 rounded-lg text-xs font-medium bg-[#efe5d0] dark:bg-[#1e1a68] hover:bg-[#e5d5b4] dark:hover:bg-[#2a2388] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">{copy.hostReset}</span>
            </button>
          )}

          {room && (
            <button
              type="button"
              onClick={handleLeaveRoom}
              title={copy.leaveRoom}
              aria-label={copy.leaveRoom}
              className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">{copy.leaveRoom}</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {!room || room.phase === 'LOBBY' ? (
          <LobbyView
            lang={lang}
            room={room}
            myPlayerId={myPlayerId}
            isLocalMode={isLocalMode}
            connectionLabel={connectionLabel}
            errorMsg={errorMsg}
            initialJoinCode={initialJoinCode}
            onCreateRoom={handleCreateRoom}
            onJoinRoom={handleJoinRoom}
            onSetOrderMode={(mode) => dispatchAction({ type: 'SET_ORDER_MODE', mode })}
            onToggleReady={() =>
              dispatchAction({ type: 'TOGGLE_READY', playerId: myPlayerId })
            }
            onChangeColor={(color) =>
              dispatchAction({ type: 'UPDATE_PLAYER_COLOR', playerId: myPlayerId, color })
            }
            onAddLocalPlayer={(name, color) =>
              dispatchAction({ type: 'ADD_LOCAL_PLAYER', name, color })
            }
            onAddBot={() => {
              playClickSound();
              dispatchAction({ type: 'ADD_BOT' });
            }}
            onRemoveLocalPlayer={(targetPlayerId) =>
              dispatchAction({ type: 'REMOVE_LOCAL_PLAYER', targetPlayerId })
            }
            onStartOrderPhase={() =>
              dispatchAction({ type: 'START_ORDER_PHASE', byPlayerId: myPlayerId })
            }
            onOpenRules={() => setShowRules(true)}
            onOpenCollection={() => {
              setCollectionFilter('all');
              setShowCollection(true);
            }}
          />
        ) : room.phase === 'ORDER_ROLL' ? (
          <OrderRollView
            lang={lang}
            room={room}
            myPlayerId={myPlayerId}
            isLocalMode={isLocalMode}
            rolling={diceRolling}
            onRollOrderDice={(playerId) =>
              dispatchAction({ type: 'ROLL_ORDER_DICE', playerId })
            }
            onBeginGame={() => dispatchAction({ type: 'BEGIN_GAME_FROM_ORDER' })}
          />
        ) : (
          /* ACTIVE BOARD GAMEPLAY */
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 p-3 sm:p-4 max-w-[1600px] w-full mx-auto">
            {/* 360° Board Viewport */}
            <div className="lg:col-span-8 h-[60vh] sm:h-[68vh] lg:h-[calc(100vh-88px)] min-h-[420px]">
              <Board3D
                lang={lang}
                players={room.players}
                activePlayerId={activePlayerId}
                cardOwners={room.cardOwners}
                allowedChurchTiles={allowedChurchTiles}
                onTileClick={handleTileClick}
                onDeckClick={handleDeckClick}
              />
            </div>

            {/* Right Control & Players Rail */}
            <div className="lg:col-span-4 flex flex-col gap-3 lg:h-[calc(100vh-88px)] lg:overflow-y-auto custom-scroll pr-0.5">
              {/* Turn & Dice Action Card */}
              <div className="rounded-2xl bg-[#fffdf8] dark:bg-[#120d54] border border-[var(--border-subtle)] shadow-sm p-4 space-y-3.5 shrink-0">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[var(--text-secondary)]">
                      {isBotTurn
                        ? copy.botThinking
                        : isMyTurn
                          ? copy.yourTurn
                          : copy.waitingTurn}{' '}
                      · {connectionLabel}
                    </p>
                    <h2 className="font-display text-xl font-bold truncate">
                      {activePlayer?.name ?? '—'}
                    </h2>
                    {activePlayer && (
                      <p className="text-xs text-[var(--text-secondary)]">
                        {lang === 'id'
                          ? BOARD_TILES[activePlayer.position]?.nameId
                          : BOARD_TILES[activePlayer.position]?.nameEn}
                        {activePlayer.consecutiveDoubles > 0 && (
                          <span className="ml-1.5 text-amber-700 dark:text-amber-300 font-semibold">
                            · {copy.doublesCount}: {activePlayer.consecutiveDoubles}/3
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                  <DicePair dice={room.lastDice} rolling={diceRolling} size="sm" />
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2">
                  {isMyTurn && (!room.hasRolledThisTurn || room.canRollAgain) && !hasBlockingPending && (
                    <button
                      type="button"
                      disabled={diceRolling}
                      onClick={() =>
                        dispatchAction({
                          type: 'ROLL_MAIN_DICE',
                          playerId: activePlayerId!,
                        })
                      }
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#c9962b] text-[#1f1608] hover:bg-[#b58520] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                    >
                      <Dices className="w-4 h-4" />
                      {room.canRollAgain ? copy.rollAgainDoubles : copy.rollDice}
                    </button>
                  )}

                  {isMyTurn &&
                    room.hasRolledThisTurn &&
                    !room.canRollAgain &&
                    !hasBlockingPending && (
                      <button
                        type="button"
                        onClick={() =>
                          dispatchAction({
                            type: 'END_TURN',
                            playerId: activePlayerId!,
                          })
                        }
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#237a4b] text-white hover:bg-[#1c623c] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <SkipForward className="w-4 h-4" />
                        {copy.endTurn}
                      </button>
                    )}

                  {room.phase === 'VICTORY' && (
                    <button
                      type="button"
                      onClick={() => setShowReflection(true)}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#c9962b] text-[#1f1608] cursor-pointer"
                    >
                      <Trophy className="w-4 h-4" />
                      {copy.openReflection}
                    </button>
                  )}
                </div>

                {/* Inline Church Perpendicular Selector */}
                {room.pendingChurchMove && allowedChurchTiles.length > 0 && (
                  <ChurchMoveBar
                    lang={lang}
                    allowedTileIndices={allowedChurchTiles}
                    onChoose={(targetTileIndex) =>
                      dispatchAction({
                        type: 'CHOOSE_CHURCH_TILE',
                        playerId: room.pendingChurchMove!.playerId,
                        targetTileIndex,
                      })
                    }
                  />
                )}
              </div>

              {/* Players & 3 Win Conditions Progress */}
              <div className="rounded-2xl bg-[#fffdf8] dark:bg-[#120d54] border border-[var(--border-subtle)] shadow-sm p-4 space-y-2.5 shrink-0">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-[var(--text-secondary)]">
                    {room.players.length} Players · 3 Win Paths
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setCollectionFilter('mine');
                      setShowCollection(true);
                    }}
                    className="text-xs font-semibold text-[#9a721a] dark:text-[#f0c75e] hover:underline cursor-pointer"
                  >
                    {copy.myCards}
                  </button>
                </div>

                <div className="space-y-2">
                  {room.turnOrder
                    .map((id) => room.players.find((p) => p.id === id))
                    .filter(Boolean)
                    .map((player) => {
                      const p = player!;
                      const isActive = p.id === activePlayerId;
                      const prog = getPlayerWinProgress(p);
                      const color = PAWN_COLORS.find((c) => c.id === p.color);
                      return (
                        <div
                          key={p.id}
                          className={`p-3 rounded-xl border transition-colors ${
                            isActive
                              ? 'bg-[#c9962b]/14 border-[#c9962b]'
                              : 'bg-[#f7efe0] dark:bg-[#191558] border-[var(--border-subtle)]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="w-6 h-6 rounded-full border-2 border-white shadow-sm flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                                style={{ backgroundColor: color?.hex ?? '#888' }}
                              >
                                {p.isBot ? <Bot className="w-3.5 h-3.5" /> : p.name.slice(0, 1).toUpperCase()}
                              </span>
                              <span className="font-semibold text-sm truncate">
                                {p.name}
                              </span>
                              <span className="text-[10px] text-[var(--text-secondary)] shrink-0">
                                {p.isBot ? copy.botLabel : p.isOnline ? copy.online : copy.offline}
                              </span>
                            </div>
                            <span className="text-xs font-mono-num font-bold shrink-0">
                              {p.ownedCardIds.length} {copy.cardsOwned}
                            </span>
                          </div>

                          {/* 3 Win Path Progress Counters */}
                          <div className="mt-2 flex items-center justify-between text-[11px] font-mono-num text-[var(--text-secondary)]">
                            <span>
                              {copy.winProgressSets}: <strong>{prog.completedSets}/3</strong>
                            </span>
                            <span>
                              {copy.winProgressLine}: <strong>{prog.bestRowCount}/6</strong>
                            </span>
                            <span>
                              {copy.winProgressGospels}: <strong>{prog.gospelsCount}/4</strong>
                            </span>
                          </div>

                          {p.skipTurns > 0 && (
                            <p className="mt-1.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                              {copy.valleyBadge}
                            </p>
                          )}

                          {/* Quick mini chips to inspect owned cards */}
                          {p.ownedCardIds.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1">
                              {p.ownedCardIds.map((cid) => {
                                const card = CARD_BY_ID[cid];
                                if (!card) return null;
                                return (
                                  <button
                                    key={cid}
                                    type="button"
                                    onClick={() => setPreviewCard(card)}
                                    className="px-1.5 py-0.5 rounded text-[10px] font-medium text-white cursor-pointer hover:opacity-85 transition-opacity"
                                    style={{ backgroundColor: card.bandColor }}
                                  >
                                    {lang === 'id' ? card.nameId : card.nameEn}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Reactive Bilingual Game Log */}
              <div className="rounded-2xl bg-[#fffdf8] dark:bg-[#120d54] border border-[var(--border-subtle)] shadow-sm p-4 flex-1 min-h-[160px] flex flex-col">
                <div className="flex items-center gap-1.5 mb-2.5">
                  <ScrollText className="w-3.5 h-3.5 text-[#c9962b]" />
                  <h3 className="text-xs font-semibold text-[var(--text-secondary)]">
                    {copy.logTitle}
                  </h3>
                </div>
                <div className="flex-1 overflow-y-auto custom-scroll space-y-2 pr-1 text-xs">
                  {room.logs.map((entry) => (
                    <div
                      key={entry.id}
                      className="pb-2 border-b border-[var(--border-subtle)] last:border-b-0 leading-relaxed"
                    >
                      <span
                        className={
                          entry.tone === 'win'
                            ? 'font-semibold text-amber-700 dark:text-amber-300'
                            : entry.tone === 'warning'
                              ? 'text-rose-700 dark:text-rose-300'
                              : entry.tone === 'card'
                                ? 'text-[#1c5c39] dark:text-[#98e0b5]'
                                : 'text-[var(--text-primary)]'
                        }
                      >
                        {lang === 'id' ? entry.textId : entry.textEn}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      {room?.pendingCardOffer && CARD_BY_ID[room.pendingCardOffer.cardId] && (() => {
        const offerPlayer = room.players.find((p) => p.id === room.pendingCardOffer!.playerId);
        const canControlOffer = !offerPlayer?.isBot && (isLocalMode || offerPlayer?.id === myPlayerId);
        return (
          <CardOfferModal
            lang={lang}
            card={CARD_BY_ID[room.pendingCardOffer.cardId]}
            isMyTurn={canControlOffer}
            onClaim={() => {
              playClaimSound();
              dispatchAction({
                type: 'CLAIM_CARD',
                playerId: room.pendingCardOffer!.playerId,
                cardId: room.pendingCardOffer!.cardId,
              });
            }}
            onSkip={() =>
              dispatchAction({
                type: 'SKIP_CARD',
                playerId: room.pendingCardOffer!.playerId,
              })
            }
          />
        );
      })()}

      {room?.pendingChallenge && (() => {
        const chPlayer = room.players.find((p) => p.id === room.pendingChallenge!.playerId);
        const canControlCh = !chPlayer?.isBot && (isLocalMode || chPlayer?.id === myPlayerId);
        return (
          <ChallengeModal
            lang={lang}
            kind={room.pendingChallenge.kind}
            playerName={chPlayer?.name ?? ''}
            rolledDie={room.pendingChallenge.rolledDie}
            isMyTurn={canControlCh}
            rolling={challengeRolling}
            onRoll={handleChallengeRoll}
            onDone={() =>
              dispatchAction({
                type: 'COMPLETE_CHALLENGE',
                playerId: room.pendingChallenge!.playerId,
              })
            }
          />
        );
      })()}

      {room?.pendingTrade && (
        <TradeModal
          lang={lang}
          state={room}
          myPlayerId={myPlayerId}
          isLocalPassAndPlay={isLocalMode}
          onPropose={(toPlayerId, giveCardId, wantCardId) =>
            dispatchAction({
              type: 'PROPOSE_TRADE',
              playerId: room.pendingTrade!.fromPlayerId,
              toPlayerId,
              giveCardId,
              wantCardId,
            })
          }
          onSkip={() =>
            dispatchAction({
              type: 'SKIP_TRADE',
              playerId: room.pendingTrade!.fromPlayerId,
            })
          }
          onRespond={(targetPlayerId, accept) => {
            if (accept) playClaimSound();
            dispatchAction({
              type: 'RESPOND_TRADE',
              playerId: targetPlayerId,
              accept,
            });
          }}
        />
      )}

      {room?.phase === 'VICTORY' && !showReflection && (
        <VictoryModal
          lang={lang}
          state={room}
          isHost={isHost}
          onOpenReflection={() => setShowReflection(true)}
          onResetGame={() =>
            dispatchAction({ type: 'HOST_RESET_GAME', byPlayerId: myPlayerId })
          }
        />
      )}

      {showReflection && (
        <ReflectionPrayerModal
          lang={lang}
          onClose={() => setShowReflection(false)}
        />
      )}

      {previewCard && (
        <CardPreviewModal
          lang={lang}
          card={previewCard}
          owner={
            room
              ? room.players.find((p) => p.id === room.cardOwners[previewCard.id])
              : undefined
          }
          onClose={() => setPreviewCard(null)}
        />
      )}

      {showCollection && (
        <CardCollectionModal
          lang={lang}
          initialFilter={collectionFilter}
          myPlayerId={myPlayerId}
          players={room?.players ?? []}
          cardOwners={room?.cardOwners ?? {}}
          onSelectCard={(card) => {
            setShowCollection(false);
            setPreviewCard(card);
          }}
          onClose={() => setShowCollection(false)}
        />
      )}

      {showRules && <RulesModal lang={lang} onClose={() => setShowRules(false)} />}
    </div>
  );
}
