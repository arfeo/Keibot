import { renderPanel } from './panel';

import type { Game } from '../index';

function renderGameOver(this: Game, lastItemType: number): void {
  this.engine.endGame();

  this.cursor = [];

  renderPanel.call(this, lastItemType);
}

export { renderGameOver };
