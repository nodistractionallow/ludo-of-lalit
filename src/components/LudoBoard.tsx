import { useMemo } from 'react';
import { PlayerColor, Token } from '../types/ludo';
import {
  LUDO_PATH,
  HOME_STRETCH,
  HOME_BASE_POSITIONS,
  SAFE_SQUARES_GLOBAL,
  PLAYER_ENTRY_GLOBAL,
  getTokenCell,
} from '../utils/ludoLogic';

interface LudoBoardProps {
  players: { color: PlayerColor; tokens: Token[] }[];
  movableTokens: string[];
  onTokenClick: (tokenId: string) => void;
}

const CELL = 44; // px per cell
const BOARD = 15;

// ─── Color maps ──────────────────────────────────────────────────────────────
const TOKEN_COLORS: Record<PlayerColor, { base: string; light: string; dark: string; ring: string }> = {
  red:    { base: '#ef4444', light: '#fca5a5', dark: '#991b1b', ring: '#fca5a5' },
  green:  { base: '#22c55e', light: '#86efac', dark: '#15803d', ring: '#86efac' },
  yellow: { base: '#eab308', light: '#fde047', dark: '#854d0e', ring: '#fde047' },
  blue:   { base: '#3b82f6', light: '#93c5fd', dark: '#1e3a8a', ring: '#93c5fd' },
};

const CORNER_COLORS: Record<PlayerColor, { bg: string; inner: string; circle: string }> = {
  red:    { bg: '#fca5a5', inner: '#fee2e2', circle: '#ef4444' },
  green:  { bg: '#86efac', inner: '#dcfce7', circle: '#22c55e' },
  yellow: { bg: '#fde047', inner: '#fef9c3', circle: '#eab308' },
  blue:   { bg: '#93c5fd', inner: '#dbeafe', circle: '#3b82f6' },
};

const HOME_STRETCH_COLORS: Record<PlayerColor, string> = {
  red:    '#fca5a5',
  green:  '#86efac',
  yellow: '#fde047',
  blue:   '#93c5fd',
};

const SAFE_STAR_COLOR = '#f59e0b';
const PATH_BG = '#f9fafb';
const BORDER_COLOR = '#d1d5db';
const BOARD_BORDER = '#374151';

// ─── Build lookup maps ────────────────────────────────────────────────────────
// Which cells are on the main path
const mainPathSet = new Map<string, number>(); // "r,c" -> global index
LUDO_PATH.forEach(([r, c], i) => mainPathSet.set(`${r},${c}`, i));

// Which cells are safe
const safeCellSet = new Set<string>();
SAFE_SQUARES_GLOBAL.forEach((idx) => {
  const [r, c] = LUDO_PATH[idx];
  safeCellSet.add(`${r},${c}`);
});

// Entry cell for each color
const entryColorMap = new Map<string, PlayerColor>();
(Object.keys(PLAYER_ENTRY_GLOBAL) as PlayerColor[]).forEach((color) => {
  const idx = PLAYER_ENTRY_GLOBAL[color];
  const [r, c] = LUDO_PATH[idx];
  entryColorMap.set(`${r},${c}`, color);
});

// Home stretch lookup: "r,c" -> { color, index }
const homeStretchMap = new Map<string, { color: PlayerColor; idx: number }>();
(Object.keys(HOME_STRETCH) as PlayerColor[]).forEach((color) => {
  HOME_STRETCH[color].forEach(([r, c], idx) => {
    homeStretchMap.set(`${r},${c}`, { color: color as PlayerColor, idx });
  });
});

// Home base lookup: "r,c" -> { color, tokenIndex }
const homeBaseMap = new Map<string, { color: PlayerColor; slotIndex: number }>();
(Object.keys(HOME_BASE_POSITIONS) as PlayerColor[]).forEach((color) => {
  HOME_BASE_POSITIONS[color as PlayerColor].forEach(([r, c], slotIdx) => {
    homeBaseMap.set(`${r},${c}`, { color: color as PlayerColor, slotIndex: slotIdx });
  });
});

// ─── Cell type determination ──────────────────────────────────────────────────
type CellType =
  | { kind: 'corner'; color: PlayerColor }
  | { kind: 'homeBase'; color: PlayerColor; slotIndex: number }
  | { kind: 'center' }
  | { kind: 'homeStretch'; color: PlayerColor; idx: number }
  | { kind: 'mainPath'; globalIdx: number; safe: boolean; entryColor: PlayerColor | null }
  | { kind: 'empty' };

