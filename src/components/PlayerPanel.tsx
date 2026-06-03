import { PlayerColor, Token } from '../types/ludo';

interface PlayerPanelProps {
  color: PlayerColor;
  name: string;
  tokens: Token[];
  isActive: boolean;
  diceRolled: boolean;
  movableTokens: string[];
  onSkip: () => void;
}

const COLOR_THEME: Record<PlayerColor, {
  bg: string; border: string; header: string; text: string; tokenDot: string; badge: string;
}> = {
  red:    { bg: 'bg-red-50',    border: 'border-red-400',    header: 'bg-red-500',    text: 'text-red-700',    tokenDot: 'bg-red-500',    badge: 'bg-red-100 text-red-700' },
  green:  { bg: 'bg-green-50',  border: 'border-green-400',  header: 'bg-green-500',  text: 'text-green-700',  tokenDot: 'bg-green-500',  badge: 'bg-green-100 text-green-700' },
  yellow: { bg: 'bg-yellow-50', border: 'border-yellow-400', header: 'bg-yellow-500', text: 'text-yellow-700', tokenDot: 'bg-yellow-400', badge: 'bg-yellow-100 text-yellow-700' },
  blue:   { bg: 'bg-blue-50',   border: 'border-blue-400',   header: 'bg-blue-500',   text: 'text-blue-700',   tokenDot: 'bg-blue-500',   badge: 'bg-blue-100 text-blue-700' },
};

const ICONS: Record<PlayerColor, string> = {
  red: '🔴',
  green: '🟢',
  yellow: '🟡',
  blue: '🔵',
};

export default function PlayerPanel({
  color,
  name,
  tokens,
  isActive,
  diceRolled,
  movableTokens,
  onSkip,
}: PlayerPanelProps) {
  const theme = COLOR_THEME[color];
  const finishedCount = tokens.filter((t) => t.state === 'finished').length;
  const activeCount = tokens.filter((t) => t.state === 'active').length;
  const homeCount = tokens.filter((t) => t.state === 'home').length;

  const canSkip = diceRolled && movableTokens.length === 0 && isActive;

  return (
    <div
      className={`
        rounded-xl border-2 overflow-hidden transition-all duration-300
        ${theme.border} ${theme.bg}
        ${isActive ? 'shadow-lg scale-[1.02] ring-2 ring-offset-1 ' + theme.border : 'opacity-80'}
      `}
    >
      {/* Header */}
      <div className={`${theme.header} px-3 py-2 flex items-center justify-between`}>
        <div className="flex items-center gap-2">
          <span className="text-lg">{ICONS[color]}</span>
          <span className="font-bold text-white text-sm">{name}</span>
        </div>
        {isActive && (
          <span className="text-xs bg-white/30 text-white px-2 py-0.5 rounded-full font-semibold animate-pulse">
            TURN
          </span>
        )}
      </div>

      {/* Token Status */}
      <div className="px-3 py-2">
        <div className="flex gap-1.5 flex-wrap mb-2">
          {tokens.map((token) => (
            <div
              key={token.id}
              className={`
                w-7 h-7 rounded-full border-2 border-white flex items-center justify-center
                text-white text-xs font-bold shadow-sm
                ${token.state === 'finished'
                  ? 'bg-gray-400 border-gray-300'
                  : token.state === 'home'
                  ? theme.tokenDot + ' opacity-50'
                  : theme.tokenDot
                }
              `}
              title={`Token ${token.index + 1}: ${token.state}`}
            >
              {token.state === 'finished' ? '✓' : token.index + 1}
            </div>
          ))}
        </div>

        <div className="flex gap-1 text-xs flex-wrap">
          <span className={`px-1.5 py-0.5 rounded-full font-medium ${theme.badge}`}>
            🏠 {homeCount}
          </span>
          <span className={`px-1.5 py-0.5 rounded-full font-medium ${theme.badge}`}>
            ▶ {activeCount}
          </span>
          <span className="px-1.5 py-0.5 rounded-full font-medium bg-gray-100 text-gray-700">
            ✓ {finishedCount}
          </span>
        </div>

        {/* Skip button */}
        {canSkip && (
          <button
            onClick={onSkip}
            className={`mt-2 w-full text-xs py-1 px-2 rounded-lg border ${theme.border} ${theme.text} font-semibold hover:opacity-80 transition`}
          >
            No moves — Skip Turn
          </button>
        )}
      </div>
    </div>
  );
}
