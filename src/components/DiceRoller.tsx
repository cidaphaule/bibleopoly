import React from 'react';

interface DieProps {
  value: number;
  rolling?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const PIP_POSITIONS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [28, 28],
    [50, 50],
    [72, 72],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [28, 28],
    [72, 28],
    [50, 50],
    [28, 72],
    [72, 72],
  ],
  6: [
    [28, 24],
    [72, 24],
    [28, 50],
    [72, 50],
    [28, 76],
    [72, 76],
  ],
};

export const SingleDie: React.FC<DieProps> = ({ value, rolling = false, size = 'md' }) => {
  const safeVal = Math.min(6, Math.max(1, value || 1));
  const box =
    size === 'sm' ? 'w-10 h-10 rounded-lg' : size === 'lg' ? 'w-16 h-16 rounded-2xl' : 'w-12 h-12 rounded-xl';
  const pips = PIP_POSITIONS[safeVal] || PIP_POSITIONS[1];

  return (
    <div
      className={`${box} bg-[#fffdf8] dark:bg-[#f5efe2] border-2 border-[#b89a68] dark:border-[#e6b84c] shadow-md flex items-center justify-center shrink-0 ${
        rolling ? 'animate-dice-tumble' : ''
      }`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {pips.map(([cx, cy], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r="9.5"
            fill={safeVal === 1 ? '#BE3A3A' : '#1f1a16'}
          />
        ))}
      </svg>
    </div>
  );
};

interface DicePairProps {
  dice: [number, number] | null;
  rolling?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const DicePair: React.FC<DicePairProps> = ({ dice, rolling = false, size = 'md' }) => {
  const d1 = dice ? dice[0] : 3;
  const d2 = dice ? dice[1] : 4;
  return (
    <div className="flex items-center gap-2.5">
      <SingleDie value={d1} rolling={rolling} size={size} />
      <SingleDie value={d2} rolling={rolling} size={size} />
    </div>
  );
};
