import { useState, useEffect } from 'react';

interface DiceProps {
  value: number | null;
  rolling?: boolean;
  onClick: () => void;
  disabled: boolean;
  color: string;
}

const DOT_POSITIONS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[25, 25], [75, 75]],
  3: [[25, 25], [50, 50], [75, 75]],
  4: [[25, 25], [75, 25], [25, 75], [75, 75]],
  5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]],
  6: [[25, 20], [75, 20], [25, 50], [75, 50], [25, 80], [75, 80]],
};

const COLOR_STYLES: Record<string, { border: string; glow: string; bg: string }> = {
  red:    { border: 'border-red-700',    glow: 'shadow-red-400',    bg: 'from-red-50 to-red-100' },
  green:  { border: 'border-green-700',  glow: 'shadow-green-400',  bg: 'from-green-50 to-green-100' },
  yellow: { border: 'border-yellow-700', glow: 'shadow-yellow-400', bg: 'from-yellow-50 to-yellow-100' },
  blue:   { border: 'border-blue-700',   glow: 'shadow-blue-400',   bg: 'from-blue-50 to-blue-100' },
};

export default function Dice({ value, rolling, onClick, disabled, color }: DiceProps) {
  const [animFrame, setAnimFrame] = useState<number>(1);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (rolling || isAnimating) {
      let count = 0;
      const interval = setInterval(() => {
        setAnimFrame(Math.floor(Math.random() * 6) + 1);
        count++;
        if (count > 8) {
          clearInterval(interval);
          setIsAnimating(false);
        }
      }, 80);
      return () => clearInterval(interval);
    }
  }, [rolling, isAnimating]);

  const displayValue = isAnimating ? animFrame : (value ?? 1);
  const dots = DOT_POSITIONS[displayValue] || DOT_POSITIONS[1];
  const cs = COLOR_STYLES[color] || COLOR_STYLES.red;

  const handleClick = () => {
    if (disabled) return;
    setIsAnimating(true);
    onClick();
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={`
        relative rounded-xl border-4 ${cs.border}
        bg-gradient-to-br ${cs.bg}
        transition-all duration-200
        ${disabled
          ? 'opacity-50 cursor-not-allowed'
          : `cursor-pointer hover:scale-110 active:scale-95 shadow-lg ${cs.glow} hover:shadow-xl`
        }
        ${isAnimating ? 'animate-bounce' : ''}
      `}
      style={{ width: 72, height: 72 }}
      title={disabled ? 'Wait your turn' : 'Roll the dice!'}
      aria-label={`Dice showing ${displayValue}`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full p-1">
        {dots.map(([cx, cy], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={displayValue === 1 ? 14 : 10}
            className="fill-gray-800"
          />
        ))}
      </svg>
      {displayValue === 6 && !isAnimating && (
        <div className="absolute -top-2 -right-2 w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center">
          <span className="text-yellow-900 text-xs font-black">!</span>
        </div>
      )}
    </button>
  );
}
