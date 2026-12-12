import { describe, it, expect } from 'vitest';

import { GameEngine } from '../src/components/Game/engine';

import { BEADS_COUNT } from '../src/constants/game';

import { CellType } from '../src/components/Game/types';

describe('GameEngine - initial state', () => {
  it('places four red statues in the top left corner', () => {
    const engine = new GameEngine({ boardSize: 8, difficultyLevel: 1, firstMove: 'blue' });
    const { boardMap } = engine.getState();

    expect(boardMap[0][0]).toBe(CellType.RedStatue);
    expect(boardMap[0][1]).toBe(CellType.RedStatue);
    expect(boardMap[1][0]).toBe(CellType.RedStatue);
    expect(boardMap[1][1]).toBe(CellType.RedStatue);
  });

  it('places four blue statues in the bottom right corner', () => {
    const engine = new GameEngine({ boardSize: 8, difficultyLevel: 1, firstMove: 'blue' });
    const { boardMap } = engine.getState();

    expect(boardMap[6][6]).toBe(CellType.BlueStatue);
    expect(boardMap[6][7]).toBe(CellType.BlueStatue);
    expect(boardMap[7][6]).toBe(CellType.BlueStatue);
    expect(boardMap[7][7]).toBe(CellType.BlueStatue);
  });

  it('initializes players with full beads and no captures', () => {
    const engine = new GameEngine({ boardSize: 8, difficultyLevel: 1, firstMove: 'blue' });
    const { players } = engine.getState();

    expect(players.red.beads).toBe(BEADS_COUNT);
    expect(players.blue.beads).toBe(BEADS_COUNT);
    expect(players.red.captured).toBe(0);
    expect(players.blue.captured).toBe(0);
  });

  it('activates the player chosen to move first', () => {
    const blueFirst = new GameEngine({ boardSize: 8, difficultyLevel: 1, firstMove: 'blue' }).getState();
    const redFirst = new GameEngine({ boardSize: 8, difficultyLevel: 1, firstMove: 'red' }).getState();

    expect(blueFirst.players.blue.active).toBe(true);
    expect(blueFirst.players.red.active).toBe(false);
    expect(redFirst.players.red.active).toBe(true);
    expect(redFirst.players.blue.active).toBe(false);
  });

  it('respects a custom board size', () => {
    const engine = new GameEngine({ boardSize: 7, difficultyLevel: 1, firstMove: 'blue' });
    const { boardMap } = engine.getState();

    expect(boardMap).toHaveLength(7);
    expect(boardMap[0]).toHaveLength(7);
    expect(boardMap[5][5]).toBe(CellType.BlueStatue);
  });
});

describe('GameEngine - queries', () => {
  it('returns possible moves for a statue', () => {
    const engine = new GameEngine({ boardSize: 8, difficultyLevel: 1, firstMove: 'blue' });

    expect(engine.getPossibleMoves(6, 6)).toHaveLength(4);
  });

  it('returns undefined for an empty cell', () => {
    const engine = new GameEngine({ boardSize: 8, difficultyLevel: 1, firstMove: 'blue' });

    expect(engine.getPossibleMoves(4, 4)).toBeUndefined();
  });

  it('validates a move', () => {
    const engine = new GameEngine({ boardSize: 8, difficultyLevel: 1, firstMove: 'blue' });

    expect(engine.canMoveTo(6, 6, 4, 5)).toBe(true);
    expect(engine.canMoveTo(6, 6, 0, 0)).toBe(false);
  });
});

describe('GameEngine - makeMove', () => {
  it('updates the internal state', () => {
    const engine = new GameEngine({ boardSize: 8, difficultyLevel: 1, firstMove: 'blue' });
    const result = engine.makeMove(6, 6, 4, 5);

    expect(result).not.toBeNull();

    const state = engine.getState();

    expect(state.boardMap[6][6]).toBe(CellType.Empty);
    expect(state.boardMap[5][4]).toBe(CellType.BlueStatue);
    expect(state.players.blue.active).toBe(false);
    expect(state.players.red.active).toBe(true);
  });

  it('returns null for an invalid move source', () => {
    const engine = new GameEngine({ boardSize: 8, difficultyLevel: 1, firstMove: 'blue' });

    expect(engine.makeMove(4, 4, 2, 3)).toBeNull();
  });
});

describe('GameEngine - endGame', () => {
  it('marks the game over and deactivates both players', () => {
    const engine = new GameEngine({ boardSize: 8, difficultyLevel: 1, firstMove: 'blue' });

    engine.endGame();

    const state = engine.getState();

    expect(state.isGameOver).toBe(true);
    expect(state.players.red.active).toBe(false);
    expect(state.players.blue.active).toBe(false);
  });
});

describe('GameEngine - decrementTimer', () => {
  it('initializes the player timers from the config', () => {
    const engine = new GameEngine({ boardSize: 8, difficultyLevel: 1, firstMove: 'blue', timer: 60 });

    expect(engine.getState().players.blue.timer).toBe(60);
    expect(engine.getState().players.red.timer).toBe(60);
  });

  it('decrements only the given player timer', () => {
    const engine = new GameEngine({ boardSize: 8, difficultyLevel: 1, firstMove: 'blue', timer: 60 });

    engine.decrementTimer('blue');

    const state = engine.getState();

    expect(state.players.blue.timer).toBe(59);
    expect(state.players.red.timer).toBe(60);
  });
});
