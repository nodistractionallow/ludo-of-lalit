import { useState, useEffect } from 'react';
import { useGameStore } from './hooks/useGameStore';
import LudoBoard from './components/LudoBoard';
import Dice from './components/Dice';
import PlayerPanel from './components/PlayerPanel';
import WinScreen from './components/WinScreen';
import RulesModal from './components/RulesModal';
import { PlayerColor } from './types/ludo';

const PLAYER_COLORS: PlayerColor[] = ['red', 'green', 'yellow', 'blue'];
const PLAYER_NAMES: Record<PlayerColor, string> = {
  red: 'Red Player',
  green: 'Green Player',
  yellow: 'Yellow Player',
  blue: 'Blue Player',
};

const PLAYER_EMOJIS: Record<PlayerColor, string> = {
  red: '🔴',
  green: '🟢',
  yellow: '🟡',
  blue: '🔵',
};

const TURN_GRADIENT: Record<PlayerColor, string> = {
  red:    'from-red-500 to-rose-700',
  green:  'from-green-500 to-emerald-700',
  yellow: 'from-yellow-400 to-amber-600',
  blue:   'from-blue-500 to-indigo-700',
};

const DICE_COLORS: Record<PlayerColor, string> = {
  red: 'red', green: 'green', yellow: 'yellow', blue: 'blue',
};

