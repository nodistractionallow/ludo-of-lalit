import { useState, useCallback } from 'react';
import {
  GameState,
  Player,
  PlayerColor,
  Token,
} from '../types/ludo';
import {
  rollDice,
  getMovableTokens,
  applyMove,
  hasPlayerWon,
} from '../utils/ludoLogic';

const COLORS: PlayerColor[] = ['red', 'green', 'yellow', 'blue'];
const PLAYER_NAMES: Record<PlayerColor, string> = {
  red: 'Red Player',
  green: 'Green Player',
  yellow: 'Yellow Player',
  blue: 'Blue Player',
};

function createInitialTokens(color: PlayerColor): Token[] {
  return [0, 1, 2, 3].map((i) => ({
    id: `${color}-${i}`,
    color,
    index: i,
    state: 'home' as const,
    position: -1,
    pathIndex: -1,
  }));
}

function createInitialPlayers(): Player[] {
  return COLORS.map((color) => ({
    color,
    tokens: createInitialTokens(color),
    isHuman: true,
    name: PLAYER_NAMES[color],
  }));
}

function createInitialState(): GameState {
  return {
    players: createInitialPlayers(),
    currentPlayerIndex: 0,
    diceValue: null,
    diceRolled: false,
    phase: 'playing',
    winner: null,
    message: "Red Player's turn! Roll the dice.",
    movableTokens: [],
    lastCapture: null,
    rollCount: 0,
    extraTurn: false,
    animating: false,
  };
}

