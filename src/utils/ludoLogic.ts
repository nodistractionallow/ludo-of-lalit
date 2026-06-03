import { PlayerColor, Token } from '../types/ludo';

// ═══════════════════════════════════════════════════════════════════
// LUDO OF LALIT - Board Logic (100% Fair, Pure Random)
// ═══════════════════════════════════════════════════════════════════
//
// Board: 15×15 grid (0-indexed rows and cols)
// Corners (6×6): Red=top-left, Green=top-right, Yellow=bottom-right, Blue=bottom-left
// Center (3×3): rows 6-8, cols 6-8
// Paths: 3-cell-wide corridors connecting corners through center
//
// Each player's journey:
//   - Start: home base (state='home', pathIndex=-1)
//   - Roll 6 → enter at pathIndex=0 (their entry cell)
//   - Move clockwise around 52-cell main path (pathIndex 0-51)
//   - After 51 → enter home stretch (pathIndex 52-57)
//   - pathIndex 57 → FINISHED (center)
//
// ═══════════════════════════════════════════════════════════════════

// ─── Main Path: 52 cells, clockwise ─────────────────────────────────────────
// Standard Ludo 15×15 board path, starting at Red's entry point.
// Red enters at [6,1] and the path goes: right → up → right → down → right → down → left → down → left → up → left → up
//
// The path corridor middle row/col:
//   Row 6: cols 0..8 (left section going right)
//   Col 8: rows 0..6 (top section going down — but we go UP from row 5→0 at col 6)
//   Actual standard path:

export const LUDO_PATH: [number, number][] = [
  // RED entry → going RIGHT along row 6 (cols 1-5), then UP col 6 (rows 5-1)
  [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],   // 0-4: Red zone, going right
  [5, 6], [4, 6], [3, 6], [2, 6], [1, 6],   // 5-9: Going up col 6
  [0, 6],                                     // 10: Top-left corner of center corridor
  // Going RIGHT along row 0 col 6→8
  [0, 7],                                     // 11: top middle
  [0, 8],                                     // 12: GREEN entry corridor top
  // Going DOWN col 8 (rows 1-5) — GREEN home stretch side
  [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],   // 13-17: Going down col 8
  // Going RIGHT along row 6 (cols 9-13)
  [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], // 18-22: Green zone going right
  [6, 14],                                    // 23: Right edge
  // Going DOWN row 7 col 14
  [7, 14],                                    // 24: right middle
  // Going DOWN col 14 rows 8
  [8, 14],                                    // 25: Yellow entry corridor right
  // Going LEFT along row 8 (cols 13-9)
  [8, 13], [8, 12], [8, 11], [8, 10], [8, 9], // 26-30: Going left
  // Going DOWN col 8 rows 9-13
  [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], // 31-35: Yellow zone going down
  [14, 8],                                    // 36: Bottom edge
  // Going LEFT along row 14 col 8→6
  [14, 7],                                    // 37: bottom middle
  [14, 6],                                    // 38: Blue entry corridor bottom
  // Going UP col 6 rows 13-9
  [13, 6], [12, 6], [11, 6], [10, 6], [9, 6], // 39-43: Going up col 6
  // Going LEFT along row 8 (cols 5-1)
  [8, 5], [8, 4], [8, 3], [8, 2], [8, 1],   // 44-48: Blue zone going left
  [8, 0],                                     // 49: Left edge
  // Going UP col 0 row 8→6
  [7, 0],                                     // 50: left middle
  [6, 0],                                     // 51: Back to start area
];

// ─── Player Entry Global Index ───────────────────────────────────────────────
// The global path index at which each player ENTERS the board (pathIndex 0)
export const PLAYER_ENTRY_GLOBAL: Record<PlayerColor, number> = {
  red:    0,   // [6,1]
  green:  13,  // [1,8]
  yellow: 26,  // [8,13]
  blue:   39,  // [13,6]
};

// ─── Home Stretches ───────────────────────────────────────────────────────────
// Each player's 6-cell home stretch (pathIndex 52-57), going toward the center [7,7]
export const HOME_STRETCH: Record<PlayerColor, [number, number][]> = {
  red:    [[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]],      // going RIGHT toward center
  green:  [[1,7],[2,7],[3,7],[4,7],[5,7],[6,7]],      // going DOWN toward center
  yellow: [[7,13],[7,12],[7,11],[7,10],[7,9],[7,8]],  // going LEFT toward center
  blue:   [[13,7],[12,7],[11,7],[10,7],[9,7],[8,7]],  // going UP toward center
};

// ─── Safe Squares ─────────────────────────────────────────────────────────────
// Global path indices that are safe zones (marked with stars)
// Includes each player's entry square + extra safe squares 8 cells from each entry
export const SAFE_SQUARES_GLOBAL = new Set<number>([
  0,   // Red entry
  8,   // Safe (midway between red and green)
  13,  // Green entry
  21,  // Safe
  26,  // Yellow entry
  34,  // Safe
  39,  // Blue entry
  47,  // Safe
]);

// ─── Home Base Token Positions ────────────────────────────────────────────────
// Each player's 4 token "slots" inside their corner home area (the circles)
export const HOME_BASE_POSITIONS: Record<PlayerColor, [number, number][]> = {
  red:    [[1,1],[1,4],[4,1],[4,4]],
  green:  [[1,10],[1,13],[4,10],[4,13]],
  yellow: [[10,10],[10,13],[13,10],[13,13]],
  blue:   [[10,1],[10,4],[13,1],[13,4]],
};

