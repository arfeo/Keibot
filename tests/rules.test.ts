import { describe, it, expect } from 'vitest';

import { IDLE_MOVES_LIMIT, DIFFICULTY_HARD, DIFFICULTY_NORMAL } from '../src/constants/game';

import { applyMove, checkPossibleMoves, checkMoveToCell, checkUnderAttack } from '../src/components/Game/actions';
import { parseBoard, makeGameState } from './testUtils';

import { CellType } from '../src/components/Game/types';

const emptyBoard = (): CellType[][] => parseBoard([
  '........',
  '........',
  '........',
  '........',
  '........',
  '........',
  '........',
  '........',
]);

describe('checkPossibleMoves', () => {
  it('returns 8 knight moves for a statue in the center', () => {
    const board = emptyBoard();
    board[3][3] = CellType.RedStatue;

    const moves = checkPossibleMoves(makeGameState(board), 3, 3);

    expect(moves).toHaveLength(8);
  });

  it('returns only in-bounds moves for a statue in the corner', () => {
    const board = emptyBoard();
    board[0][0] = CellType.RedStatue;

    const moves = checkPossibleMoves(makeGameState(board), 0, 0);

    expect(moves).toHaveLength(2);
    expect(moves).toContainEqual([2, 1]);
    expect(moves).toContainEqual([1, 2]);
  });

  it('returns undefined for a non-statue cell', () => {
    const board = emptyBoard();
    board[3][3] = CellType.RedBead;

    expect(checkPossibleMoves(makeGameState(board), 3, 3)).toBeUndefined();
  });

  it('returns undefined for a locked statue', () => {
    const board = emptyBoard();
    board[3][3] = CellType.RedStatue;

    const state = makeGameState(board, { red: { lockedStatue: [3, 3] } });

    expect(checkPossibleMoves(state, 3, 3)).toBeUndefined();
  });
});

describe('checkMoveToCell', () => {
  it('allows a valid knight move', () => {
    const board = emptyBoard();
    board[3][3] = CellType.RedStatue;

    expect(checkMoveToCell(makeGameState(board), 3, 3, 4, 5)).toBe(true);
  });

  it('rejects a move that is not a knight move', () => {
    const board = emptyBoard();
    board[3][3] = CellType.RedStatue;

    expect(checkMoveToCell(makeGameState(board), 3, 3, 4, 4)).toBe(false);
  });

  it('rejects moving onto a locked enemy statue (shield)', () => {
    const board = emptyBoard();
    board[0][0] = CellType.RedStatue;
    board[2][1] = CellType.BlueStatue;

    // Blue statue just moved to (1, 2), so it is locked and cannot be captured
    const state = makeGameState(board, { lockedCell: [2, 1] });

    expect(checkMoveToCell(state, 0, 0, 1, 2)).toBe(false);
  });
});

describe('checkUnderAttack', () => {
  it('detects a statue attacked by an enemy knight-position', () => {
    const board = emptyBoard();
    board[3][3] = CellType.RedStatue;
    board[1][2] = CellType.BlueStatue; // knight move away from (3, 3)

    expect(checkUnderAttack(makeGameState(board), 3, 3)).toBe(true);
  });

  it('returns false when no enemy is in knight range', () => {
    const board = emptyBoard();
    board[3][3] = CellType.RedStatue;
    board[7][7] = CellType.BlueStatue;

    expect(checkUnderAttack(makeGameState(board), 3, 3)).toBe(false);
  });
});

describe('applyMove - basic movement', () => {
  it('moves a statue and switches the turn', () => {
    const board = emptyBoard();
    board[3][3] = CellType.RedStatue;
    board[6][6] = CellType.BlueStatue;

    const state = makeGameState(board, { red: { active: true } });
    const result = applyMove(state, 3, 3, 4, 5, DIFFICULTY_NORMAL);

    expect(result).not.toBeNull();

    const [, newState] = result!;

    expect(newState.boardMap[3][3]).toBe(CellType.Empty);
    expect(newState.boardMap[5][4]).toBe(CellType.RedStatue);
    expect(newState.players.red.active).toBe(false);
    expect(newState.players.blue.active).toBe(true);
  });

  it('returns null when moving a non-statue', () => {
    const board = emptyBoard();
    board[3][3] = CellType.RedBead;

    const result = applyMove(makeGameState(board), 3, 3, 4, 5, DIFFICULTY_NORMAL);

    expect(result).toBeNull();
  });
});

