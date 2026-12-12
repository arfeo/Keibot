import { FADE_OUT_ANIMATION_SPEED } from '../../constants/game';

import { CellType } from './types';

import { drawRectangle, getContext2d } from '../../core/utils/drawing';
import { renderGameOver, renderTimers } from './render';
import { clearCanvas } from './helpers';

import type { Game } from './index';

function animateCursor(this: Game): void {
  const ctx: CanvasRenderingContext2D = getContext2d(this.cursorCanvas);
  let start: number = performance.now();
  let state = 1;
  const step = 150;

  const animate = (time: number): void => {
    if (this.isGameOver) {
      clearCanvas.call(this, this.cursorCanvas);

      if (this.animations.cursor !== null) {
        cancelAnimationFrame(this.animations.cursor);
      }

      return;
    }

    if (Array.isArray(this.cursor) && this.cursor.length > 0 && !this.isGameOver) {
      const posX: number = this.cellSize * this.cursor[1];
      const posY: number = this.cellSize * this.cursor[0];

      if (time - start > step) {
        state = state < 4 ? state + 1 : 1;
        start = time;
      }

      const getBorderColor = (): string => {
        switch (state) {
          case 1: return 'rgba(70, 115, 190, 0.7)';
          case 2: return 'rgba(100, 145, 220, 0.7)';
          case 3: return 'rgba(145, 180, 250, 0.7)';
          case 4: return 'rgba(100, 145, 220, 0.7)';
          default: return '';
        }
      };

      drawRectangle(
        ctx,
        posX + this.cellSize / 40,
        posY + this.cellSize / 40,
        this.cellSize - this.cellSize / 20,
        this.cellSize - this.cellSize / 20,
        {
          edgingWidth: this.cellSize / 20,
          edgingColor: getBorderColor(),
        },
      );
    }

    this.animations.cursor = requestAnimationFrame(animate);
  };

  this.animations.cursor = requestAnimationFrame(animate);
}

function animateItemFade(this: Game, x: number, y: number, fadeType: 'in' | 'out' = 'out'): Promise<void> {
  return new Promise((resolve): void => {
    const ctx: CanvasRenderingContext2D = getContext2d(this.itemCanvas);
    const item: CellType = this.boardMap[y][x];
    let alpha = fadeType === 'out' ? 1 : 0;

    if (item !== CellType.RedStatue && item !== CellType.BlueStatue) {
      resolve();

      return;
    }

    const statueImage: HTMLImageElement | undefined = item === CellType.RedStatue
      ? this.images.statueRed.element
      : this.images.statueBlue.element;

    if (!statueImage) {
      resolve();

      return;
    }

    const clearCell = (): void => {
      ctx.clearRect(
        this.cellSize * x,
        this.cellSize * y,
        this.cellSize,
        this.cellSize,
      );
    };

    const animate = (): void => {
      if ((fadeType === 'out' && alpha < 0) || (fadeType === 'in' && alpha > 1)) {
        fadeType === 'out' && clearCell();

        resolve();

        return;
      }

      clearCell();

      ctx.globalAlpha = alpha;

      ctx.drawImage(
        statueImage,
        this.cellSize * x + 5,
        this.cellSize * y + 5,
        this.cellSize - 10,
        this.cellSize - 10,
      );

      alpha += (fadeType === 'out' ? -1 : 1) * FADE_OUT_ANIMATION_SPEED / 4;

      requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  });
}

function animateTimers(this: Game): void {
  let start: number = performance.now();

  const animate = (time: number): void => {
    if (time - start > 1000 && !this.isMoving) {
      start = time;

      if (this.players.blue.active) {
        this.engine.decrementTimer('blue');
      }

      if (this.players.red.active && !this.isComputerOn) {
        this.engine.decrementTimer('red');
      }

      if (this.players.blue.timer === 0 || this.players.red.timer === 0) {
        // A player ran out of time, so the opponent wins
        const winner: CellType = this.players.blue.timer === 0 ? CellType.RedStatue : CellType.BlueStatue;

        renderGameOver.call(this, winner);

        if (this.animations.timers !== null) {
          cancelAnimationFrame(this.animations.timers);
        }

        return;
      }

      renderTimers.call(this);
    }

    this.animations.timers = requestAnimationFrame(animate);
  };

  this.animations.timers = requestAnimationFrame(animate);
}

export {
  animateCursor,
  animateItemFade,
  animateTimers,
};
