import React, { useMemo, useState } from 'react';
import {
  X,
  ArrowLeftRight,
  Check,
  Award,
  BookOpen,
  Dices,
  Heart,
  RotateCcw,
} from 'lucide-react';
import {
  ACTIVITY_CHALLENGES,
  BOARD_TILES,
  CARD_BY_ID,
  EVANGELISM_CARDS,
  PAWN_COLORS,
  PRAYER_CONTENT,
  SHORT_RULES,
  WITNESS_CHALLENGES,
} from '../data/gameData';
import { t } from '../data/translations';
import {
  EvangelismCard,
  GameRoomState,
  Language,
  Player,
} from '../types/game';
import { getTradeOptionsForPlayer } from '../utils/gameLogic';
import { FlipCard } from './FlipCard';
import { SingleDie } from './DiceRoller';

/* ---------------- Shared Modal Frame ---------------- */
const ModalBackdrop: React.FC<{
  children: React.ReactNode;
  onClose?: () => void;
  maxWidth?: string;
}> = ({ children, onClose, maxWidth = 'max-w-lg' }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm overflow-y-auto"
    onClick={(e) => {
      if (e.target === e.currentTarget && onClose) onClose();
    }}
  >
    <div
      className={`relative w-full ${maxWidth} rounded-2xl bg-[#fffdf8] dark:bg-[#120d54] text-[#2a2118] dark:text-[#f6f1e6] border border-[var(--border-subtle)] shadow-2xl p-5 sm:p-6 my-auto animate-modal-in`}
    >
      {children}
    </div>
  </div>
);