export function useGameStore() {
  const [state, setState] = useState<GameState>(createInitialState);

  const allTokens = (players: Player[]) =>
    players.flatMap((p) => p.tokens);

  const handleRollDice = useCallback(() => {
    setState((prev) => {
      if (prev.diceRolled || prev.phase !== 'playing' || prev.animating) return prev;

      const value = rollDice();
      const currentPlayer = prev.players[prev.currentPlayerIndex];
      const tokens = allTokens(prev.players);

      // Count consecutive sixes
      const newRollCount = value === 6 ? prev.rollCount + 1 : 0;

      // Three consecutive sixes: forfeit turn — advance immediately, reset dice
      if (newRollCount >= 3) {
        const nextPlayerIndex = getNextPlayerIndex(prev.currentPlayerIndex, prev.players);
        const nextPlayer = prev.players[nextPlayerIndex];
        return {
          ...prev,
          diceValue: value,
          diceRolled: false,    // Reset so auto-skip doesn't trigger
          rollCount: 0,
          movableTokens: [],
          message: `⚡ ${currentPlayer.name} rolled three 6s! Turn forfeited! ${nextPlayer.name}'s turn.`,
          currentPlayerIndex: nextPlayerIndex,
          extraTurn: false,
        };
      }

      const movable = getMovableTokens(currentPlayer.color, tokens, value);

      let message = `${currentPlayer.name} rolled a ${value}!`;
      if (movable.length === 0) {
        if (value === 6) {
          message += ' No tokens can move.';
        } else {
          message += ' No valid moves.';
        }
      } else {
        message += ' Select a token to move.';
      }

      return {
        ...prev,
        diceValue: value,
        diceRolled: true,
        rollCount: newRollCount,
        movableTokens: movable.map((t) => t.id),
        message,
        lastCapture: null,
      };
    });
  }, []);

  const handleTokenClick = useCallback((tokenId: string) => {
    setState((prev) => {
      if (!prev.diceRolled || prev.phase !== 'playing' || prev.animating) return prev;
      if (!prev.movableTokens.includes(tokenId)) return prev;
      if (prev.diceValue === null) return prev;

      const currentPlayer = prev.players[prev.currentPlayerIndex];
      const tokens = allTokens(prev.players);
      const token = tokens.find((t) => t.id === tokenId);
      if (!token) return prev;

      const { updatedToken, captured } = applyMove(token, prev.diceValue, tokens);

      // Build new players array
      let newPlayers = prev.players.map((player) => ({
        ...player,
        tokens: player.tokens.map((t) => {
          if (t.id === updatedToken.id) return updatedToken;
          // Reset captured tokens to home
          if (captured.find((c) => c.id === t.id)) {
            return { ...t, state: 'home' as const, pathIndex: -1, position: -1 };
          }
          return t;
        }),
      }));

      // Check win condition
      if (hasPlayerWon(currentPlayer.color, newPlayers.flatMap((p) => p.tokens))) {
        return {
          ...prev,
          players: newPlayers,
          phase: 'finished',
          winner: currentPlayer.color,
          message: `🎉 ${currentPlayer.name} WINS! Congratulations!`,
          diceRolled: false,
          movableTokens: [],
          animating: false,
        };
      }

      // Determine if player gets extra turn
      const gotExtraTurn =
        prev.diceValue === 6 || captured.length > 0 || updatedToken.state === 'finished';

      let nextPlayerIndex = prev.currentPlayerIndex;
      let nextMessage = '';
      let newRollCount = prev.rollCount;

      if (gotExtraTurn) {
        if (captured.length > 0 && updatedToken.state !== 'finished') {
          nextMessage = `🎯 Captured! ${currentPlayer.name} gets a bonus turn!`;
          newRollCount = 0; // Capture bonus doesn't count toward six-streak
        } else if (updatedToken.state === 'finished') {
          nextMessage = `🏠 Token home! ${currentPlayer.name} gets an extra turn!`;
          newRollCount = 0;
        } else if (prev.diceValue === 6) {
          nextMessage = `🎲 Rolled a 6! ${currentPlayer.name} rolls again!`;
          newRollCount = prev.rollCount; // Keep tracking consecutive 6s
        } else {
          nextMessage = `${currentPlayer.name} gets an extra turn!`;
          newRollCount = 0;
        }
      } else {
        nextPlayerIndex = getNextPlayerIndex(prev.currentPlayerIndex, prev.players);
        const nextPlayer = newPlayers[nextPlayerIndex];
        nextMessage = `${nextPlayer.name}'s turn! Roll the dice.`;
        newRollCount = 0;
      }

      return {
        ...prev,
        players: newPlayers,
        currentPlayerIndex: nextPlayerIndex,
        diceValue: null,
        diceRolled: false,
        movableTokens: [],
        message: nextMessage,
        lastCapture: captured.length > 0 ? captured[0].color : null,
        rollCount: newRollCount,
        extraTurn: gotExtraTurn,
        animating: false,
      };
    });
  }, []);

  const handleSkipTurn = useCallback(() => {
    setState((prev) => {
      if (prev.phase !== 'playing') return prev;
      if (!prev.diceRolled) return prev;
      if (prev.movableTokens.length > 0) return prev; // can't skip if can move

      const nextPlayerIndex = getNextPlayerIndex(prev.currentPlayerIndex, prev.players);
      const nextPlayer = prev.players[nextPlayerIndex];

      return {
        ...prev,
        currentPlayerIndex: nextPlayerIndex,
        diceValue: null,
        diceRolled: false,
        movableTokens: [],
        message: `${nextPlayer.name}'s turn! Roll the dice.`,
        rollCount: 0,
        extraTurn: false,
      };
    });
  }, []);

  const resetGame = useCallback(() => {
    setState(createInitialState());
  }, []);

  return {
    state,
    handleRollDice,
    handleTokenClick,
    handleSkipTurn,
    resetGame,
  };
}

function getNextPlayerIndex(current: number, players: Player[]): number {
  let next = (current + 1) % players.length;
  // Skip finished players (all tokens home - shouldn't happen in finished phase but safe)
  let count = 0;
  while (
    players[next].tokens.every((t) => t.state === 'finished') &&
    count < players.length
  ) {
    next = (next + 1) % players.length;
    count++;
  }
  return next;
}
