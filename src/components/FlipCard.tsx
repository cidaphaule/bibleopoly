import React, { useState } from 'react';
import { RotateCw } from 'lucide-react';
import { EvangelismCard, Language } from '../types/game';
import { t } from '../data/translations';
import { playCardFlipSound } from '../utils/sound';
import { BoardTileIcon } from './BoardTileIcon';
import { BOARD_TILES } from '../data/gameData';

interface FlipCardProps {
  card: EvangelismCard;
  lang: Language;
  initialFlipped?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showFlipButton?: boolean;
  className?: string;
}

export const FlipCard: React.FC<FlipCardProps> = ({
  card,
  lang,
  initialFlipped = false,
  size = 'lg',
  showFlipButton = true,
  className = '',
}) => {
  const [flipped, setFlipped] = useState(initialFlipped);
  const [imgError, setImgError] = useState(false);
  const copy = t(lang);

  const name = lang === 'id' ? card.nameId : card.nameEn;
  const setLabel = lang === 'id' ? card.setLabelId : card.setLabelEn;
  const verseRef = lang === 'id' ? card.verseRefId : card.verseRefEn;
  const message = lang === 'id' ? card.messageId : card.messageEn;

  const matchingTile = BOARD_TILES.find((tile) => tile.cardId === card.id);

  const dimensions =
    size === 'sm'
      ? 'w-[170px] h-[220px]'
      : size === 'md'
        ? 'w-[240px] h-[306px]'
        : 'w-[290px] sm:w-[320px] h-[368px] sm:h-[404px]';

  const handleToggleFlip = () => {
    playCardFlipSound();
    setFlipped((f) => !f);
  };

  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      <div
        role="button"
        tabIndex={0}
        onClick={handleToggleFlip}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleToggleFlip();
          }
        }}
        aria-label={`${name} — ${copy.flipCard}`}
        className={`perspective-1200 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-2xl ${dimensions}`}
      >
        <div
          className={`relative w-full h-full preserve-3d transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            flipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* FRONT SIDE: Verse & Evangelism Message (PDF faithful gradient & 2-part layout) */}
          <div
            className="absolute inset-0 backface-hidden rounded-2xl overflow-hidden shadow-xl flex flex-col justify-between p-5 sm:p-6 border border-black/10"
            style={{ background: card.frontGradient }}
          >
            {/* Top color band */}
            <div
              className="absolute top-0 left-0 right-0 h-2"
              style={{ backgroundColor: card.bandColor }}
            />

            <div className={`text-center mt-1 ${card.frontTextDark ? 'text-[#1c1612]' : 'text-[#fffdf9]'}`}>
              <p
                className={`font-display italic ${
                  size === 'sm' ? 'text-[11px]' : 'text-sm'
                } opacity-90 tracking-wide`}
              >
                {setLabel} — {name}
              </p>
              <h3
                className={`font-display font-bold mt-2 leading-tight ${
                  size === 'sm' ? 'text-lg' : size === 'md' ? 'text-2xl' : 'text-[28px] sm:text-[32px]'
                }`}
              >
                {verseRef}
              </h3>
            </div>

            {/* Bottom readable message */}
            <div
              className={`my-auto flex items-center justify-center text-center ${
                card.frontTextDark ? 'text-[#1d1713]' : 'text-[#fffdf9]'
              }`}
            >
              <p
                className={`font-display font-medium leading-relaxed ${
                  size === 'sm'
                    ? 'text-[10.5px] line-clamp-5'
                    : size === 'md'
                      ? 'text-[13px]'
                      : 'text-[15.5px] sm:text-[16.5px]'
                }`}
              >
                {message}
              </p>
            </div>

            <div
              className={`flex items-center justify-between text-[11px] font-medium pt-2 border-t ${
                card.frontTextDark
                  ? 'border-black/15 text-black/65'
                  : 'border-white/25 text-white/80'
              }`}
            >
              <span>#{String(card.number).padStart(2, '0')}</span>
              <span>{copy.rowLabel} {card.rowNumber}</span>
              <span>{card.isGospel ? (lang === 'id' ? '4 Injil' : '4 Gospels') : setLabel}</span>
            </div>
          </div>

          {/* BACK SIDE: Extracted Warm Flat Illustration from PDF */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl overflow-hidden shadow-xl border border-black/15 bg-[#f7efe0] flex flex-col">
            <div
              className="absolute top-0 left-0 right-0 h-2 z-10"
              style={{ backgroundColor: card.bandColor }}
            />
            {!imgError ? (
              <img
                src={card.imagePath}
                alt={`${name} — ${setLabel}`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className="w-full h-full flex flex-col items-center justify-center p-6"
                style={{ background: card.frontGradient }}
              >
                <div className="w-28 h-28">
                  {matchingTile && <BoardTileIcon tile={matchingTile} />}
                </div>
              </div>
            )}

            {/* Subtle bottom name label for instant recognition */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-4 pt-8 pb-3 flex items-end justify-between">
              <div className="text-white">
                <p className="text-[11px] text-white/80 leading-none">{setLabel}</p>
                <p className="font-display font-bold text-base leading-tight mt-0.5">{name}</p>
              </div>
              <span className="text-[11px] font-mono-num text-white/90">{verseRef}</span>
            </div>
          </div>
        </div>
      </div>

      {showFlipButton && (
        <div className="flex items-center gap-3">
          <span className="text-xs text-[var(--text-secondary)]">
            {flipped ? copy.backSide : copy.frontSide}
          </span>
          <button
            type="button"
            onClick={handleToggleFlip}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#f0e6d2] dark:bg-[#1e1b5c] text-[#2a2118] dark:text-[#f6f1e6] hover:bg-[#e5d6ba] dark:hover:bg-[#2a2678] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
            {copy.flipCard}
          </button>
        </div>
      )}
    </div>
  );
};