export default function App() {
  const { state, handleRollDice, handleTokenClick, handleSkipTurn, resetGame } = useGameStore();
  const [showRules, setShowRules] = useState(false);
  const [flashDice, setFlashDice] = useState(false);
  const [lastRoll, setLastRoll] = useState<number | null>(null);

  const currentPlayer = state.players[state.currentPlayerIndex];

  // Auto-skip if no movable tokens after rolling
  useEffect(() => {
    if (
      state.diceRolled &&
      state.movableTokens.length === 0 &&
      state.phase === 'playing'
    ) {
      const timer = setTimeout(() => {
        handleSkipTurn();
      }, 2200);
      return () => clearTimeout(timer);
    }
  }, [state.diceRolled, state.movableTokens.length, state.phase, handleSkipTurn]);

  // Flash animation on dice roll
  useEffect(() => {
    if (state.diceValue !== null && state.diceValue !== lastRoll) {
      setLastRoll(state.diceValue);
      setFlashDice(true);
      const t = setTimeout(() => setFlashDice(false), 1200);
      return () => clearTimeout(t);
    }
  }, [state.diceValue, lastRoll]);

  const canRoll = !state.diceRolled && state.phase === 'playing';
  const canSkipManually =
    state.diceRolled && state.movableTokens.length === 0 && state.phase === 'playing';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-slate-900 to-purple-950 flex flex-col overflow-hidden">

      {/* ─── Header ─── */}
      <header className="flex items-center justify-between px-4 sm:px-6 py-3 bg-black/40 backdrop-blur-md border-b border-white/10 z-10">
        <div className="flex items-center gap-3">
          {/* Logo */}
          <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-br from-yellow-400 via-orange-400 to-red-500 flex items-center justify-center shadow-lg shadow-orange-500/30 flex-shrink-0">
            <span className="text-2xl">🎲</span>
          </div>
          <div className="flex flex-col">
            <h1 className="text-white font-black text-xl leading-tight tracking-tight">
              Ludo Of Lalit
            </h1>
            <div className="flex items-center gap-1.5">
              <span className="bg-yellow-400/20 text-yellow-400 text-[10px] font-black tracking-widest px-2 py-0.5 rounded-full border border-yellow-400/30">
                LOL
              </span>
              <span className="text-green-400 text-[10px] font-semibold">✓ 100% FAIR</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowRules(true)}
            className="px-3 py-1.5 bg-white/10 hover:bg-white/20 active:bg-white/30 text-white text-xs font-semibold rounded-lg transition-all border border-white/15 flex items-center gap-1.5"
          >
            <span>📜</span>
            <span className="hidden sm:inline">Rules</span>
          </button>
          <button
            onClick={resetGame}
            className="px-3 py-1.5 bg-white/10 hover:bg-white/20 active:bg-white/30 text-white text-xs font-semibold rounded-lg transition-all border border-white/15 flex items-center gap-1.5"
          >
            <span>🔄</span>
            <span className="hidden sm:inline">New Game</span>
          </button>
        </div>
      </header>

      {/* ─── Fair Play Banner ─── */}
      <div className="bg-gradient-to-r from-green-900/30 via-emerald-900/30 to-green-900/30 border-b border-green-500/20 px-4 py-1 flex items-center justify-center gap-3 flex-wrap">
        <span className="flex items-center gap-1 text-green-400 text-[11px] font-semibold">
          <span>🎲</span> Pure Random Dice
        </span>
        <span className="text-green-600 text-[11px]">|</span>
        <span className="flex items-center gap-1 text-green-400 text-[11px] font-semibold">
          <span>🚫</span> Zero Manipulation
        </span>
        <span className="text-green-600 text-[11px]">|</span>
        <span className="flex items-center gap-1 text-green-400 text-[11px] font-semibold">
          <span>⚖️</span> Every Roll is Equal
        </span>
      </div>

      {/* ─── Main Content ─── */}
      <div className="flex-1 flex flex-col xl:flex-row items-center xl:items-start justify-center gap-3 p-3 sm:p-4 overflow-auto">

        {/* ── Left Panel: Red & Blue ── */}
        <div className="flex xl:flex-col gap-3 xl:w-52 w-full xl:self-center">
          {(['red', 'blue'] as PlayerColor[]).map((color) => {
            const player = state.players.find((p) => p.color === color)!;
            const isActive = state.currentPlayerIndex === PLAYER_COLORS.indexOf(color);
            return (
              <div key={color} className="flex-1 xl:flex-none">
                <PlayerPanel
                  color={color}
                  name={player.name}
                  tokens={player.tokens}
                  isActive={isActive}
                  diceRolled={state.diceRolled}
                  movableTokens={state.movableTokens}
                  onSkip={handleSkipTurn}
                />
              </div>
            );
          })}
        </div>

        {/* ── Center: Board + Controls ── */}
        <div className="flex flex-col items-center gap-3 flex-shrink-0">

          {/* Turn indicator */}
          <div
            className={`
              flex items-center gap-2 px-4 py-2 rounded-2xl
              bg-gradient-to-r ${TURN_GRADIENT[currentPlayer.color]}
              shadow-lg text-white w-full max-w-[660px] justify-between
              transition-all duration-500
            `}
          >
            <div className="flex items-center gap-2">
              <span className="text-2xl">{PLAYER_EMOJIS[currentPlayer.color]}</span>
              <div>
                <div className="font-black text-sm leading-tight">{currentPlayer.name}</div>
                <div className="text-white/70 text-xs">
                  {state.diceRolled
                    ? state.movableTokens.length > 0
                      ? '↑ Select a glowing token'
                      : 'No moves available...'
                    : 'Roll the dice!'
                  }
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {state.rollCount > 0 && (
                <div className="flex items-center gap-0.5 bg-white/20 rounded-full px-2 py-0.5">
                  {Array.from({ length: state.rollCount }).map((_, i) => (
                    <span key={i} className="text-yellow-300 text-xs">⚡</span>
                  ))}
                  <span className="text-yellow-200 text-[10px] font-bold ml-0.5">
                    {state.rollCount === 1 ? '2nd 6?' : '3rd=❌'}
                  </span>
                </div>
              )}
              {state.extraTurn && (
                <span className="bg-yellow-400/30 text-yellow-200 text-xs font-bold px-2 py-0.5 rounded-full border border-yellow-400/40 animate-pulse">
                  BONUS TURN!
                </span>
              )}
            </div>
          </div>

          {/* Board */}
          <div
            className="relative"
            style={{
              // Responsive scale
              transform: 'scale(var(--board-scale, 1))',
              transformOrigin: 'top center',
            }}
          >
            <LudoBoard
              players={state.players}
              movableTokens={state.movableTokens}
              onTokenClick={handleTokenClick}
            />

            {/* Dice result flash overlay */}
            {flashDice && state.diceValue !== null && (
              <div
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
                style={{ zIndex: 50 }}
              >
                <div
                  className={`
                    bg-gradient-to-br ${TURN_GRADIENT[currentPlayer.color]}
                    rounded-3xl px-10 py-7 shadow-2xl border-4 border-white/20
                    flex flex-col items-center gap-1
                  `}
                  style={{
                    animation: 'diceReveal 1.2s ease-out forwards',
                  }}
                >
                  <div className="text-white/70 text-sm font-semibold tracking-widest uppercase">
                    {PLAYER_EMOJIS[currentPlayer.color]} Rolled
                  </div>
                  <div className="text-white text-8xl font-black leading-none">
                    {state.diceValue}
                  </div>
                  {state.diceValue === 6 && (
                    <div className="bg-yellow-400 text-yellow-900 text-sm font-black px-3 py-0.5 rounded-full">
                      🎉 Extra Turn!
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* ── Dice + Controls ── */}
          <div className="flex items-stretch gap-3 w-full max-w-[660px]">

            {/* Dice panel */}
            <div
              className={`
                flex items-center gap-4 px-5 py-3 rounded-2xl flex-1
                bg-black/40 backdrop-blur-sm border border-white/10
                transition-all duration-300
                ${canRoll ? 'border-white/20 shadow-lg' : ''}
              `}
            >
              <Dice
                value={state.diceValue}
                onClick={handleRollDice}
                disabled={!canRoll}
                color={DICE_COLORS[currentPlayer.color]}
              />
              <div className="flex flex-col gap-1 min-w-0">
                <div className="text-white/50 text-[11px] font-medium uppercase tracking-widest">
                  Last Roll
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`
                      text-4xl font-black leading-none
                      ${state.diceValue === 6
                        ? 'text-yellow-400'
                        : state.diceValue !== null
                        ? 'text-white'
                        : 'text-white/20'
                      }
                    `}
                  >
                    {state.diceValue ?? '–'}
                  </span>
                  {state.diceValue === 6 && (
                    <span className="text-yellow-400 text-sm font-bold">SIX!</span>
                  )}
                </div>
                <div className="text-white/40 text-xs">
                  {canRoll ? 'Click dice or press Space' : ''}
                  {state.diceRolled && state.movableTokens.length > 0 ? 'Choose a token ↑' : ''}
                  {canSkipManually ? 'No moves — skipping soon...' : ''}
                </div>
              </div>
            </div>

            {/* Message panel */}
            <div className="flex-1 flex items-center px-4 py-3 rounded-2xl bg-black/40 backdrop-blur-sm border border-white/10">
              <div className="text-white/80 text-sm leading-snug">
                {state.message}
              </div>
            </div>
          </div>

          {/* Keyboard hint */}
          <div className="text-white/25 text-xs text-center">
            Press <kbd className="bg-white/10 px-1.5 py-0.5 rounded text-white/40 font-mono">Space</kbd> to roll dice
          </div>
        </div>

        {/* ── Right Panel: Green & Yellow ── */}
        <div className="flex xl:flex-col gap-3 xl:w-52 w-full xl:self-center">
          {(['green', 'yellow'] as PlayerColor[]).map((color) => {
            const player = state.players.find((p) => p.color === color)!;
            const isActive = state.currentPlayerIndex === PLAYER_COLORS.indexOf(color);
            return (
              <div key={color} className="flex-1 xl:flex-none">
                <PlayerPanel
                  color={color}
                  name={player.name}
                  tokens={player.tokens}
                  isActive={isActive}
                  diceRolled={state.diceRolled}
                  movableTokens={state.movableTokens}
                  onSkip={handleSkipTurn}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* ─── Footer ─── */}
      <footer className="text-center py-2 text-white/20 text-[11px] border-t border-white/5 flex-shrink-0">
        Ludo Of Lalit (LOL) — Truly Fair Dice • No Hidden Algorithms • Built with ❤️ by Lalit
      </footer>

      {/* ─── Win Screen ─── */}
      {state.phase === 'finished' && state.winner && (
        <WinScreen
          winner={state.winner}
          winnerName={PLAYER_NAMES[state.winner]}
          onRestart={resetGame}
        />
      )}

      {/* ─── Rules Modal ─── */}
      {showRules && <RulesModal onClose={() => setShowRules(false)} />}

      {/* ─── Keyboard Handler ─── */}
      <KeyboardHandler onSpace={handleRollDice} canRoll={canRoll} />

      {/* ─── Global Styles ─── */}
      <style>{`
        @keyframes diceReveal {
          0%   { opacity: 0; transform: scale(0.5) rotate(-10deg); }
          25%  { opacity: 1; transform: scale(1.15) rotate(2deg); }
          60%  { transform: scale(1) rotate(0deg); }
          85%  { opacity: 1; }
          100% { opacity: 0; transform: scale(0.9); }
        }

        @media (max-width: 700px) {
          :root { --board-scale: 0.62; }
        }
        @media (min-width: 700px) and (max-width: 900px) {
          :root { --board-scale: 0.78; }
        }
        @media (min-width: 900px) {
          :root { --board-scale: 1; }
        }

        * { box-sizing: border-box; }

        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); border-radius: 3px; }
      `}</style>
    </div>
  );
}

// ─── Keyboard Handler ─────────────────────────────────────────────────────────
function KeyboardHandler({ onSpace, canRoll }: { onSpace: () => void; canRoll: boolean }) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.code === 'Space' && canRoll) {
        e.preventDefault();
        onSpace();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onSpace, canRoll]);
  return null;
}
