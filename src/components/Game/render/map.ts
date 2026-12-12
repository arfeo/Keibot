import { CellType } from '../types';

import { drawCircle, drawImage, getContext2d } from '../../../core/utils/drawing';

import type { Game } from '../index';

function renderMap(this: Game): void {
  if (!Array.isArray(this.boardMap) || this.boardMap.length === 0) {
    return;
  }

  for (let y = 0; y < this.boardMap.length; y += 1) {
    for (let x = 0; x < this.boardMap[y].length; x += 1) {
      renderMapItem.call(this, x, y);
    }
  }
}

function renderMapItem(this: Game, x: number, y: number): void {
  if (!this.boardMap[y]) {
    return;
  }

  const ctx: CanvasRenderingContext2D = getContext2d(this.itemCanvas);
  const item: CellType = this.boardMap[y][x];

  ctx.clearRect(
    this.cellSize * x,
    this.cellSize * y,
    this.cellSize,
    this.cellSize,
  );

  if (!item) {
    return;
  }

  if (item === CellType.RedStatue || item === CellType.BlueStatue) {
    drawImage(
      ctx,
      item === CellType.RedStatue ? this.images.statueRed : this.images.statueBlue,
      this.cellSize * x + 5,
      this.cellSize * y + 5,
      this.cellSize - 10,
      this.cellSize - 10,
    );
  }

  if (item === CellType.RedBead || item === CellType.BlueBead) {
    const posX: number = this.cellSize * x + this.cellSize / 2;
    const posY: number = this.cellSize * y + this.cellSize / 2;

    drawCircle(
      ctx,
      posX,
      posY,
      this.cellSize / 4,
      {
        fillColor: item === CellType.RedBead
          ? 'rgb(255, 0, 0)'
          : 'rgb(0, 0, 255)',
      },
    );
  }
}

export {
  renderMap,
  renderMapItem,
};
