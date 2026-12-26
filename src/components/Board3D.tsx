import React, { useRef, useState } from 'react';
import {
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Move,
  Compass,
  RefreshCw,
} from 'lucide-react';
import { BOARD_TILES, CARD_BY_ID, PAWN_COLORS } from '../data/gameData';
import { BoardTile, Language, Player } from '../types/game';
import { t } from '../data/translations';

interface Board3DProps {
  lang: Language;
  players: Player[];
  activePlayerId: string | null;
  cardOwners: Record<string, string>;
  allowedChurchTiles: number[];
  onTileClick: (tile: BoardTile) => void;
  onDeckClick: (deck: 'story' | 'gospel' | 'activity' | 'witness') => void;
}

/**
 * Exact pixel-measured percentage grid boundaries from
 * public/assets/aistudio/board_game_a294a460.jpeg (1600×1600).
 * Every tile hotspot aligns precisely onto the original illustration!
 */
const COL_BOUNDS = [1.91, 14.59, 23.47, 32.28, 41.09, 49.97, 58.78, 67.62, 76.47, 85.31, 98.03];
const ROW_BOUNDS = [1.91, 14.59, 23.47, 32.31, 41.16, 49.97, 58.84, 67.66, 76.5, 85.34, 98.03];

function getTileRect(tile: BoardTile) {
  const left = COL_BOUNDS[tile.gridCol];
  const right = COL_BOUNDS[tile.gridCol + 1];
  const top = ROW_BOUNDS[tile.gridRow];
  const bottom = ROW_BOUNDS[tile.gridRow + 1];
  return {
    left: `${left}%`,
    top: `${top}%`,
    width: `${right - left}%`,
    height: `${bottom - top}%`,
  };
}

