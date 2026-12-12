import { renderGrid } from './grid';
import { renderMap } from './map';
import { renderPanel } from './panel';

import type { Game } from '../index';

function renderGameWindow(this: Game): HTMLElement {
  const gameWindow: HTMLElement = document.createElement('div');
  const boardGrid: HTMLElement = document.createElement('div');
  const boardPanel: HTMLElement = document.createElement('div');
  const panelButtons: HTMLElement = document.createElement('div');

  gameWindow.className = 'gameWindow';
  boardGrid.className = 'boardGrid';
  boardPanel.className = 'boardPanel';
  this.boardCanvas.className = '-board-canvas';
  this.itemCanvas.className = '-item-canvas';
  this.cursorCanvas.className = '-cursor-canvas';
  this.panelCanvas.className = '-panel-canvas';
  panelButtons.className = '-panel-buttons';
  this.newGameButton.className = '-button';
  this.backToMenuButton.className = '-button';

  sizeCanvases.call(this);

  this.newGameButton.innerText = 'New game';
  this.backToMenuButton.innerText = 'Back to menu';

  gameWindow.appendChild(boardGrid);
  boardGrid.appendChild(this.boardCanvas);
  boardGrid.appendChild(this.itemCanvas);
  boardGrid.appendChild(this.cursorCanvas);
  gameWindow.appendChild(boardPanel);
  boardPanel.appendChild(this.panelCanvas);
  boardPanel.appendChild(panelButtons);
  panelButtons.appendChild(this.newGameButton);
  panelButtons.appendChild(this.backToMenuButton);

  renderGrid.call(this);
  renderMap.call(this);
  renderPanel.call(this);

  return gameWindow;
}

function sizeCanvases(this: Game): void {
  const canvasSize: number = this.cellSize * this.boardSize;

  this.boardCanvas.width = this.itemCanvas.width = this.cursorCanvas.width = canvasSize;
  this.boardCanvas.height = this.itemCanvas.height = this.cursorCanvas.height = canvasSize;
  this.panelCanvas.width = this.cellSize * 4;
  this.panelCanvas.height = this.cellSize * 7;
}

export { renderGameWindow, sizeCanvases };
