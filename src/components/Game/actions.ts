import {
  CellType,
  GameState,
  Players,
  ApplyMoveResult,
  PlayerColor,
} from './types';

import {
  IDLE_MOVES_LIMIT,
  DIFFICULTY_EASY,
  DIFFICULTY_HARD,
  KNIGHT_MOVES,
  BEAD_OFFSETS,
} from '../../constants/game';

import { getEnemyType, getPlayerTypeName } from './helpers';
import { changeMapValue, getMapItemsByType } from '../../core/utils/game';

function checkPossibleMoves(gameState: GameState, x: number, y: number): number[][] | undefined {
  const { boardMap, lockedCell } = gameState;
  const itemType: CellType = boardMap[y] ? boardMap[y][x] : CellType.Empty;
  const playerTypeName: PlayerColor = getPlayerTypeName(itemType);
  const { lockedStatue } = gameState.players[playerTypeName];
  const isStatueLocked: boolean = lockedStatue.length > 0 && lockedStatue[0] === y && lockedStatue[1] === x;

  if ((itemType !== CellType.RedStatue && itemType !== CellType.BlueStatue) || isStatueLocked) {
    return;
  }

  const enemyType: CellType = getEnemyType(itemType);
  const moves: number[][] = [];

  // If the target cell is empty, the move is possible;
  // if there's an enemy statue on the target cell -- check whether it is locked or not;
  // if it's not locked, the move is possible, otherwise it's not
  const checkCell = (targetX: number, targetY: number): boolean => {
    if (boardMap[targetY][targetX] === enemyType) {
      return lockedCell.length > 0 ? lockedCell[1] !== targetX || lockedCell[0] !== targetY : true;
    }

    return boardMap[targetY][targetX] === CellType.Empty;
  };

  for (const move of KNIGHT_MOVES) {
    const targetX = x + move.x;
    const targetY = y + move.y;

    if (boardMap[targetY] !== undefined && checkCell(targetX, targetY)) {
      moves.push([targetY, targetX]);
    }
  }

  return moves;
}

function checkMoveToCell(
  gameState: GameState,
  itemX: number,
  itemY: number,
  cellX: number,
  cellY: number,
): boolean {
  const { boardMap } = gameState;

  if (!boardMap[itemY] || boardMap[itemY][itemX] === undefined) {
    return false;
  }

  const possibleMoves: number[][] | undefined = checkPossibleMoves(gameState, itemX, itemY);

  if (!possibleMoves) {
    return false;
  }

  return possibleMoves.some((move: number[]) => move[0] === cellY && move[1] === cellX);
}

function checkBeadsPlacing(gameState: GameState, x: number, y: number, itemType: CellType): number[][] {
  if (itemType !== CellType.RedStatue && itemType !== CellType.BlueStatue) {
    return [];
  }

  const ownBead: CellType = itemType === CellType.RedStatue ? CellType.RedBead : CellType.BlueBead;
  const playerTypeName: PlayerColor = getPlayerTypeName(itemType);
  const enemyType: CellType = getEnemyType(itemType);
  let boardMap: CellType[][] = [...gameState.boardMap];
  let playerBeads: number = gameState.players[playerTypeName].beads;
  const beadsCoordinates: number[][] = [];

  const placeBead = (beadX: number, beadY: number): void => {
    if (playerBeads === 0) {
      return;
    }

    boardMap = changeMapValue(boardMap, beadX, beadY, ownBead);
    playerBeads -= 1;

    beadsCoordinates.push([beadY, beadX]);
  };

  for (const offset of BEAD_OFFSETS) {
    const cellX = x + offset.x;
    const cellY = y + offset.y;
    const targetX = x + offset.x / 2;
    const targetY = y + offset.y / 2;

    if (boardMap[cellY] === undefined || boardMap[targetY] === undefined) {
      continue;
    }

    if (boardMap[cellY][cellX] === enemyType && boardMap[targetY][targetX] === CellType.Empty) {
      placeBead(targetX, targetY);
    }
  }

  return beadsCoordinates;
}

function checkThreeInARow(boardMap: CellType[][]): boolean {
  if (!boardMap || !Array.isArray(boardMap)) {
    return false;
  }

  for (let y = 0; y < boardMap.length; y += 1) {
    for (let x = 0; x < boardMap[y].length; x += 1) {
      const item = boardMap[y][x];

      if (item !== CellType.RedBead && item !== CellType.BlueBead) {
        continue;
      }

      if (boardMap[y][x + 1] === item && boardMap[y][x + 2] === item) {
        return true;
      }

      if (boardMap[y + 1] !== undefined && boardMap[y + 2] !== undefined && (
        boardMap[y + 1][x] === item && boardMap[y + 2][x] === item
        || boardMap[y + 1][x + 1] === item && boardMap[y + 2][x + 2] === item
        || boardMap[y + 1][x - 1] === item && boardMap[y + 2][x - 2] === item
      )) {
        return true;
      }
    }
  }

  return false;
}

