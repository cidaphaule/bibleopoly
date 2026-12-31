import React, { useState } from 'react';
import {
  Copy,
  Check,
  Link2,
  Users,
  Plus,
  Trash2,
  ArrowRight,
  BookOpen,
  Bot,
} from 'lucide-react';
import { PAWN_COLORS } from '../data/gameData';
import { t } from '../data/translations';
import {
  GameRoomState,
  Language,
  OrderMode,
  PawnColorId,
} from '../types/game';

interface LobbyViewProps {
  lang: Language;
  room: GameRoomState | null;
  myPlayerId: string;
  isLocalMode: boolean;
  connectionLabel: string;
  errorMsg: string | null;
  initialJoinCode?: string;
  onCreateRoom: (name: string, color: PawnColorId, orderMode: OrderMode, localOnly: boolean, withBot?: boolean) => void;
  onJoinRoom: (code: string, name: string, color: PawnColorId) => void;
  onSetOrderMode: (mode: OrderMode) => void;
  onToggleReady: () => void;
  onChangeColor: (color: PawnColorId) => void;
  onAddLocalPlayer: (name: string, color: PawnColorId) => void;
  onAddBot: () => void;
  onRemoveLocalPlayer: (playerId: string) => void;
  onStartOrderPhase: () => void;
  onOpenRules: () => void;
  onOpenCollection: () => void;
}

