import { renderPanel } from './panel';

import type { Game } from '../index';

function renderGameOver(this: Game, lastItemType: number): void {
  this.players = {
    red: {
      ...this.players.red,
      active: false,
    },
    blue: {
      ...this.players.blue,
      active: false,
    },
  };

  this.cursor = [];

  renderPanel.call(this, lastItemType);
}

export { renderGameOver };
