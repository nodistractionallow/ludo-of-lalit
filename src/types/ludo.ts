export type PlayerColor = 'red' | 'green' | 'yellow' | 'blue';

export type TokenState = 'home' | 'active' | 'finished';

export interface Token {
  id: string; // e.g. "red-0", "blue-2"
  color: PlayerColor;
  index: number; // 0-3
  state: TokenState;
  position: number; // -1 = at home base, 0-56 = on board path, 57-62 = home stretch (color specific), 63 = finished
  pathIndex: number; // index along the player's full path (0..56 main + home stretch)
}

export interface Player {
  color: PlayerColor;
  tokens: Token[];
  isHuman: boolean;
  name: string;
}

export type GamePhase = 'setup' | 'playing' | 'finished';

export interface GameState {
  players: Player[];
  currentPlayerIndex: number;
  diceValue: number | null;
  diceRolled: boolean;
  phase: GamePhase;
  winner: PlayerColor | null;
  message: string;
  movableTokens: string[]; // token ids that can move
  lastCapture: string | null;
  rollCount: number; // consecutive sixes
  extraTurn: boolean;
  animating: boolean;
}