function checkEnemyHasMoves(gameState: GameState, itemType: CellType): boolean {
  const { boardMap } = gameState;

  if (itemType !== CellType.RedStatue && itemType !== CellType.BlueStatue) {
    return true;
  }

  const enemyType: CellType = getEnemyType(itemType);
  const enemyStatues: number[][] = getMapItemsByType(boardMap, enemyType);

  if (enemyStatues.length === 0) {
    return false;
  }

  for (const statue of enemyStatues) {
    const possibleMoves: number[][] | undefined = checkPossibleMoves(gameState, statue[1], statue[0]);

    if (possibleMoves && possibleMoves.length > 0) {
      return true;
    }
  }

  return false;
}

function checkUnderAttack(gameState: GameState, x: number, y: number): boolean {
  const { boardMap, lockedCell } = gameState;
  const itemType: CellType = boardMap[y] ? boardMap[y][x] : CellType.Empty;
  const [lockedY, lockedX] = lockedCell;
  const isCellLocked: boolean = lockedX === x && lockedY === y;
  const isStatue: boolean = itemType === CellType.RedStatue || itemType === CellType.BlueStatue;

  if (isCellLocked || !isStatue) {
    return false;
  }

  const enemyType: CellType = getEnemyType(itemType);

  return KNIGHT_MOVES.some((move) => {
    const targetY = y + move.y;
    const targetX = x + move.x;

    return boardMap[targetY] !== undefined && boardMap[targetY][targetX] === enemyType;
  });
}

function applyMove(
  gameState: GameState,
  itemX: number,
  itemY: number,
  cellX: number,
  cellY: number,
  difficultyLevel: number,
): ApplyMoveResult | null {
  let boardMap: CellType[][] = [...gameState.boardMap];
  let lockedCell: number[] = [...gameState.lockedCell];
  let { isGameOver, idleMovesCounter } = gameState;
  const itemType: CellType = boardMap[itemY] ? boardMap[itemY][itemX] : CellType.Empty;

  // We've got the idle move presumption. If the move is not idle,
  // we set `idleMovesCounter` to zero below (for all difficulty levels beside the Easy one)
  if (difficultyLevel !== DIFFICULTY_EASY) {
    idleMovesCounter += 1;
  }

  if (itemType !== CellType.RedStatue && itemType !== CellType.BlueStatue) {
    return null;
  }

  const ownBead: CellType = itemType === CellType.RedStatue ? CellType.RedBead : CellType.BlueBead;
  const enemyType: CellType = getEnemyType(itemType);
  const playerTypeName: PlayerColor = getPlayerTypeName(itemType);

  let players: Players = {
    ...gameState.players,
    [playerTypeName]: {
      ...gameState.players[playerTypeName],
      lockedStatue: gameState.players[playerTypeName].move === 0 && difficultyLevel === DIFFICULTY_HARD
        ? [cellY, cellX]
        : [],
      move: gameState.players[playerTypeName].move + 1,
    },
  };

  // If we land on an enemy statue, we should increase
  // the `captured` prop of the corresponding player object.
  // If the player captures the 3rd enemy statue, the game is over
  if (boardMap[cellY][cellX] === enemyType) {
    idleMovesCounter = 0;
    players[playerTypeName].captured += 1;

    if (players[playerTypeName].captured === 3) {
      isGameOver = true;
    }
  }

  boardMap = changeMapValue(boardMap, itemX, itemY, CellType.Empty);
  boardMap = changeMapValue(boardMap, cellX, cellY, itemType);

  lockedCell = [cellY, cellX];

  const beadsCoordinates: number[][] = checkBeadsPlacing({
    boardMap,
    lockedCell,
    players,
    idleMovesCounter,
    isGameOver,
    difficultyLevel,
  }, cellX, cellY, itemType);

  for (const bead of beadsCoordinates) {
    idleMovesCounter = 0;
    boardMap = changeMapValue(boardMap, bead[1], bead[0], ownBead);

    players = {
      ...players,
      [playerTypeName]: {
        ...players[playerTypeName],
        beads: players[playerTypeName].beads - 1,
      },
    };

    // No beads left -- game over, current player wins
    // Got three beads in a row (horizontally, vertically, or diagonally) -- the game is over
    if (players[playerTypeName].beads === 0 || checkThreeInARow(boardMap) === true) {
      isGameOver = true;
    }
  }

  // If enemy hasn't got possible moves, current user wins
  if (!checkEnemyHasMoves({
    boardMap,
    lockedCell,
    players,
    idleMovesCounter,
    isGameOver,
    difficultyLevel,
  }, itemType)) {
    isGameOver = true;
  }

  // Several idle rounds result in a draw on Normal+ difficulty levels
  if (idleMovesCounter === IDLE_MOVES_LIMIT) {
    isGameOver = true;
  }

  return [
    // Yes, newly added beads are already written in the board map,
    // but we return them separately to avoid full redraw of the item canvas,
    // and to insert them surgically after the move animation completes
    beadsCoordinates,
    {
      boardMap,
      lockedCell,
      players: !isGameOver ? {
        red: {
          ...players.red,
          active: itemType === CellType.BlueStatue,
        },
        blue: {
          ...players.blue,
          active: itemType === CellType.RedStatue,
        },
      } : players,
      isGameOver,
      idleMovesCounter,
      difficultyLevel,
    },
  ];
}

export {
  checkPossibleMoves,
  checkMoveToCell,
  checkUnderAttack,
  applyMove,
};