describe('applyMove - captures', () => {
  it('captures an enemy statue landed on', () => {
    const board = emptyBoard();
    board[0][0] = CellType.RedStatue;
    board[2][1] = CellType.BlueStatue;

    const result = applyMove(makeGameState(board), 0, 0, 1, 2, DIFFICULTY_NORMAL);
    const [, newState] = result!;

    expect(newState.players.red.captured).toBe(1);
    expect(newState.boardMap[2][1]).toBe(CellType.RedStatue);
  });

  it('ends the game when the third enemy statue is captured', () => {
    const board = emptyBoard();
    board[0][0] = CellType.RedStatue;
    board[2][1] = CellType.BlueStatue;

    const state = makeGameState(board, { red: { captured: 2 } });
    const result = applyMove(state, 0, 0, 1, 2, DIFFICULTY_NORMAL);
    const [, newState] = result!;

    expect(newState.players.red.captured).toBe(3);
    expect(newState.isGameOver).toBe(true);
  });
});

describe('applyMove - beads', () => {
  it('places a bead between the moved statue and an aligned enemy', () => {
    const board = emptyBoard();
    board[2][2] = CellType.RedStatue;
    board[1][4] = CellType.BlueStatue; // enemy at knight distance from destination (4, 3)

    // Move red from (2, 2) to (4, 3); midpoint (4, 2) is empty -> red bead lands there
    const result = applyMove(makeGameState(board), 2, 2, 4, 3, DIFFICULTY_NORMAL);
    const [beads, newState] = result!;

    expect(beads).toEqual([[2, 4]]);
    expect(newState.boardMap[2][4]).toBe(CellType.RedBead);
    expect(newState.players.red.beads).toBe(9);
  });

  it('ends the game when three beads are in a row', () => {
    const board = parseBoard([
      '........',
      '........',
      '....B...',
      '..rr....',
      '........',
      '..R.....',
      '........',
      '........',
    ]);

    // Move red from (2, 5) to (4, 4); bead lands at (4, 3) completing r-r-r on row 3
    const result = applyMove(makeGameState(board), 2, 5, 4, 4, DIFFICULTY_NORMAL);
    const [, newState] = result!;

    expect(newState.boardMap[3][4]).toBe(CellType.RedBead);
    expect(newState.isGameOver).toBe(true);
  });
});

describe('applyMove - draw and difficulty', () => {
  it('ends in a draw after the idle moves limit on normal', () => {
    const board = emptyBoard();
    board[0][0] = CellType.RedStatue;
    board[6][6] = CellType.BlueStatue;

    const state = makeGameState(board, {
      difficultyLevel: DIFFICULTY_NORMAL,
      idleMovesCounter: IDLE_MOVES_LIMIT - 1,
    });
    const result = applyMove(state, 0, 0, 1, 2, DIFFICULTY_NORMAL);
    const [, newState] = result!;

    expect(newState.idleMovesCounter).toBe(IDLE_MOVES_LIMIT);
    expect(newState.isGameOver).toBe(true);
  });

  it('does not count idle moves on easy', () => {
    const board = emptyBoard();
    board[0][0] = CellType.RedStatue;
    board[6][6] = CellType.BlueStatue;

    const state = makeGameState(board, {
      difficultyLevel: 1,
      idleMovesCounter: IDLE_MOVES_LIMIT - 1,
    });
    const result = applyMove(state, 0, 0, 1, 2, 1);
    const [, newState] = result!;

    expect(newState.idleMovesCounter).toBe(IDLE_MOVES_LIMIT - 1);
    expect(newState.isGameOver).toBe(false);
  });

  it('locks the first moved statue on hard', () => {
    const board = emptyBoard();
    board[0][0] = CellType.RedStatue;

    const state = makeGameState(board, { difficultyLevel: DIFFICULTY_HARD });
    const result = applyMove(state, 0, 0, 1, 2, DIFFICULTY_HARD);
    const [, newState] = result!;

    expect(newState.players.red.lockedStatue).toEqual([2, 1]);
    expect(newState.players.red.move).toBe(1);
  });
});
