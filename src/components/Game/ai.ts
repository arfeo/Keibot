import {
  IDLE_MOVES_LIMIT,
  DIFFICULTY_LEVELS,
  DIFFICULTY_EASY,
} from '../../constants/game';

import { getEnemyType, getPlayerTypeName } from './helpers';
import { checkPossibleMoves, applyMove, checkUnderAttack } from './actions';
import { renderMove } from './render';
import { getRandomNum } from '../../core/utils/common';
import { getMapItemsByType } from '../../core/utils/game';

import { CellType, GameState, Player, DifficultyLevel } from './types';

import type { Game } from './index';

export interface AiMove {
  statue: number[]; // [y, x] of the statue to move
  move: number[];   // [y, x] of the destination cell
}

interface CandidateMove extends AiMove {
  isCapture: boolean;
}

function aiMove(this: Game): Promise<void> {
  return new Promise((resolve): void => {
    window.setTimeout((): void => {
      const difficultyLevelObject: DifficultyLevel | undefined = DIFFICULTY_LEVELS.find(
        (level: DifficultyLevel): boolean => level.id === this.difficultyLevel,
      );

      const depth: number = difficultyLevelObject?.depth ?? DIFFICULTY_EASY;
      const bestMove: AiMove | null = findBestMove(this.engine.getState(), depth);

      if (!bestMove) {
        resolve();

        return;
      }

      const [itemY, itemX] = bestMove.statue;
      const [cellY, cellX] = bestMove.move;

      renderMove.call(this, itemX, itemY, cellX, cellY).then(resolve);
    }, 0);
  });
}

// Generates all moves for the given player, ordering captures first.
// Move ordering makes alpha-beta pruning far more effective.
function aiGenerateMoves(gameState: GameState, itemType: CellType): CandidateMove[] {
  const ownStatues: number[][] = getMapItemsByType(gameState.boardMap, itemType);
  const enemyType: CellType = getEnemyType(itemType);
  const captures: CandidateMove[] = [];
  const quietMoves: CandidateMove[] = [];

  for (const statue of ownStatues) {
    const possibleMoves: number[][] | undefined = checkPossibleMoves(gameState, statue[1], statue[0]);

    if (!possibleMoves) {
      continue;
    }

    for (const move of possibleMoves) {
      const [cellY, cellX] = move;
      const candidate: CandidateMove = {
        statue,
        move,
        isCapture: gameState.boardMap[cellY][cellX] === enemyType,
      };

      if (candidate.isCapture) {
        captures.push(candidate);
      } else {
        quietMoves.push(candidate);
      }
    }
  }

  return [...captures, ...quietMoves];
}

function aiApplyMove(gameState: GameState, candidate: CandidateMove): GameState | null {
  const [itemY, itemX] = candidate.statue;
  const [cellY, cellX] = candidate.move;
  const result = applyMove(gameState, itemX, itemY, cellX, cellY, gameState.difficultyLevel);

  return result ? result[1] : null;
}

// Alpha-beta search. Scores are always evaluated from the red (computer) perspective.
function aiAlphaBeta(
  gameState: GameState,
  depth: number,
  itemType: CellType,
  initialAlpha: number,
  initialBeta: number,
): number {
  if (depth === 0 || gameState.isGameOver) {
    return aiEvaluateGameState(gameState, CellType.RedStatue);
  }

  const moves: CandidateMove[] = aiGenerateMoves(gameState, itemType);

  if (moves.length === 0) {
    return aiEvaluateGameState(gameState, CellType.RedStatue);
  }

  const nextItemType: CellType = getEnemyType(itemType);
  const isMaximizing: boolean = itemType === CellType.RedStatue;
  let alpha: number = initialAlpha;
  let beta: number = initialBeta;
  let bestValue: number = isMaximizing ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY;

  for (const candidate of moves) {
    const newState: GameState | null = aiApplyMove(gameState, candidate);

    if (!newState) {
      continue;
    }

    const value: number = aiAlphaBeta(newState, depth - 1, nextItemType, alpha, beta);

    if (isMaximizing) {
      bestValue = Math.max(bestValue, value);
      alpha = Math.max(alpha, value);
    } else {
      bestValue = Math.min(bestValue, value);
      beta = Math.min(beta, value);
    }

    if (beta <= alpha) {
      break;
    }
  }

  return bestValue;
}

// Finds the best move for red (the computer). Each root move is searched with a full
// window so that all equally good moves are detected exactly. Among the best moves,
// ties are broken by the resulting position evaluation, and the final choice is
// random for variety.
export function findBestMove(gameState: GameState, depth: number): AiMove | null {
  const moves: CandidateMove[] = aiGenerateMoves(gameState, CellType.RedStatue);

  if (moves.length === 0) {
    return null;
  }

  const nextItemType: CellType = getEnemyType(CellType.RedStatue);
  let bestValue: number = Number.NEGATIVE_INFINITY;
  const bestMoves: Array<{ candidate: CandidateMove; newState: GameState }> = [];

  for (const candidate of moves) {
    const newState: GameState | null = aiApplyMove(gameState, candidate);

    if (!newState) {
      continue;
    }

    const value: number = aiAlphaBeta(
      newState,
      depth,
      nextItemType,
      Number.NEGATIVE_INFINITY,
      Number.POSITIVE_INFINITY,
    );

    if (value > bestValue) {
      bestValue = value;
      bestMoves.length = 0;
      bestMoves.push({ candidate, newState });
    } else if (value === bestValue) {
      bestMoves.push({ candidate, newState });
    }
  }

  if (bestMoves.length === 0) {
    return null;
  }

  let bestEvaluation: number = Number.NEGATIVE_INFINITY;
  const bestEvaluated: CandidateMove[] = [];

  for (const { candidate, newState } of bestMoves) {
    const evaluation: number = aiEvaluateGameState(newState, CellType.RedStatue);

    if (evaluation > bestEvaluation) {
      bestEvaluation = evaluation;
      bestEvaluated.length = 0;
      bestEvaluated.push(candidate);
    } else if (evaluation === bestEvaluation) {
      bestEvaluated.push(candidate);
    }
  }

  return bestEvaluated[getRandomNum(0, bestEvaluated.length - 1)];
}

function aiEvaluateGameState(gameState: GameState, itemType: CellType): number {
  if (gameState.isGameOver) {
    return gameState.idleMovesCounter === IDLE_MOVES_LIMIT ? -100 : 100;
  }

  const enemyType: CellType = getEnemyType(itemType);
  const player: Player = gameState.players[getPlayerTypeName(itemType)];
  const enemyPlayer: Player = gameState.players[getPlayerTypeName(enemyType)];
  const ownStatues: number[][] = getMapItemsByType(gameState.boardMap, itemType);
  const enemyStatues: number[][] = getMapItemsByType(gameState.boardMap, enemyType);
  const getUnderAttack = (statue: number[]): boolean => checkUnderAttack(gameState, statue[1], statue[0]);
  let result = 0;

  result += 10 - player.beads;
  result += player.captured;
  result -= 10 - enemyPlayer.beads;
  result -= enemyPlayer.captured;
  result -= ownStatues.map(getUnderAttack).filter((value: boolean): boolean => value).length;
  result += enemyStatues.map(getUnderAttack).filter((value: boolean): boolean => value).length;

  return result;
}

export { aiMove };
