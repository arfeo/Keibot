import { CellType, PlayerColor } from './types';

import { getContext2d } from '../../core/utils/drawing';

import type { Game } from './index';

function getEnemyType(itemType: CellType): CellType {
  return itemType === CellType.RedStatue ? CellType.BlueStatue : CellType.RedStatue;
}

function getPlayerTypeName(itemType: CellType): PlayerColor {
  return itemType === CellType.RedStatue ? 'red' : 'blue';
}

function clearCanvas(this: Game, canvas: HTMLCanvasElement): void {
  const ctx: CanvasRenderingContext2D = getContext2d(canvas);

  ctx.clearRect(
    0,
    0,
    this.cellSize * this.boardSize,
    this.cellSize * this.boardSize,
  );
}

export {
  getEnemyType,
  getPlayerTypeName,
  clearCanvas,
};
