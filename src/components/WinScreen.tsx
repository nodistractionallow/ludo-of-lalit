import { PlayerColor } from '../types/ludo';

interface WinScreenProps {
  winner: PlayerColor;
  winnerName: string;
  onRestart: () => void;
}

const COLOR_STYLES: Record<PlayerColor, { bg: string; text: string; border: string; emoji: string }> = {
  red:    { bg: 'from-red-500 to-red-700',    text: 'text-red-600',    border: 'border-red-400',    emoji: '🔴' },
  green:  { bg: 'from-green-500 to-green-700', text: 'text-green-600', border: 'border-green-400',  emoji: '🟢' },
  yellow: { bg: 'from-yellow-400 to-yellow-600', text: 'text-yellow-600', border: 'border-yellow-400', emoji: '🟡' },
  blue:   { bg: 'from-blue-500 to-blue-700',  text: 'text-blue-600',   border: 'border-blue-400',   emoji: '🔵' },
};

export default function WinScreen({ winner, winnerName, onRestart }: WinScreenProps) {
  const style = COLOR_STYLES[winner];

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-3xl p-8 max-w-sm w-full mx-4 shadow-2xl text-center animate-bounce-once">
        {/* Confetti-like decoration */}
        <div className="flex justify-center gap-2 mb-4 text-3xl">
          🎉 🎊 🏆 🎊 🎉
        </div>

        {/* Winner badge */}
        <div className={`w-24 h-24 rounded-full bg-gradient-to-br ${style.bg} mx-auto mb-4 flex items-center justify-center shadow-xl`}>
          <span className="text-5xl">{style.emoji}</span>
        </div>

        <h1 className="text-4xl font-black text-gray-800 mb-1">WINNER!</h1>
        <h2 className={`text-2xl font-bold ${style.text} mb-2`}>{winnerName}</h2>
        <p className="text-gray-500 text-sm mb-6">
          All 4 tokens safely reached home! 🏠
        </p>

        {/* Fair play badge */}
        <div className="bg-green-50 border border-green-200 rounded-xl p-3 mb-6">
          <p className="text-green-700 text-sm font-semibold">
            ✅ Fair & Square Win!
          </p>
          <p className="text-green-600 text-xs mt-1">
            Pure random dice • No manipulation • Honest gameplay
          </p>
        </div>

        <button
          onClick={onRestart}
          className={`
            w-full py-3 rounded-xl font-bold text-white text-lg
            bg-gradient-to-r ${style.bg}
            hover:opacity-90 active:scale-95 transition-all shadow-lg
          `}
        >
          🎲 Play Again
        </button>
      </div>
    </div>
  );
}