/* ---------------- Card Offer Modal ---------------- */
export const CardOfferModal: React.FC<{
  lang: Language;
  card: EvangelismCard;
  ownerName?: string;
  isMyTurn: boolean;
  onClaim: () => void;
  onSkip: () => void;
}> = ({ lang, card, ownerName, isMyTurn, onClaim, onSkip }) => {
  const copy = t(lang);
  return (
    <ModalBackdrop maxWidth="max-w-md">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            {lang === 'id' ? card.setLabelId : card.setLabelEn} · {copy.rowLabel} {card.rowNumber}
          </p>
          <h2 className="font-display text-2xl font-bold leading-tight">
            {lang === 'id' ? card.nameId : card.nameEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={onSkip}
          aria-label={copy.close}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex justify-center my-2">
        <FlipCard card={card} lang={lang} size="md" />
      </div>

      <div className="mt-5 flex items-center justify-end gap-2.5">
        {ownerName ? (
          <p className="text-xs text-[var(--text-secondary)] mr-auto">
            {copy.claimedBy}: <strong>{ownerName}</strong>
          </p>
        ) : null}
        <button
          type="button"
          onClick={onSkip}
          className="px-4 py-2 rounded-lg text-sm font-medium bg-[#efe5d0] dark:bg-[#1f1a68] text-[#2a2118] dark:text-[#f6f1e6] hover:bg-[#e5d6b7] dark:hover:bg-[#2c2585] transition-colors cursor-pointer whitespace-nowrap"
        >
          {copy.skip}
        </button>
        {isMyTurn && !ownerName && (
          <button
            type="button"
            onClick={onClaim}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg text-sm font-semibold bg-[#c9962b] text-[#1f1608] hover:bg-[#b58520] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Check className="w-4 h-4" />
            {copy.claimCard}
          </button>
        )}
      </div>
    </ModalBackdrop>
  );
};

/* ---------------- Full Card Preview Modal ---------------- */
export const CardPreviewModal: React.FC<{
  lang: Language;
  card: EvangelismCard;
  owner?: Player;
  onClose: () => void;
}> = ({ lang, card, owner, onClose }) => {
  const copy = t(lang);
  return (
    <ModalBackdrop onClose={onClose} maxWidth="max-w-md">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <p className="text-xs text-[var(--text-secondary)]">
            {copy.cardPreview} · #{String(card.number).padStart(2, '0')}
          </p>
          <h2 className="font-display text-2xl font-bold">
            {lang === 'id' ? card.nameId : card.nameEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={copy.close}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex justify-center">
        <FlipCard card={card} lang={lang} size="lg" />
      </div>

      <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
        <span>
          {owner ? `${copy.claimedBy}: ${owner.name}` : copy.unclaimed}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="px-3.5 py-1.5 rounded-lg font-semibold bg-[#efe5d0] dark:bg-[#1f1a68] text-[#2a2118] dark:text-[#f6f1e6] cursor-pointer"
        >
          {copy.close}
        </button>
      </div>
    </ModalBackdrop>
  );
};

/* ---------------- Card Collection Browser ---------------- */
export const CardCollectionModal: React.FC<{
  lang: Language;
  initialFilter?: 'all' | 'mine' | 'story' | 'gospel' | 'activity' | 'witness';
  myPlayerId: string | null;
  players: Player[];
  cardOwners: Record<string, string>;
  onSelectCard: (card: EvangelismCard) => void;
  onClose: () => void;
}> = ({ lang, initialFilter = 'all', myPlayerId, players, cardOwners, onSelectCard, onClose }) => {
  const copy = t(lang);
  const [filter, setFilter] = useState(initialFilter);

  const filteredCards = useMemo(() => {
    if (filter === 'mine') {
      return EVANGELISM_CARDS.filter((c) => myPlayerId && cardOwners[c.id] === myPlayerId);
    }
    if (filter === 'story') {
      return EVANGELISM_CARDS.filter((c) => !c.isGospel);
    }
    if (filter === 'gospel') {
      return EVANGELISM_CARDS.filter((c) => c.isGospel);
    }
    return EVANGELISM_CARDS;
  }, [filter, myPlayerId, cardOwners]);

  const tabs: Array<{ id: typeof filter; label: string }> = [
    { id: 'all', label: copy.allCards },
    { id: 'mine', label: copy.myCards },
    { id: 'story', label: copy.storyDeck },
    { id: 'gospel', label: copy.gospelDeck },
    { id: 'activity', label: copy.activityDeck },
    { id: 'witness', label: copy.witnessDeck },
  ];

  const getOwnerColor = (cardId: string) => {
    const pid = cardOwners[cardId];
    const p = players.find((x) => x.id === pid);
    if (!p) return null;
    return {
      name: p.name,
      hex: PAWN_COLORS.find((c) => c.id === p.color)?.hex ?? '#888',
    };
  };

  return (
    <ModalBackdrop onClose={onClose} maxWidth="max-w-4xl">
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2 className="font-display text-2xl font-bold">{copy.collectionBtn}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={copy.close}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Interactive filter segmented tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-[#efe5d0] dark:bg-[#0c0a33] overflow-x-auto mb-5">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              filter === tab.id
                ? 'bg-white dark:bg-[#241e75] text-[#2a2118] dark:text-white shadow-sm'
                : 'text-[#685846] dark:text-[#b9b2d4] hover:text-[#2a2118] dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="max-h-[60vh] overflow-y-auto custom-scroll pr-1">
        {filter === 'activity' || filter === 'witness' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(filter === 'activity' ? ACTIVITY_CHALLENGES : WITNESS_CHALLENGES).map((item) => (
              <div
                key={item.die}
                className="flex items-start gap-3.5 p-4 rounded-xl bg-[#f7f0e0] dark:bg-[#191558] border border-[var(--border-subtle)]"
              >
                <SingleDie value={item.die} size="sm" />
                <p className="text-sm leading-relaxed">
                  {lang === 'id' ? item.id : item.en}
                </p>
              </div>
            ))}
          </div>
        ) : filteredCards.length === 0 ? (
          <div className="py-12 text-center text-sm text-[var(--text-secondary)]">
            {lang === 'id'
              ? 'Belum ada kartu yang dikumpulkan.'
              : 'No cards collected yet.'}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {filteredCards.map((card) => {
              const owner = getOwnerColor(card.id);
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onSelectCard(card)}
                  className="group text-left rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[#f9f3e6] dark:bg-[#1b165e] hover:-translate-y-0.5 hover:shadow-lg transition-all cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-[4/4.6] w-full overflow-hidden">
                    <img
                      src={card.imagePath}
                      alt={lang === 'id' ? card.nameId : card.nameEn}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div
                      className="absolute top-0 left-0 right-0 h-1.5"
                      style={{ backgroundColor: card.bandColor }}
                    />
                    {owner && (
                      <span
                        className="absolute top-2.5 right-2 px-1.5 py-0.5 rounded text-[10px] font-bold text-white shadow"
                        style={{ backgroundColor: owner.hex }}
                      >
                        {owner.name}
                      </span>
                    )}
                  </div>
                  <div className="p-2.5">
                    <p className="text-[10.5px] text-[var(--text-secondary)] truncate">
                      {lang === 'id' ? card.setLabelId : card.setLabelEn}
                    </p>
                    <p className="font-display font-bold text-sm leading-tight truncate">
                      {lang === 'id' ? card.nameId : card.nameEn}
                    </p>
                    <p className="text-[11px] font-mono-num text-[#9a721a] dark:text-[#f0c75e] mt-0.5">
                      {lang === 'id' ? card.verseRefId : card.verseRefEn}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </ModalBackdrop>
  );
};

/* ---------------- Challenge Modal (Activity / Witness) ---------------- */
export const ChallengeModal: React.FC<{
  lang: Language;
  kind: 'activity' | 'witness';
  playerName: string;
  rolledDie: number | null;
  isMyTurn: boolean;
  rolling: boolean;
  onRoll: () => void;
  onDone: () => void;
}> = ({ lang, kind, playerName, rolledDie, isMyTurn, rolling, onRoll, onDone }) => {
  const copy = t(lang);
  const list = kind === 'activity' ? ACTIVITY_CHALLENGES : WITNESS_CHALLENGES;
  const challenge = rolledDie ? list.find((x) => x.die === rolledDie) : null;

  return (
    <ModalBackdrop maxWidth="max-w-md">
      <div className="text-center">
        <p className="text-xs font-semibold text-[var(--text-secondary)]">{playerName}</p>
        <h2 className="font-display text-2xl font-bold mt-0.5">
          {kind === 'activity' ? copy.activityTitle : copy.witnessTitle}
        </h2>

        <div className="my-6 flex flex-col items-center gap-4">
          <SingleDie value={rolledDie ?? 1} rolling={rolling} size="lg" />
          {challenge ? (
            <div className="w-full rounded-xl p-4 bg-[#f5ecd9] dark:bg-[#1b1761] border border-[var(--border-subtle)] text-center">
              <p className="text-xs font-mono-num text-[#9a721a] dark:text-[#f0c75e] mb-1">
                #{rolledDie}
              </p>
              <p className="font-display text-lg font-medium leading-relaxed">
                {lang === 'id' ? challenge.id : challenge.en}
              </p>
            </div>
          ) : (
            <p className="text-sm text-[var(--text-secondary)]">
              {copy.rollOneDie}
            </p>
          )}
        </div>

        <div className="flex justify-center gap-3">
          {!rolledDie && isMyTurn && (
            <button
              type="button"
              onClick={onRoll}
              disabled={rolling}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#c9962b] text-[#1f1608] hover:bg-[#b58520] transition-colors cursor-pointer disabled:opacity-60"
            >
              <Dices className="w-4 h-4" />
              {copy.rollOneDie}
            </button>
          )}
          {rolledDie && isMyTurn && (
            <button
              type="button"
              onClick={onDone}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#237a4b] text-white hover:bg-[#1c633c] transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              {copy.doneChallenge}
            </button>
          )}
        </div>
      </div>
    </ModalBackdrop>
  );
};

/* ---------------- Trade Modal (BERTUKAR) ---------------- */
export const TradeModal: React.FC<{
  lang: Language;
  state: GameRoomState;
  myPlayerId: string;
  isLocalPassAndPlay: boolean;
  onPropose: (toPlayerId: string, giveCardId: string, wantCardId: string) => void;
  onSkip: () => void;
  onRespond: (targetPlayerId: string, accept: boolean) => void;
}> = ({ lang, state, myPlayerId, isLocalPassAndPlay, onPropose, onSkip, onRespond }) => {
  const copy = t(lang);
  const trade = state.pendingTrade;
  if (!trade) return null;

  const fromPlayer = state.players.find((p) => p.id === trade.fromPlayerId);
  const toPlayer = trade.toPlayerId ? state.players.find((p) => p.id === trade.toPlayerId) : null;
  const options = getTradeOptionsForPlayer(state, trade.fromPlayerId, trade.rowNumber);

  const [selectedTargetId, setSelectedTargetId] = useState<string>(options[0]?.player.id ?? '');
  const selectedTarget = options.find((o) => o.player.id === selectedTargetId) ?? options[0];
  const [wantCardId, setWantCardId] = useState<string>(selectedTarget?.eligibleCards[0] ?? '');
  const [giveCardId, setGiveCardId] = useState<string>(fromPlayer?.ownedCardIds[0] ?? '');

  // Incoming proposal awaiting response
  if (trade.status === 'awaiting_response') {
    const giveCard = trade.giveCardId ? CARD_BY_ID[trade.giveCardId] : null;
    const wantCard = trade.wantCardId ? CARD_BY_ID[trade.wantCardId] : null;
    const canRespond = !toPlayer?.isBot && (isLocalPassAndPlay || myPlayerId === trade.toPlayerId);

    return (
      <ModalBackdrop maxWidth="max-w-md">
        <div className="flex items-center gap-2 mb-3">
          <ArrowLeftRight className="w-5 h-5 text-[#c9962b]" />
          <h2 className="font-display text-xl font-bold">{copy.tradeIncomingTitle}</h2>
        </div>

        <p className="text-sm text-[var(--text-secondary)] mb-4">
          <strong>{fromPlayer?.name}</strong> ↔ <strong>{toPlayer?.name}</strong>
        </p>

        {giveCard && wantCard && (
          <div className="grid grid-cols-2 gap-3 mb-5">
            <div className="p-3 rounded-xl bg-[#f5ecd9] dark:bg-[#1a165e] border border-[var(--border-subtle)] text-center">
              <p className="text-[11px] text-[var(--text-secondary)]">
                {fromPlayer?.name}
              </p>
              <p className="font-display font-bold text-base mt-1">
                {lang === 'id' ? giveCard.nameId : giveCard.nameEn}
              </p>
              <p className="text-xs font-mono-num text-[#9a721a] dark:text-[#f0c75e]">
                {lang === 'id' ? giveCard.verseRefId : giveCard.verseRefEn}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#f5ecd9] dark:bg-[#1a165e] border border-[var(--border-subtle)] text-center">
              <p className="text-[11px] text-[var(--text-secondary)]">
                {toPlayer?.name}
              </p>
              <p className="font-display font-bold text-base mt-1">
                {lang === 'id' ? wantCard.nameId : wantCard.nameEn}
              </p>
              <p className="text-xs font-mono-num text-[#9a721a] dark:text-[#f0c75e]">
                {lang === 'id' ? wantCard.verseRefId : wantCard.verseRefEn}
              </p>
            </div>
          </div>
        )}

        {canRespond ? (
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => onRespond(trade.toPlayerId!, false)}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-[#efe5d0] dark:bg-[#231d6b] cursor-pointer"
            >
              {copy.tradeDecline}
            </button>
            <button
              type="button"
              onClick={() => onRespond(trade.toPlayerId!, true)}
              className="px-5 py-2 rounded-lg text-sm font-semibold bg-[#237a4b] text-white hover:bg-[#1b613b] cursor-pointer"
            >
              {copy.tradeAccept}
            </button>
          </div>
        ) : (
          <p className="text-sm text-center text-[var(--text-secondary)] py-2">
            {copy.tradeWaiting}
          </p>
        )}
      </ModalBackdrop>
    );
  }

  // Sender selecting cards
  const isSender = !fromPlayer?.isBot && (isLocalPassAndPlay || myPlayerId === trade.fromPlayerId);
  if (!isSender) return null;

  return (
    <ModalBackdrop maxWidth="max-w-lg">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div>
          <h2 className="font-display text-2xl font-bold">{copy.tradeTitle}</h2>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            {copy.tradeDesc} {trade.rowNumber}.
          </p>
        </div>
        <button
          type="button"
          onClick={onSkip}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {options.length === 0 || !fromPlayer?.ownedCardIds.length ? (
        <div className="py-6 text-center text-sm text-[var(--text-secondary)]">
          {copy.tradeNoEligible}
        </div>
      ) : (
        <div className="space-y-4 my-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">{copy.tradeSelectPlayer}</label>
            <div className="flex flex-wrap gap-2">
              {options.map((opt) => (
                <button
                  key={opt.player.id}
                  type="button"
                  onClick={() => {
                    setSelectedTargetId(opt.player.id);
                    setWantCardId(opt.eligibleCards[0] ?? '');
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    selectedTarget?.player.id === opt.player.id
                      ? 'bg-[#c9962b] text-[#1f1608] border-[#c9962b]'
                      : 'bg-[#f5ecd9] dark:bg-[#1a165e] border-[var(--border-subtle)]'
                  }`}
                >
                  {opt.player.name}
                </button>
              ))}
            </div>
          </div>

          {selectedTarget && (
            <div>
              <label className="block text-xs font-semibold mb-1.5">{copy.tradeWantCard}</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {selectedTarget.eligibleCards.map((cid) => {
                  const card = CARD_BY_ID[cid];
                  return (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => setWantCardId(cid)}
                      className={`p-2.5 rounded-lg text-left border transition-colors cursor-pointer ${
                        wantCardId === cid
                          ? 'bg-[#c9962b]/20 border-[#c9962b] ring-1 ring-[#c9962b]'
                          : 'bg-[#f5ecd9] dark:bg-[#1a165e] border-[var(--border-subtle)]'
                      }`}
                    >
                      <p className="font-display font-bold text-xs truncate">
                        {lang === 'id' ? card.nameId : card.nameEn}
                      </p>
                      <p className="text-[10px] font-mono-num text-[var(--text-secondary)]">
                        {lang === 'id' ? card.verseRefId : card.verseRefEn}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold mb-1.5">{copy.tradeGiveCard}</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-36 overflow-y-auto custom-scroll pr-1">
              {fromPlayer.ownedCardIds.map((cid) => {
                const card = CARD_BY_ID[cid];
                return (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => setGiveCardId(cid)}
                    className={`p-2.5 rounded-lg text-left border transition-colors cursor-pointer ${
                      giveCardId === cid
                        ? 'bg-[#237a4b]/15 border-[#237a4b] ring-1 ring-[#237a4b]'
                        : 'bg-[#f5ecd9] dark:bg-[#1a165e] border-[var(--border-subtle)]'
                    }`}
                  >
                    <p className="font-display font-bold text-xs truncate">
                      {lang === 'id' ? card.nameId : card.nameEn}
                    </p>
                    <p className="text-[10px] text-[var(--text-secondary)]">
                      {copy.rowLabel} {card.rowNumber}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-end gap-2.5 mt-4">
        <button
          type="button"
          onClick={onSkip}
          className="px-4 py-2 rounded-lg text-sm font-medium bg-[#efe5d0] dark:bg-[#1f1a68] cursor-pointer"
        >
          {copy.skip}
        </button>
        {options.length > 0 && selectedTarget && wantCardId && giveCardId && (
          <button
            type="button"
            onClick={() => onPropose(selectedTarget.player.id, giveCardId, wantCardId)}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg text-sm font-semibold bg-[#c9962b] text-[#1f1608] hover:bg-[#b58520] cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" />
            {copy.tradeSend}
          </button>
        )}
      </div>
    </ModalBackdrop>
  );
};

/* ---------------- Rules Modal ---------------- */
export const RulesModal: React.FC<{ lang: Language; onClose: () => void }> = ({
  lang,
  onClose,
}) => {
  const copy = t(lang);
  return (
    <ModalBackdrop onClose={onClose} maxWidth="max-w-lg">
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#c9962b]" />
          <h2 className="font-display text-2xl font-bold">{copy.rulesBtn}</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <ol className="space-y-3 text-sm leading-relaxed list-decimal list-inside">
        {SHORT_RULES[lang].map((rule, idx) => (
          <li key={idx} className="text-[var(--text-primary)]">
            {rule}
          </li>
        ))}
      </ol>

      <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#c9962b] text-[#1f1608] cursor-pointer"
        >
          {copy.close}
        </button>
      </div>
    </ModalBackdrop>
  );
};

/* ---------------- Church Move Helper Banner (non-blocking inside board panel) ---------------- */
export const ChurchMoveBar: React.FC<{
  lang: Language;
  allowedTileIndices: number[];
  onChoose: (tileIndex: number) => void;
}> = ({ lang, allowedTileIndices, onChoose }) => {
  const copy = t(lang);
  return (
    <div className="rounded-xl p-3.5 bg-[#fff2c2] dark:bg-[#1e1869] border border-[#c9962b] shadow-sm space-y-2.5">
      <div>
        <h3 className="font-display font-bold text-sm text-[#3a2607] dark:text-[#f8df93]">
          {copy.churchTitle}
        </h3>
        <p className="text-xs text-[#694d1e] dark:text-[#d5d0eb] mt-0.5">
          {copy.churchDesc}
        </p>
      </div>
      <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto custom-scroll">
        {allowedTileIndices.map((idx) => {
          const tile = BOARD_TILES[idx];
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onChoose(idx)}
              className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white dark:bg-[#2b2482] text-[#2a2118] dark:text-white border border-[#c9962b]/40 hover:bg-[#c9962b] hover:text-[#1f1608] transition-colors cursor-pointer"
            >
              {lang === 'id' ? tile.nameId : tile.nameEn}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ---------------- Victory Modal ---------------- */
export const VictoryModal: React.FC<{
  lang: Language;
  state: GameRoomState;
  isHost: boolean;
  onOpenReflection: () => void;
  onResetGame: () => void;
}> = ({ lang, state, isHost, onOpenReflection, onResetGame }) => {
  const copy = t(lang);
  const win = state.winInfo;
  if (!win) return null;

  const conditionLabel =
    win.condition === 'three_sets'
      ? copy.winByThreeSets
      : win.condition === 'line_completion'
        ? copy.winByLine
        : copy.winByGospels;

  return (
    <ModalBackdrop maxWidth="max-w-md">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#c9962b]/20 text-[#b07d16] dark:text-[#f2c85b] flex items-center justify-center mb-4">
          <Award className="w-9 h-9" />
        </div>
        <p className="text-xs font-semibold text-[#9a721a] dark:text-[#f0c75e]">
          {conditionLabel}
        </p>
        <h2 className="font-display text-3xl font-bold mt-1">{win.winnerName}</h2>
        <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
          {lang === 'id' ? win.detailId : win.detailEn}
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onOpenReflection}
            className="inline-flex items-center justify-center gap-2 w-full px-5 py-3 rounded-xl text-sm font-semibold bg-[#c9962b] text-[#1f1608] hover:bg-[#b58520] transition-colors cursor-pointer"
          >
            <Heart className="w-4 h-4" />
            {copy.openReflection}
          </button>
          {isHost && (
            <button
              type="button"
              onClick={onResetGame}
              className="inline-flex items-center justify-center gap-2 w-full px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#efe5d0] dark:bg-[#1f1a68] text-[#2a2118] dark:text-[#f6f1e6] hover:bg-[#e4d5b7] dark:hover:bg-[#2b2482] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {copy.playAgain}
            </button>
          )}
        </div>
      </div>
    </ModalBackdrop>
  );
};

/* ---------------- Closing Reflection & Prayer Modal ---------------- */
export const ReflectionPrayerModal: React.FC<{
  lang: Language;
  onClose: () => void;
}> = ({ lang, onClose }) => {
  const copy = t(lang);
  return (
    <ModalBackdrop onClose={onClose} maxWidth="max-w-lg">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-[#be3a3a] dark:text-[#f0b4c6]" />
          <h2 className="font-display text-2xl font-bold">
            {lang === 'id' ? PRAYER_CONTENT.titleId : PRAYER_CONTENT.titleEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
        {lang === 'id' ? PRAYER_CONTENT.inviteId : PRAYER_CONTENT.inviteEn}
      </p>

      <blockquote className="mt-4 p-5 rounded-xl bg-[#f5ecd9] dark:bg-[#191558] border border-[#c9962b]/40 font-display italic text-[17px] leading-relaxed text-[#2a2118] dark:text-[#fff9ec]">
        “{lang === 'id' ? PRAYER_CONTENT.prayerId : PRAYER_CONTENT.prayerEn}”
      </blockquote>

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2 rounded-lg text-sm font-semibold bg-[#c9962b] text-[#1f1608] cursor-pointer"
        >
          {copy.close}
        </button>
      </div>
    </ModalBackdrop>
  );
};