function getCellType(r: number, c: number): CellType {
  const key = `${r},${c}`;

  // Home base slots (circles in corners)
  const hb = homeBaseMap.get(key);
  if (hb) return { kind: 'homeBase', color: hb.color, slotIndex: hb.slotIndex };

  // Corner regions (6×6, excluding the inner 4×4 which are home bases)
  if (r < 6 && c < 6) return { kind: 'corner', color: 'red' };
  if (r < 6 && c > 8) return { kind: 'corner', color: 'green' };
  if (r > 8 && c > 8) return { kind: 'corner', color: 'yellow' };
  if (r > 8 && c < 6) return { kind: 'corner', color: 'blue' };

  // Center 3×3
  if (r >= 6 && r <= 8 && c >= 6 && c <= 8) return { kind: 'center' };

  // Home stretch
  const hs = homeStretchMap.get(key);
  if (hs) return { kind: 'homeStretch', color: hs.color, idx: hs.idx };

  // Main path
  const gIdx = mainPathSet.get(key);
  if (gIdx !== undefined) {
    const safe = safeCellSet.has(key);
    const entryColor = entryColorMap.get(key) || null;
    return { kind: 'mainPath', globalIdx: gIdx, safe, entryColor };
  }

  return { kind: 'empty' };
}

// ─── SVG Token ───────────────────────────────────────────────────────────────
function TokenSVG({
  token,
  isMovable,
  x,
  y,
  size,
  onClick,
}: {
  token: Token;
  isMovable: boolean;
  x: number;
  y: number;
  size: number;
  onClick: () => void;
}) {
  const colors = TOKEN_COLORS[token.color];
  const r = size / 2;

  return (
    <g
      transform={`translate(${x}, ${y})`}
      onClick={onClick}
      style={{ cursor: isMovable ? 'pointer' : 'default' }}
    >
      {/* Glow ring when movable */}
      {isMovable && (
        <circle
          cx={r} cy={r} r={r + 3}
          fill="none"
          stroke={colors.ring}
          strokeWidth={3}
          opacity={0.9}
        >
          <animate attributeName="opacity" values="0.9;0.2;0.9" dur="1s" repeatCount="indefinite" />
          <animate attributeName="r" values={`${r + 2};${r + 5};${r + 2}`} dur="1s" repeatCount="indefinite" />
        </circle>
      )}
      {/* Shadow */}
      <ellipse cx={r + 1} cy={r + 2} rx={r - 2} ry={3} fill="rgba(0,0,0,0.2)" />
      {/* Body */}
      <circle cx={r} cy={r} r={r - 1} fill={colors.base} stroke={colors.dark} strokeWidth={1.5} />
      {/* Shine */}
      <circle cx={r - 2} cy={r - 2} r={r * 0.4} fill="rgba(255,255,255,0.35)" />
      {/* Number */}
      <text
        x={r} y={r + 1}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={size * 0.38}
        fontWeight="bold"
        fill="white"
        style={{ userSelect: 'none', pointerEvents: 'none', textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}
      >
        {token.index + 1}
      </text>
    </g>
  );
}

// ─── Main Board Component ─────────────────────────────────────────────────────
export default function LudoBoard({ players, movableTokens, onTokenClick }: LudoBoardProps) {
  const allTokens = useMemo(() => players.flatMap((p) => p.tokens), [players]);

  // Map: "r,c" -> Token[] (for active tokens on path/home stretch)
  const boardTokenMap = useMemo(() => {
    const map = new Map<string, Token[]>();
    for (const token of allTokens) {
      if (token.state === 'home') continue;
      if (token.state === 'finished') continue;
      const cell = getTokenCell(token);
      if (!cell) continue;
      const key = `${cell[0]},${cell[1]}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(token);
    }
    return map;
  }, [allTokens]);

  // Map: "r,c" -> Token (for home base tokens)
  const homeTokenMap = useMemo(() => {
    const map = new Map<string, Token>();
    for (const player of players) {
      const homeTokens = player.tokens.filter((t) => t.state === 'home');
      const positions = HOME_BASE_POSITIONS[player.color];
      homeTokens.forEach((token, i) => {
        if (i < positions.length) {
          const [r, c] = positions[i];
          map.set(`${r},${c}`, token);
        }
      });
    }
    return map;
  }, [players]);

  // Render a single cell
  function renderCell(r: number, c: number) {
    const cellType = getCellType(r, c);
    const cx = c * CELL;
    const cy = r * CELL;
    const key = `${r},${c}`;
    const boardTokens = boardTokenMap.get(key) || [];
    const homeToken = homeTokenMap.get(key);

    switch (cellType.kind) {
      case 'corner': {
        const cc = CORNER_COLORS[cellType.color];
        return (
          <rect
            key={key}
            x={cx} y={cy} width={CELL} height={CELL}
            fill={cc.bg}
            stroke={BORDER_COLOR}
            strokeWidth={0.5}
          />
        );
      }

      case 'homeBase': {
        const cc = CORNER_COLORS[cellType.color];
        return (
          <g key={key}>
            <rect x={cx} y={cy} width={CELL} height={CELL} fill={cc.bg} stroke={BORDER_COLOR} strokeWidth={0.5} />
            {/* Slot circle */}
            {!homeToken && (
              <circle
                cx={cx + CELL / 2}
                cy={cy + CELL / 2}
                r={CELL * 0.38}
                fill={cc.inner}
                stroke={cc.circle}
                strokeWidth={2}
              />
            )}
            {/* Home token */}
            {homeToken && (
              <TokenSVG
                token={homeToken}
                isMovable={movableTokens.includes(homeToken.id)}
                x={cx + CELL * 0.1}
                y={cy + CELL * 0.1}
                size={CELL * 0.8}
                onClick={() => onTokenClick(homeToken.id)}
              />
            )}
          </g>
        );
      }

      case 'center': {
        // The 3×3 center area — draw as colored triangles
        if (r === 7 && c === 7) {
          const cx7 = c * CELL;
          const cy7 = r * CELL;
          const mid = CELL / 2;
          const full = CELL;

          // Render 4 triangles pointing to center + center star
          return (
            <g key={key}>
              <rect x={cx7} y={cy7} width={CELL} height={CELL} fill="white" stroke={BORDER_COLOR} strokeWidth={0.5} />
              {/* Red triangle (left) */}
              <polygon
                points={`${cx7},${cy7} ${cx7},${cy7 + full} ${cx7 + mid},${cy7 + mid}`}
                fill={TOKEN_COLORS.red.light}
              />
              {/* Green triangle (top) */}
              <polygon
                points={`${cx7},${cy7} ${cx7 + full},${cy7} ${cx7 + mid},${cy7 + mid}`}
                fill={TOKEN_COLORS.green.light}
              />
              {/* Yellow triangle (right) */}
              <polygon
                points={`${cx7 + full},${cy7} ${cx7 + full},${cy7 + full} ${cx7 + mid},${cy7 + mid}`}
                fill={TOKEN_COLORS.yellow.light}
              />
              {/* Blue triangle (bottom) */}
              <polygon
                points={`${cx7},${cy7 + full} ${cx7 + full},${cy7 + full} ${cx7 + mid},${cy7 + mid}`}
                fill={TOKEN_COLORS.blue.light}
              />
              {/* Center star */}
              <text
                x={cx7 + mid} y={cy7 + mid}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={CELL * 0.7}
                style={{ userSelect: 'none' }}
              >
                ★
              </text>
            </g>
          );
        }

        // Other center cells (6,6), (6,7), (6,8), (7,6), (7,8), (8,6), (8,7), (8,8)
        // Determine which quadrant they belong to for coloring
        let triColor = 'white';
        if (r === 6 && c === 6) triColor = TOKEN_COLORS.red.light;
        else if (r === 6 && c === 7) triColor = TOKEN_COLORS.green.light;
        else if (r === 6 && c === 8) triColor = TOKEN_COLORS.green.light;
        else if (r === 7 && c === 6) triColor = TOKEN_COLORS.red.light;
        else if (r === 7 && c === 8) triColor = TOKEN_COLORS.yellow.light;
        else if (r === 8 && c === 6) triColor = TOKEN_COLORS.blue.light;
        else if (r === 8 && c === 7) triColor = TOKEN_COLORS.blue.light;
        else if (r === 8 && c === 8) triColor = TOKEN_COLORS.yellow.light;

        return (
          <rect
            key={key}
            x={cx} y={cy} width={CELL} height={CELL}
            fill={triColor}
            stroke={BORDER_COLOR}
            strokeWidth={0.5}
          />
        );
      }

      case 'homeStretch': {
        const hsColor = HOME_STRETCH_COLORS[cellType.color];
        const isLast = cellType.idx === 5;
        return (
          <g key={key}>
            <rect x={cx} y={cy} width={CELL} height={CELL} fill={hsColor} stroke={BORDER_COLOR} strokeWidth={0.5} />
            {isLast && boardTokens.length === 0 && (
              <text
                x={cx + CELL / 2} y={cy + CELL / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={CELL * 0.5}
                opacity={0.5}
                style={{ userSelect: 'none' }}
              >
                🏠
              </text>
            )}
            {/* Tokens */}
            {boardTokens.map((token, i, arr) => {
              const spread = arr.length > 1 ? CELL * 0.22 : 0;
              const offsetX = arr.length > 1 ? (i - (arr.length - 1) / 2) * spread : 0;
              const tokenSize = arr.length > 1 ? CELL * 0.55 : CELL * 0.75;
              return (
                <TokenSVG
                  key={token.id}
                  token={token}
                  isMovable={movableTokens.includes(token.id)}
                  x={cx + CELL / 2 - tokenSize / 2 + offsetX}
                  y={cy + CELL / 2 - tokenSize / 2}
                  size={tokenSize}
                  onClick={() => onTokenClick(token.id)}
                />
              );
            })}
          </g>
        );
      }

      case 'mainPath': {
        const { safe, entryColor, globalIdx } = cellType;

        // Determine cell background color
        let bgColor = PATH_BG;
        if (entryColor) {
          bgColor = TOKEN_COLORS[entryColor].light;
        }

        // Determine arrow direction for visual path guidance
        // We'll show subtle direction arrows on some cells
        const isEvenIdx = globalIdx % 2 === 0;

        return (
          <g key={key}>
            <rect x={cx} y={cy} width={CELL} height={CELL} fill={bgColor} stroke={BORDER_COLOR} strokeWidth={0.5} />

            {/* Safe star */}
            {safe && boardTokens.length === 0 && (
              <text
                x={cx + CELL / 2}
                y={cy + CELL / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={CELL * 0.58}
                fill={entryColor ? 'white' : SAFE_STAR_COLOR}
                opacity={entryColor ? 0.8 : 1}
                style={{ userSelect: 'none' }}
              >
                ★
              </text>
            )}

            {/* Subtle index number (very faint) for orientation */}
            {!safe && !entryColor && boardTokens.length === 0 && (
              <text
                x={cx + CELL / 2}
                y={cy + CELL / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={CELL * 0.22}
                fill="#cbd5e1"
                opacity={isEvenIdx ? 0.6 : 0.4}
                style={{ userSelect: 'none' }}
              >
                {globalIdx}
              </text>
            )}

            {/* Tokens on this cell */}
            {boardTokens.map((token, i, arr) => {
              const cols = arr.length <= 2 ? arr.length : 2;
              const rows = Math.ceil(arr.length / 2);
              const tokenSize = arr.length === 1 ? CELL * 0.75 : CELL * 0.46;
              const colIdx = i % cols;
              const rowIdx = Math.floor(i / cols);
              const totalW = cols * tokenSize + (cols - 1) * 2;
              const totalH = rows * tokenSize + (rows - 1) * 2;
              const startX = cx + (CELL - totalW) / 2;
              const startY = cy + (CELL - totalH) / 2;
              const tx = startX + colIdx * (tokenSize + 2);
              const ty = startY + rowIdx * (tokenSize + 2);

              return (
                <TokenSVG
                  key={token.id}
                  token={token}
                  isMovable={movableTokens.includes(token.id)}
                  x={tx}
                  y={ty}
                  size={tokenSize}
                  onClick={() => onTokenClick(token.id)}
                />
              );
            })}
          </g>
        );
      }

      default:
        return (
          <rect
            key={key}
            x={cx} y={cy} width={CELL} height={CELL}
            fill="#e5e7eb"
            stroke={BORDER_COLOR}
            strokeWidth={0.5}
          />
        );
    }
  }

  // ─── Render the full board as SVG ─────────────────────────────────────────
  const totalSize = BOARD * CELL;

  const cells = [];
  for (let r = 0; r < BOARD; r++) {
    for (let c = 0; c < BOARD; c++) {
      cells.push(renderCell(r, c));
    }
  }

  // Render large corner "home area" rectangles (the inner 4×4 rounded rectangle)
  const cornerHomeAreas = (
    <>
      {/* Red home area inner */}
      <rect x={CELL * 1} y={CELL * 1} width={CELL * 4} height={CELL * 4} rx={8} fill={CORNER_COLORS.red.inner} stroke={CORNER_COLORS.red.circle} strokeWidth={3} />
      {/* Green home area inner */}
      <rect x={CELL * 10} y={CELL * 1} width={CELL * 4} height={CELL * 4} rx={8} fill={CORNER_COLORS.green.inner} stroke={CORNER_COLORS.green.circle} strokeWidth={3} />
      {/* Yellow home area inner */}
      <rect x={CELL * 10} y={CELL * 10} width={CELL * 4} height={CELL * 4} rx={8} fill={CORNER_COLORS.yellow.inner} stroke={CORNER_COLORS.yellow.circle} strokeWidth={3} />
      {/* Blue home area inner */}
      <rect x={CELL * 1} y={CELL * 10} width={CELL * 4} height={CELL * 4} rx={8} fill={CORNER_COLORS.blue.inner} stroke={CORNER_COLORS.blue.circle} strokeWidth={3} />

      {/* Corner labels */}
      <text x={CELL * 3} y={CELL * 2.2} textAnchor="middle" fontSize={12} fontWeight="bold" fill={TOKEN_COLORS.red.dark} style={{ userSelect: 'none' }}>RED</text>
      <text x={CELL * 12} y={CELL * 2.2} textAnchor="middle" fontSize={12} fontWeight="bold" fill={TOKEN_COLORS.green.dark} style={{ userSelect: 'none' }}>GREEN</text>
      <text x={CELL * 12} y={CELL * 11.2} textAnchor="middle" fontSize={12} fontWeight="bold" fill={TOKEN_COLORS.yellow.dark} style={{ userSelect: 'none' }}>YELLOW</text>
      <text x={CELL * 3} y={CELL * 11.2} textAnchor="middle" fontSize={12} fontWeight="bold" fill={TOKEN_COLORS.blue.dark} style={{ userSelect: 'none' }}>BLUE</text>
    </>
  );

  return (
    <div
      className="shadow-2xl rounded-lg overflow-hidden"
      style={{ border: `4px solid ${BOARD_BORDER}`, borderRadius: 12 }}
    >
      <svg
        width={totalSize}
        height={totalSize}
        viewBox={`0 0 ${totalSize} ${totalSize}`}
        style={{ display: 'block' }}
      >
        {/* Background */}
        <rect width={totalSize} height={totalSize} fill="#f8fafc" />

        {/* Cells */}
        {cells}

        {/* Corner home areas overlay (drawn on top of cells) */}
        {cornerHomeAreas}

        {/* Re-render home base slots and tokens on top of the overlay */}
        {(Object.keys(HOME_BASE_POSITIONS) as PlayerColor[]).map((color) =>
          HOME_BASE_POSITIONS[color].map(([r, c], slotIdx) => {
            const cx = c * CELL;
            const cy = r * CELL;
            const homeToken = homeTokenMap.get(`${r},${c}`);
            const cc = CORNER_COLORS[color];
            return (
              <g key={`hb-${color}-${slotIdx}`}>
                {!homeToken && (
                  <circle
                    cx={cx + CELL / 2}
                    cy={cy + CELL / 2}
                    r={CELL * 0.38}
                    fill={cc.bg}
                    stroke={cc.circle}
                    strokeWidth={2}
                  />
                )}
                {homeToken && (
                  <TokenSVG
                    token={homeToken}
                    isMovable={movableTokens.includes(homeToken.id)}
                    x={cx + CELL * 0.1}
                    y={cy + CELL * 0.1}
                    size={CELL * 0.8}
                    onClick={() => onTokenClick(homeToken.id)}
                  />
                )}
              </g>
            );
          })
        )}

        {/* Outer border */}
        <rect
          x={1} y={1}
          width={totalSize - 2}
          height={totalSize - 2}
          fill="none"
          stroke={BOARD_BORDER}
          strokeWidth={2}
          rx={8}
        />
      </svg>
    </div>
  );
}