// ─── Get board cell for a token ───────────────────────────────────────────────
export function getTokenCell(token: Token): [number, number] | null {
  if (token.pathIndex < 0) return null; // at home base

  if (token.pathIndex <= 51) {
    const entry = PLAYER_ENTRY_GLOBAL[token.color];
    const globalIdx = (entry + token.pathIndex) % 52;
    return LUDO_PATH[globalIdx];
  }

  // Home stretch: pathIndex 52 → homeStretch[0], ..., 57 → homeStretch[5]
  const hsIdx = token.pathIndex - 52;
  if (hsIdx >= 0 && hsIdx < HOME_STRETCH[token.color].length) {
    return HOME_STRETCH[token.color][hsIdx];
  }

  return null; // finished (should be state='finished')
}

// ─── Check if a path index is safe ───────────────────────────────────────────
export function isPathIndexSafe(color: PlayerColor, pathIndex: number): boolean {
  if (pathIndex < 0) return true;  // at base
  if (pathIndex >= 52) return true; // home stretch always safe
  const entry = PLAYER_ENTRY_GLOBAL[color];
  const globalIdx = (entry + pathIndex) % 52;
  return SAFE_SQUARES_GLOBAL.has(globalIdx);
}

// ─── Fair Dice Roll ───────────────────────────────────────────────────────────
// PURE Math.random() — zero manipulation, zero intent engineering
// Every face has exactly 1/6 probability. Always.
export function rollDice(): number {
  return Math.floor(Math.random() * 6) + 1;
}

// ─── Get movable tokens ───────────────────────────────────────────────────────
export function getMovableTokens(
  playerColor: PlayerColor,
  tokens: Token[],
  dice: number
): Token[] {
  const playerTokens = tokens.filter(
    (t) => t.color === playerColor && t.state !== 'finished'
  );

  return playerTokens.filter((token) => {
    if (token.state === 'home') {
      return dice === 6; // Need a 6 to exit home
    }

    if (token.state === 'active') {
      const newPathIndex = token.pathIndex + dice;

      // Cannot overshoot beyond finished position (57)
      if (newPathIndex > 57) return false;

      // Check blocking: if destination square has 2+ tokens of same opponent color, blocked
      const destCell = getTokenCellByPathIndex(playerColor, newPathIndex);
      if (!destCell) return true; // shouldn't happen

      // Count opponent tokens at destination
      const opponentTokensAtDest = tokens.filter((t) => {
        if (t.color === playerColor) return false;
        if (t.state !== 'active') return false;
        const c = getTokenCell(t);
        return c && c[0] === destCell[0] && c[1] === destCell[1];
      });

      // Group by color
      const byColor: Record<string, number> = {};
      opponentTokensAtDest.forEach((t) => {
        byColor[t.color] = (byColor[t.color] || 0) + 1;
      });

      // If all opponents at dest form a block (2+ same color), this move is still valid
      // We just can't capture them — we can still move IF there's space for our token
      // In standard Ludo, you CAN'T move to a square fully blocked by opponents (2+ of same color)
      const isBlockedByOpponents = Object.values(byColor).some((count) => count >= 2);
      if (isBlockedByOpponents) return false;

      return true;
    }

    return false;
  });
}

// Helper: get cell coordinates for a player at a given pathIndex
function getTokenCellByPathIndex(color: PlayerColor, pathIndex: number): [number, number] | null {
  if (pathIndex < 0) return null;
  if (pathIndex <= 51) {
    const entry = PLAYER_ENTRY_GLOBAL[color];
    const globalIdx = (entry + pathIndex) % 52;
    return LUDO_PATH[globalIdx];
  }
  const hsIdx = pathIndex - 52;
  if (hsIdx >= 0 && hsIdx < HOME_STRETCH[color].length) {
    return HOME_STRETCH[color][hsIdx];
  }
  return null;
}

// ─── Apply a move ─────────────────────────────────────────────────────────────
export function applyMove(
  token: Token,
  dice: number,
  allTokens: Token[]
): { updatedToken: Token; captured: Token[] } {
  let newToken = { ...token };
  const captured: Token[] = [];

  if (token.state === 'home') {
    // Exit home: enter at pathIndex 0
    newToken = { ...token, state: 'active', pathIndex: 0 };
  } else {
    const newPathIndex = token.pathIndex + dice;

    if (newPathIndex >= 57) {
      // Reached home center
      newToken = { ...token, pathIndex: 57, state: 'finished' };
      return { updatedToken: newToken, captured };
    }

    newToken = { ...token, pathIndex: newPathIndex };
  }

  // Check for captures (only on main path, not home stretch)
  if (newToken.pathIndex <= 51 && newToken.state === 'active') {
    const cell = getTokenCell(newToken);
    if (cell && !isPathIndexSafe(newToken.color, newToken.pathIndex)) {
      // Find opponent tokens at same cell
      const opponents = allTokens.filter((t) => {
        if (t.color === newToken.color) return false;
        if (t.state !== 'active') return false;
        const c = getTokenCell(t);
        return c && c[0] === cell[0] && c[1] === cell[1];
      });

      // Group opponents by color
      const byColor: Record<string, Token[]> = {};
      opponents.forEach((t) => {
        if (!byColor[t.color]) byColor[t.color] = [];
        byColor[t.color].push(t);
      });

      // Only capture if it's a single token (no block)
      for (const col in byColor) {
        const group = byColor[col];
        if (group.length === 1) {
          captured.push(group[0]);
        }
        // 2+ = block, can't capture (and shouldn't reach here due to getMovableTokens)
      }
    }
  }

  return { updatedToken: newToken, captured };
}

// ─── Win condition ────────────────────────────────────────────────────────────
export function hasPlayerWon(playerColor: PlayerColor, tokens: Token[]): boolean {
  return tokens
    .filter((t) => t.color === playerColor)
    .every((t) => t.state === 'finished');
}