export const LobbyView: React.FC<LobbyViewProps> = ({
  lang,
  room,
  myPlayerId,
  isLocalMode,
  connectionLabel,
  errorMsg,
  initialJoinCode = '',
  onCreateRoom,
  onJoinRoom,
  onSetOrderMode,
  onToggleReady,
  onChangeColor,
  onAddLocalPlayer,
  onAddBot,
  onRemoveLocalPlayer,
  onStartOrderPhase,
  onOpenRules,
  onOpenCollection,
}) => {
  const copy = t(lang);
  const [tab, setTab] = useState<'create' | 'join'>(initialJoinCode ? 'join' : 'create');
  const [name, setName] = useState('');
  const [roomCodeInput, setRoomCodeInput] = useState(initialJoinCode);
  const [color, setColor] = useState<PawnColorId>('crimson');
  const [orderMode, setOrderMode] = useState<OrderMode>('highest');
  const [localAddName, setLocalAddName] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyCode = () => {
    if (!room) return;
    navigator.clipboard?.writeText(room.roomCode).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleCopyLink = () => {
    if (!room) return;
    const url = `${window.location.origin}${window.location.pathname}?room=${room.roomCode}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  // INSIDE ACTIVE ROOM LOBBY
  if (room) {
    const me = room.players.find((p) => p.id === myPlayerId);
    const isHost = room.hostId === myPlayerId;
    const takenColors = new Set(room.players.map((p) => p.color));
    const availableColor = PAWN_COLORS.find((c) => !takenColors.has(c.id))?.id ?? 'amber';

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch">
          {/* Room Header & Controls */}
          <div className="lg:col-span-3 rounded-2xl bg-[#fffdf8] dark:bg-[#120d54] border border-[var(--border-subtle)] shadow-sm p-6 flex flex-col justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {copy.roomLabel} · {connectionLabel}
                  </p>
                  <h2 className="font-mono-num text-3xl sm:text-4xl font-bold tracking-wider mt-0.5 text-[#2a2118] dark:text-[#f5d57a]">
                    {room.roomCode}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#efe5d0] dark:bg-[#1e1968] hover:bg-[#e3d3b4] dark:hover:bg-[#2a2388] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedCode ? copy.copied : copy.copyCode}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#efe5d0] dark:bg-[#1e1968] hover:bg-[#e3d3b4] dark:hover:bg-[#2a2388] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Link2 className="w-3.5 h-3.5" />}
                    {copiedLink ? copy.linkCopied : copy.shareLink}
                  </button>
                </div>
              </div>

              {/* Players List */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#c9962b]" />
                    {room.players.length} / 4
                  </h3>
                  <span className="text-xs text-[var(--text-secondary)]">
                    {copy.maxFourPlayers}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {room.players.map((p) => {
                    const pColor = PAWN_COLORS.find((c) => c.id === p.color);
                    return (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#f7efe0] dark:bg-[#191558] border border-[var(--border-subtle)]"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="w-8 h-8 rounded-full border-2 border-white shadow-sm flex items-center justify-center text-xs font-bold text-white shrink-0"
                            style={{ backgroundColor: pColor?.hex ?? '#888' }}
                          >
                            {p.isBot ? <Bot className="w-4 h-4" /> : p.name.slice(0, 1).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-sm truncate">
                              {p.name}
                              {p.isBot && (
                                <span className="text-[11px] font-medium text-[#9a721a] dark:text-[#f0c75e] ml-1.5">
                                  · {copy.botLabel}
                                </span>
                              )}
                              {p.id === myPlayerId && (
                                <span className="text-xs font-normal text-[var(--text-secondary)] ml-1.5">
                                  ({copy.you})
                                </span>
                              )}
                            </p>
                            <p className="text-[11px] text-[var(--text-secondary)]">
                              {p.isHost ? `${copy.host} · ` : ''}
                              {p.isOnline ? copy.online : copy.offline}
                              {' · '}
                              {p.isReady ? copy.ready : copy.notReady}
                            </p>
                          </div>
                        </div>

                        {isHost && !p.isHost && (isLocalMode || p.isBot) && (
                          <button
                            type="button"
                            onClick={() => onRemoveLocalPlayer(p.id)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                            aria-label="Remove player"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Add Bot button for Host (online or local) */}
                {isHost && room.players.length < 4 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={onAddBot}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#c9962b]/20 text-[#593c08] dark:text-[#f5d57a] border border-[#c9962b]/45 hover:bg-[#c9962b]/30 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Bot className="w-3.5 h-3.5" />
                      {copy.addBot}
                    </button>
                  </div>
                )}

                {/* Add local player helper for pass-and-play */}
                {isLocalMode && room.players.length < 4 && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!localAddName.trim()) return;
                      onAddLocalPlayer(localAddName.trim(), availableColor);
                      setLocalAddName('');
                    }}
                    className="mt-3 flex gap-2"
                  >
                    <input
                      type="text"
                      value={localAddName}
                      onChange={(e) => setLocalAddName(e.target.value)}
                      placeholder={copy.playerNamePlaceholder}
                      maxLength={20}
                      className="flex-1 px-3.5 py-2 rounded-lg text-sm bg-white dark:bg-[#0e0b3a] border border-[var(--border-subtle)] focus:outline-none focus:ring-2 focus:ring-[#c9962b]"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#efe5d0] dark:bg-[#231d73] hover:bg-[#e3d3b4] dark:hover:bg-[#2f2894] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {copy.addPlayer}
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Color Switcher for current player */}
            {me && (
              <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[var(--text-secondary)] mr-1">
                    {copy.chooseColor}:
                  </span>
                  {PAWN_COLORS.map((c) => {
                    const usedByOther = room.players.some(
                      (p) => p.id !== myPlayerId && p.color === c.id
                    );
                    const active = me.color === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        disabled={usedByOther}
                        onClick={() => onChangeColor(c.id)}
                        title={lang === 'id' ? c.labelId : c.labelEn}
                        className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                          active ? 'border-[#2a2118] dark:border-white scale-110' : 'border-white/60'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    );
                  })}
                </div>

                {!isHost && (
                  <button
                    type="button"
                    onClick={onToggleReady}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      me.isReady
                        ? 'bg-[#237a4b] text-white'
                        : 'bg-[#efe5d0] dark:bg-[#231d73] text-[#2a2118] dark:text-white'
                    }`}
                  >
                    {me.isReady ? copy.cancelReady : copy.markReady}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right Panel: Turn Order Mode & Start */}
          <div className="lg:col-span-2 rounded-2xl bg-[#fffdf8] dark:bg-[#120d54] border border-[var(--border-subtle)] shadow-sm p-6 flex flex-col justify-between gap-6">
            <div>
              <h3 className="font-display text-lg font-bold mb-3">{copy.turnOrderMode}</h3>
              <div className="space-y-2.5">
                {(['highest', 'lowest'] as OrderMode[]).map((mode) => {
                  const active = room.orderMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      disabled={!isHost}
                      onClick={() => onSetOrderMode(mode)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer disabled:cursor-default ${
                        active
                          ? 'bg-[#c9962b]/18 border-[#c9962b]'
                          : 'bg-[#f7efe0] dark:bg-[#191558] border-[var(--border-subtle)]'
                      }`}
                    >
                      <p className="font-semibold text-sm">
                        {mode === 'highest' ? copy.highestRoll : copy.lowestRoll}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                        {mode === 'highest' ? copy.highestRollDesc : copy.lowestRollDesc}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onOpenRules}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#efe5d0] dark:bg-[#1e1968] cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  {copy.rulesBtn}
                </button>
                <button
                  type="button"
                  onClick={onOpenCollection}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#efe5d0] dark:bg-[#1e1968] cursor-pointer"
                >
                  {copy.collectionBtn}
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs text-[var(--text-secondary)] mb-3">
                {copy.waitingPlayers}
              </p>
              {isHost ? (
                <button
                  type="button"
                  onClick={onStartOrderPhase}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-[#c9962b] text-[#1f1608] hover:bg-[#b58520] transition-colors cursor-pointer"
                >
                  {copy.startOrderPhase}
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <div className="p-3 rounded-xl bg-[#f7efe0] dark:bg-[#191558] text-center text-xs text-[var(--text-secondary)]">
                  {copy.hostOnlyAction}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // INITIAL LANDING & ROOM FORM
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Hero Column with real board visual */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-[#9a721a] dark:text-[#f0c75e] tracking-wide">
              {copy.appSubtitle} · 360° Board · 24 Cards
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold leading-[1.08] mt-2 text-balance text-[#2a2118] dark:text-[#fff9ec]">
              {copy.heroTitle}
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed mt-4 max-w-xl">
              {copy.heroDesc}
            </p>
          </div>

          {/* Real board preview frame */}
          <div className="relative rounded-2xl overflow-hidden border border-[var(--border-subtle)] shadow-xl aspect-[16/10] bg-[#1e1a2e]">
            <img
              src="/assets/aistudio/board_game_a294a460.jpeg"
              alt={copy.appName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent flex items-end justify-between p-5">
              <div className="flex items-center gap-3 text-white text-xs">
                <button
                  type="button"
                  onClick={onOpenCollection}
                  className="px-3.5 py-2 rounded-lg bg-[#c9962b] text-[#1f1608] font-semibold hover:bg-[#b88722] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copy.collectionBtn}
                </button>
                <button
                  type="button"
                  onClick={onOpenRules}
                  className="px-3.5 py-2 rounded-lg bg-white/20 backdrop-blur-sm text-white font-semibold hover:bg-white/30 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copy.rulesBtn}
                </button>
              </div>
              <span className="text-[11px] font-mono-num text-white/85">
                {connectionLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="lg:col-span-5 rounded-2xl bg-[#fffdf8] dark:bg-[#120d54] border border-[var(--border-subtle)] shadow-sm p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div>
            {/* Mode Switch */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#efe5d0] dark:bg-[#0c0a33] mb-6">
              <button
                type="button"
                onClick={() => setTab('create')}
                className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'create'
                    ? 'bg-white dark:bg-[#231d73] text-[#2a2118] dark:text-white shadow-sm'
                    : 'text-[#685846] dark:text-[#b9b2d4]'
                }`}
              >
                {copy.createRoom}
              </button>
              <button
                type="button"
                onClick={() => setTab('join')}
                className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'join'
                    ? 'bg-white dark:bg-[#231d73] text-[#2a2118] dark:text-white shadow-sm'
                    : 'text-[#685846] dark:text-[#b9b2d4]'
                }`}
              >
                {copy.joinRoom}
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">{copy.playerName}</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={copy.playerNamePlaceholder}
                  maxLength={20}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#0c0a33] border border-[var(--border-subtle)] focus:outline-none focus:ring-2 focus:ring-[#c9962b]"
                />
              </div>

              {tab === 'join' && (
                <div>
                  <label className="block text-xs font-semibold mb-1.5">{copy.roomCode}</label>
                  <input
                    type="text"
                    value={roomCodeInput}
                    onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                    placeholder={copy.roomCodePlaceholder}
                    maxLength={6}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono-num tracking-widest uppercase bg-white dark:bg-[#0c0a33] border border-[var(--border-subtle)] focus:outline-none focus:ring-2 focus:ring-[#c9962b]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold mb-1.5">{copy.chooseColor}</label>
                <div className="grid grid-cols-4 gap-2">
                  {PAWN_COLORS.map((c) => {
                    const selected = color === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setColor(c.id)}
                        className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#f5ecd9] dark:bg-[#231d73] border-[#c9962b]'
                            : 'bg-transparent border-[var(--border-subtle)] hover:bg-[#f7efe0] dark:hover:bg-[#191558]'
                        }`}
                      >
                        <span
                          className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span className="text-[10px] font-medium truncate max-w-full">
                          {lang === 'id' ? c.labelId.split(' ')[0] : c.labelEn.split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {tab === 'create' && (
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {copy.turnOrderMode}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['highest', 'lowest'] as OrderMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setOrderMode(mode)}
                        className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                          orderMode === mode
                            ? 'bg-[#c9962b]/18 border-[#c9962b]'
                            : 'bg-transparent border-[var(--border-subtle)]'
                        }`}
                      >
                        <p className="text-xs font-semibold">
                          {mode === 'highest' ? copy.highestRoll : copy.lowestRoll}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {errorMsg && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errorMsg}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2.5">
            {tab === 'create' ? (
              <>
                <button
                  type="button"
                  onClick={() => onCreateRoom(name, color, orderMode, false, false)}
                  className="w-full py-3 rounded-xl text-sm font-semibold bg-[#c9962b] text-[#1f1608] hover:bg-[#b58520] transition-colors cursor-pointer"
                >
                  {copy.createRoom}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onCreateRoom(name, color, orderMode, true, true)}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-semibold bg-[#120d54] dark:bg-[#2a2388] text-white hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    {copy.playVsBot}
                  </button>
                  <button
                    type="button"
                    onClick={() => onCreateRoom(name, color, orderMode, true, false)}
                    className="py-2.5 px-2 rounded-xl text-xs font-semibold bg-[#efe5d0] dark:bg-[#1e1968] text-[#2a2118] dark:text-[#f6f1e6] hover:bg-[#e3d4b6] dark:hover:bg-[#2a2388] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copy.localMode}
                  </button>
                </div>
              </>
            ) : (
              <button
                type="button"
                onClick={() => onJoinRoom(roomCodeInput, name, color)}
                className="w-full py-3 rounded-xl text-sm font-semibold bg-[#c9962b] text-[#1f1608] hover:bg-[#b58520] transition-colors cursor-pointer"
              >
                {copy.joinRoom}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Identitas Tugas Akhir (Hanya di halaman awal, tetap sama saat ganti ID/EN) */}
      <footer className="mt-10 sm:mt-12 pt-6 border-t border-[var(--border-subtle)] text-center text-xs sm:text-[13px] leading-relaxed text-[var(--text-secondary)]">
        <p className="font-semibold text-[var(--text-primary)]">
          Proyek Tugas Akhir Mata Kuliah Pendidikan Agama Kristen Semester 125
        </p>
        <p className="mt-0.5">
          Dosen Pengampu: Hudiyekti Prasetyaningtyas, S.S., M.Ed.
        </p>
        <ol className="mt-3 space-y-0.5 tabular-nums">
          <li>1. Davina Alegra Saragih - 1713426050</li>
          <li>2. Nathanael Maruli Simanjuntak - 1713426065</li>
          <li>3. Tiffany Daniella Simare-Mare - 1713426075</li>
          <li>4. Willy Josua Tombeng - 1707626097</li>
        </ol>
      </footer>
    </div>
  );
};
