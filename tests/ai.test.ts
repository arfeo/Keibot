import { describe, it, expect } from 'vitest';

import { findBestMove } from '../src/components/Game/ai';
import { checkPossibleMoves } from '../src/components/Game/actions';

import { parseBoard, makeGameState } from './testUtils';

describe('findBestMove', () => {
  it('captures an available enemy statue', () => {
    const board = parseBoard([
      '........',
      '........',
      '........',
      '...R....',
      '........',
      '....B...',
      '........',
      '........',
    ]);

    const state = makeGameState(board, { red: { active: true } });
    const bestMove = findBestMove(state, 1);

    expect(bestMove).not.toBeNull();
    expect(bestMove!.statue).toEqual([3, 3]);
    expect(bestMove!.move).toEqual([5, 4]);
  });

  it('returns a legal move', () => {
    const board = parseBoard([
      '........',
      '........',
      '........',
      '...R....',
      '........',
      '........',
      '......B.',
      '........',
    ]);

    const state = makeGameState(board, { red: { active: true } });
    const bestMove = findBestMove(state, 1);

    expect(bestMove).not.toBeNull();

    const possibleMoves = checkPossibleMoves(state, bestMove!.statue[1], bestMove!.statue[0]);

    expect(possibleMoves).toContainEqual(bestMove!.move);
  });

  it('returns a legal move when topK exceeds the number of available moves', () => {
    const board = parseBoard([
      '........',
      '........',
      '........',
      '...R....',
      '........',
      '........',
      '......B.',
      '........',
    ]);

    const state = makeGameState(board, { red: { active: true } });
    const bestMove = findBestMove(state, 1, 100);

    expect(bestMove).not.toBeNull();

    const possibleMoves = checkPossibleMoves(state, bestMove!.statue[1], bestMove!.statue[0]);

    expect(possibleMoves).toContainEqual(bestMove!.move);
  });

  it('returns null when the player has no statues', () => {
    const board = parseBoard([
      '........',
      '........',
      '........',
      '........',
      '........',
      '........',
      '......B.',
      '........',
    ]);

    const state = makeGameState(board);

    expect(findBestMove(state, 1)).toBeNull();
  });
});