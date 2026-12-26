import React from 'react';
import { Dices, ArrowRight, Trophy, Bot } from 'lucide-react';
import { PAWN_COLORS } from '../data/gameData';
import { t } from '../data/translations';
import { GameRoomState, Language } from '../types/game';
import { DicePair } from './DiceRoller';

interface OrderRollViewProps {
  lang: Language;
  room: GameRoomState;
  myPlayerId: string;
  isLocalMode: boolean;
  rolling: boolean;
  onRollOrderDice: (playerId: string) => void;
  onBeginGame: () => void;
}

export const OrderRollView: React.FC<OrderRollViewProps> = ({
  lang,
  room,
  myPlayerId,
  isLocalMode,
  rolling,
  onRollOrderDice,
  onBeginGame,
}) => {
  const copy = t(lang);
  const os = room.orderState;
  if (!os) return null;

  const isLocked = os.lockedOrder.length > 0;
  const activeRollerId = !isLocked ? os.contenderIds[os.currentRollerIndex] : null;
  const activeRoller = room.players.find((p) => p.id === activeRollerId);
  const isBotRolling = Boolean(activeRoller?.isBot);
  const canIRoll = Boolean(
    activeRollerId && !isBotRolling && (isLocalMode || activeRollerId === myPlayerId)
  );

  const displayPlayers = isLocked
    ? os.lockedOrder.map((id) => room.players.find((p) => p.id === id)!).filter(Boolean)
    : room.players;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="rounded-2xl bg-[#fffdf8] dark:bg-[#120d54] border border-[var(--border-subtle)] shadow-sm p-6 sm:p-8 text-center">
        <p className="text-xs font-semibold text-[#9a721a] dark:text-[#f0c75e]">
          {os.round > 1 ? copy.tieBreaker : os.mode === 'highest' ? copy.highestRoll : copy.lowestRoll}
        </p>
        <h2 className="font-display text-3xl font-bold mt-1">{copy.orderTitle}</h2>
        <p className="text-sm text-[var(--text-secondary)] mt-2">
          {os.mode === 'highest' ? copy.orderDescHighest : copy.orderDescLowest}
        </p>

        {os.tieNote && (
          <div className="mt-4 p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-xs font-semibold text-amber-800 dark:text-amber-200">
            {lang === 'id' ? os.tieNote.id : os.tieNote.en}
          </div>
        )}

        {/* Active Dice Stage */}
        <div className="my-7 flex flex-col items-center gap-4">
          <DicePair dice={room.lastDice} rolling={rolling} size="lg" />
          {!isLocked && activeRoller && (
            <>
              <p className="text-sm font-medium">
                {copy.yourTurn}: <strong>{activeRoller.name}</strong>
              </p>
              {canIRoll ? (
                <button
                  type="button"
                  disabled={rolling}
                  onClick={() => onRollOrderDice(activeRoller.id)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-[#c9962b] text-[#1f1608] hover:bg-[#b58520] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Dices className="w-4 h-4" />
                  {copy.rollOrderDice}
                </button>
              ) : (
                <p className="text-xs text-[var(--text-secondary)]">
                  {isBotRolling ? copy.botThinking : `${copy.waitingTurn}...`}
                </p>
              )}
            </>
          )}

          {isLocked && (
            <div className="space-y-3">
              <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                <Trophy className="w-4 h-4" />
                {copy.orderLocked}
              </p>
              <div>
                <button
                  type="button"
                  onClick={onBeginGame}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-[#c9962b] text-[#1f1608] hover:bg-[#b58520] transition-colors cursor-pointer"
                >
                  {copy.enterBoard}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Players Roll List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
          {displayPlayers.map((p, idx) => {
            const pColor = PAWN_COLORS.find((c) => c.id === p.color);
            const isRollingNow = p.id === activeRollerId;
            return (
              <div
                key={p.id}
                className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border ${
                  isRollingNow
                    ? 'bg-[#c9962b]/15 border-[#c9962b]'
                    : 'bg-[#f7efe0] dark:bg-[#191558] border-[var(--border-subtle)]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono-num text-xs font-bold text-[var(--text-secondary)] w-4">
                    {isLocked ? `${idx + 1}.` : ''}
                  </span>
                  <span
                    className="w-7 h-7 rounded-full border-2 border-white shadow-sm flex items-center justify-center text-xs font-bold text-white shrink-0"
                    style={{ backgroundColor: pColor?.hex ?? '#888' }}
                  >
                    {p.isBot ? <Bot className="w-3.5 h-3.5" /> : p.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="font-semibold text-sm truncate">
                    {p.name}
                    {p.isBot && (
                      <span className="text-[11px] font-medium text-[#9a721a] dark:text-[#f0c75e] ml-1.5">
                        · {copy.botLabel}
                      </span>
                    )}
                  </span>
                </div>
                <div className="text-right font-mono-num text-sm font-bold shrink-0">
                  {p.orderRollTotal != null ? (
                    <span>
                      {p.orderRollTotal}
                      {p.orderTieBreak != null && (
                        <span className="text-xs text-[#9a721a] dark:text-[#f0c75e] ml-1">
                          (TB {p.orderTieBreak})
                        </span>
                      )}
                    </span>
                  ) : (
                    <span className="text-xs font-normal text-[var(--text-secondary)]">—</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