export const Board3D: React.FC<Board3DProps> = ({
  lang,
  players,
  activePlayerId,
  cardOwners,
  allowedChurchTiles,
  onTileClick,
  onDeckClick,
}) => {
  const copy = t(lang);
  const [rotZ, setRotZ] = useState(0); // 0..360 board spin
  const [tiltX, setTiltX] = useState(12); // gentle 3D tabletop angle
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [interactionMode, setInteractionMode] = useState<'rotate' | 'pan'>('rotate');
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef({
    clientX: 0,
    clientY: 0,
    rotZ: 0,
    tiltX: 12,
    panX: 0,
    panY: 0,
    shift: false,
  });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button[data-tile="true"], button[data-deck="true"]')) {
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      rotZ,
      tiltX,
      panX: pan.x,
      panY: pan.y,
      shift: e.shiftKey || interactionMode === 'pan' || e.button === 1,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.clientX;
    const dy = e.clientY - dragStartRef.current.clientY;

    if (dragStartRef.current.shift) {
      setPan({
        x: Math.max(-360, Math.min(360, dragStartRef.current.panX + dx)),
        y: Math.max(-280, Math.min(280, dragStartRef.current.panY + dy)),
      });
    } else {
      const nextRot = (dragStartRef.current.rotZ + dx * 0.45) % 360;
      const nextTilt = Math.max(0, Math.min(54, dragStartRef.current.tiltX - dy * 0.25));
      setRotZ(nextRot);
      setTiltX(nextTilt);
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.09 : 0.09;
    setZoom((z) => Math.max(0.55, Math.min(2.2, Number((z + delta).toFixed(2)))));
  };

  const handleReset = () => {
    setRotZ(0);
    setTiltX(12);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const playersByTile = new Map<number, Player[]>();
  for (const p of players) {
    const arr = playersByTile.get(p.position) ?? [];
    arr.push(p);
    playersByTile.set(p.position, arr);
  }

  const getPlayerHex = (colorId: Player['color']) =>
    PAWN_COLORS.find((c) => c.id === colorId)?.hex ?? '#BE3A3A';

  const churchSet = new Set(allowedChurchTiles);

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] table-surface-light dark:table-surface-dark select-none">
      {/* 360° Camera Canvas */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        className={`flex-1 w-full flex items-center justify-center overflow-hidden touch-none ${
          isDragging ? 'cursor-grabbing' : interactionMode === 'pan' ? 'cursor-move' : 'cursor-grab'
        }`}
        style={{ perspective: '1350px' }}
      >
        <div
          className="relative"
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom}) rotateX(${tiltX}deg) rotateZ(${rotZ}deg)`,
            transformStyle: 'preserve-3d',
            transition: isDragging ? 'none' : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
            width: 'min(92vw, 77vh, 740px)',
            height: 'min(92vw, 77vh, 740px)',
          }}
        >
          {/* Physical board frame & subtle drop shadow */}
          <div className="relative w-full h-full rounded-xl overflow-hidden shadow-[0_28px_65px_-16px_rgba(24,18,10,0.5)] dark:shadow-[0_30px_75px_-12px_rgba(0,0,0,0.85)] ring-2 ring-[#7a5832]/70 dark:ring-[#e6b84c]/45 bg-[#e8dcc2] dark:bg-[#120d54]">
            {/* EXACT FULL 1600x1600 ILLUSTRATION FROM ATTACHED BOARD JPEG */}
            <img
              src="/assets/aistudio/board_game_a294a460.jpeg"
              alt={copy.appName}
              referrerPolicy="no-referrer"
              draggable={false}
              className="w-full h-full object-fill pointer-events-none select-none dark:brightness-[0.92] dark:contrast-[1.05]"
            />

            {/* 4 Compact Interactive Card Stacks tucked at the inner corners */}
            <button
              type="button"
              data-deck="true"
              onClick={() => onDeckClick('story')}
              title={`${copy.storyDeck} — ${copy.inspectDeckHint}`}
              style={{ left: '16.2%', top: '16.2%' }}
              className="absolute z-20 flex flex-col items-center justify-center px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-md bg-[#faf1dc]/92 dark:bg-[#120d54]/92 border border-[#c9962b] shadow-lg hover:scale-105 transition-transform cursor-pointer backdrop-blur-[2px]"
            >
              <span className="text-[8px] sm:text-[9.5px] font-bold text-[#4a3111] dark:text-[#f5d57a] leading-none whitespace-nowrap">
                {copy.storyDeck}
              </span>
              <span className="text-[7px] sm:text-[8px] font-mono-num text-[#7c6140] dark:text-[#d0cae6] mt-0.5 leading-none">
                20
              </span>
            </button>

            <button
              type="button"
              data-deck="true"
              onClick={() => onDeckClick('gospel')}
              title={`${copy.gospelDeck} — ${copy.inspectDeckHint}`}
              style={{ right: '16.2%', top: '16.2%' }}
              className="absolute z-20 flex flex-col items-center justify-center px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-md bg-[#d8b34e]/94 dark:bg-[#1e1866]/94 border border-[#fff2bd]/90 shadow-lg hover:scale-105 transition-transform cursor-pointer backdrop-blur-[2px]"
            >
              <span className="text-[8px] sm:text-[9.5px] font-bold text-[#332106] dark:text-[#f5d57a] leading-none whitespace-nowrap">
                {copy.gospelDeck}
              </span>
              <span className="text-[7px] sm:text-[8px] font-mono-num text-[#4a310a] dark:text-[#e2dcfa] mt-0.5 leading-none">
                4
              </span>
            </button>

            <button
              type="button"
              data-deck="true"
              onClick={() => onDeckClick('activity')}
              title={copy.activityDeck}
              style={{ left: '16.2%', bottom: '16.2%' }}
              className="absolute z-20 flex flex-col items-center justify-center px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-md bg-[#e8f2ec]/92 dark:bg-[#143038]/92 border border-[#2b7a4b] shadow-lg hover:scale-105 transition-transform cursor-pointer backdrop-blur-[2px]"
            >
              <span className="text-[8px] sm:text-[9.5px] font-bold text-[#1e5735] dark:text-[#98e0b5] leading-none whitespace-nowrap">
                {copy.activityDeck}
              </span>
              <span className="text-[7px] sm:text-[8px] font-mono-num text-[#38694c] dark:text-[#bce8ce] mt-0.5 leading-none">
                1–6
              </span>
            </button>

            <button
              type="button"
              data-deck="true"
              onClick={() => onDeckClick('witness')}
              title={copy.witnessDeck}
              style={{ right: '16.2%', bottom: '16.2%' }}
              className="absolute z-20 flex flex-col items-center justify-center px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-md bg-[#f5e7e1]/92 dark:bg-[#351b45]/92 border border-[#8f3d56] shadow-lg hover:scale-105 transition-transform cursor-pointer backdrop-blur-[2px]"
            >
              <span className="text-[8px] sm:text-[9.5px] font-bold text-[#69273b] dark:text-[#f0b4c6] leading-none whitespace-nowrap">
                {copy.witnessDeck}
              </span>
              <span className="text-[7px] sm:text-[8px] font-mono-num text-[#874358] dark:text-[#f5d0db] mt-0.5 leading-none">
                1–6
              </span>
            </button>

            {/* 36 Precision-Aligned Interactive Tile Hotspots */}
            {BOARD_TILES.map((tile) => {
              const label = lang === 'id' ? tile.nameId : tile.nameEn;
              const ownerId = tile.cardId ? cardOwners[tile.cardId] : undefined;
              const owner = ownerId ? players.find((p) => p.id === ownerId) : undefined;
              const isChurchTarget = churchSet.has(tile.index);
              const pawns = playersByTile.get(tile.index) ?? [];
              const cardMeta = tile.cardId ? CARD_BY_ID[tile.cardId] : undefined;
              const rect = getTileRect(tile);

              return (
                <button
                  key={tile.id}
                  type="button"
                  data-tile="true"
                  onClick={() => onTileClick(tile)}
                  aria-label={label}
                  title={
                    cardMeta
                      ? `${label} — ${lang === 'id' ? cardMeta.verseRefId : cardMeta.verseRefEn}${
                          owner ? ` (${owner.name})` : ''
                        }`
                      : label
                  }
                  style={rect}
                  className={`absolute z-10 flex items-center justify-center cursor-pointer transition-all focus:outline-none ${
                    isChurchTarget
                      ? 'bg-amber-300/38 ring-2 ring-inset ring-amber-500 animate-pulse z-20'
                      : 'hover:bg-amber-200/20 dark:hover:bg-amber-300/18'
                  }`}
                >
                  {/* Owner Color Ribbon Dot */}
                  {owner && (
                    <span
                      className="absolute top-[4%] right-[4%] w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full border-2 border-white shadow-md z-20"
                      style={{ backgroundColor: getPlayerHex(owner.color) }}
                      title={owner.name}
                    />
                  )}

                  {/* Player Pawns Standing on Exact Tile */}
                  {pawns.length > 0 && (
                    <div className="relative z-30 flex flex-wrap items-center justify-center gap-[2px] max-w-[92%] pointer-events-none">
                      {pawns.map((p) => {
                        const isActive = p.id === activePlayerId;
                        return (
                          <span
                            key={p.id}
                            className={`flex items-center justify-center rounded-full text-white font-bold shadow-[0_3px_8px_rgba(0,0,0,0.45)] border-2 transition-transform ${
                              isActive
                                ? 'w-5 h-5 sm:w-6 sm:h-6 text-[9px] sm:text-[10px] border-yellow-200 ring-2 ring-amber-400/90 scale-115'
                                : 'w-4 h-4 sm:w-5 sm:h-5 text-[8px] sm:text-[9px] border-white'
                            }`}
                            style={{
                              backgroundColor: getPlayerHex(p.color),
                              transform: `rotateZ(${-rotZ}deg)`,
                            }}
                            title={p.name}
                          >
                            {p.isBot ? 'B' : p.name.slice(0, 1).toUpperCase()}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Camera 360° Control Dock */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#fffdf8]/95 dark:bg-[#120d54]/95 border-t border-[var(--border-subtle)] backdrop-blur-sm">
        <div className="hidden lg:flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <Compass className="w-3.5 h-3.5 text-[#c9962b]" />
          <span>{copy.dragHint}</span>
        </div>

        <div className="flex items-center flex-wrap gap-1.5 w-full lg:w-auto justify-center lg:justify-end">
          {/* Rotate vs Pan Mode */}
          <div className="flex items-center p-0.5 rounded-lg bg-[#efe5d0] dark:bg-[#0c0a33]">
            <button
              type="button"
              onClick={() => setInteractionMode('rotate')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                interactionMode === 'rotate'
                  ? 'bg-white dark:bg-[#231d73] text-[#2a2118] dark:text-white shadow-sm'
                  : 'text-[#685846] dark:text-[#bdb7d6]'
              }`}
              title={copy.rotateMode}
            >
              <Compass className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{copy.rotateMode}</span>
            </button>
            <button
              type="button"
              onClick={() => setInteractionMode('pan')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                interactionMode === 'pan'
                  ? 'bg-white dark:bg-[#231d73] text-[#2a2118] dark:text-white shadow-sm'
                  : 'text-[#685846] dark:text-[#bdb7d6]'
              }`}
              title={copy.panMode}
            >
              <Move className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{copy.panMode}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setRotZ((r) => r - 90)}
            title={copy.rotateLeft}
            aria-label={copy.rotateLeft}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#efe5d0] dark:bg-[#1e1a66] text-[#2a2118] dark:text-[#f6f1e6] hover:bg-[#e5d5b5] dark:hover:bg-[#2c2685] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setRotZ((r) => r + 90)}
            title={copy.rotateRight}
            aria-label={copy.rotateRight}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#efe5d0] dark:bg-[#1e1a66] text-[#2a2118] dark:text-[#f6f1e6] hover:bg-[#e5d5b5] dark:hover:bg-[#2c2685] transition-colors cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.55, Number((z - 0.15).toFixed(2))))}
            title={copy.zoomOut}
            aria-label={copy.zoomOut}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#efe5d0] dark:bg-[#1e1a66] text-[#2a2118] dark:text-[#f6f1e6] hover:bg-[#e5d5b5] dark:hover:bg-[#2c2685] transition-colors cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-xs font-mono-num min-w-[40px] text-center text-[var(--text-secondary)]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
            title={copy.zoomIn}
            aria-label={copy.zoomIn}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#efe5d0] dark:bg-[#1e1a66] text-[#2a2118] dark:text-[#f6f1e6] hover:bg-[#e5d5b5] dark:hover:bg-[#2c2685] transition-colors cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg text-xs font-semibold bg-[#c9962b] text-[#1f1608] hover:bg-[#b58420] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {copy.resetCamera}
          </button>
        </div>
      </div>
    </div>
  );
};
