import { PageComponent } from '../../core/components';
import { Menu } from '../Menu';

import {
  CELL_SIZE_VMIN,
  DEFAULT_BOARD_SIZE,
  DIFFICULTY_EASY,
  STORAGE_NAME,
} from '../../constants/game';

import {
  renderGameWindow,
  sizeCanvases,
  renderGrid,
  renderMap,
  renderPanel,
  renderShield,
  renderPossibleMoves,
} from './render';
import { animateCursor, animateTimers } from './animations';
import { onBoardClick, onButtonClick } from './events';
import { aiMove } from './ai';
import { getCellSize } from '../../core/utils/game';

import { getStorageData } from '../../core/utils/storage';

import { GameEngine } from './engine';
import { CellType, Players } from './types';
import { ImageProps } from '../../core/components/types';

class Game extends PageComponent {
  public engine!: GameEngine;
  public cellSize!: number;
  public boardSize!: number;
  public boardCanvas!: HTMLCanvasElement;
  public itemCanvas!: HTMLCanvasElement;
  public cursorCanvas!: HTMLCanvasElement;
  public panelCanvas!: HTMLCanvasElement;
  public newGameButton!: HTMLButtonElement;
  public backToMenuButton!: HTMLButtonElement;
  public cursor!: number[];
  public isComputerOn!: boolean;
  public isShowMovesOn!: boolean;
  public timer!: number;
  public isMoving!: boolean;
  public resizeTimeout: number | null = null;

  public images!: {
    statueRed: ImageProps;
    statueBlue: ImageProps;
    shield: ImageProps;
  };

  public animations!: {
    cursor: number | null;
    timers: number | null;
  };

  // Game state is owned by the engine; the UI layer only reads it through these.
  public get boardMap(): CellType[][] {
    return this.engine.getState().boardMap;
  }

  public get players(): Players {
    return this.engine.getState().players;
  }

  public get lockedCell(): number[] {
    return this.engine.getState().lockedCell;
  }

  public get difficultyLevel(): number {
    return this.engine.getState().difficultyLevel;
  }

  public get idleMovesCounter(): number {
    return this.engine.getState().idleMovesCounter;
  }

  public get isGameOver(): boolean {
    return this.engine.getState().isGameOver;
  }

  public init(): void {
    const [
      storageBoardSize,
      storageFirstMove,
      storageDifficultyLevel,
      storageIsComputerOn,
      storageIsShowMovesOn,
      storageTimer,
    ] = getStorageData(STORAGE_NAME, [
      'boardSize',
      'firstMove',
      'difficultyLevel',
      'isComputerOn',
      'isShowMovesOn',
      'timer',
    ]);

    const root: HTMLElement | null = document.getElementById('root');

    if (!root) {
      throw new Error('Root element #root not found');
    }

    this.appRoot = root;
    this.appRoot.innerText = 'Loading...';

    this.cellSize = getCellSize(CELL_SIZE_VMIN);
    this.boardSize = storageBoardSize ?? DEFAULT_BOARD_SIZE;

    this.boardCanvas = document.createElement('canvas');
    this.itemCanvas = document.createElement('canvas');
    this.cursorCanvas = document.createElement('canvas');
    this.panelCanvas = document.createElement('canvas');

    this.newGameButton = document.createElement('button');
    this.backToMenuButton = document.createElement('button');

    this.images = {
      statueRed: {
        src: './static/statue_red.svg',
      },
      statueBlue: {
        src: './static/statue_blue.svg',
      },
      shield: {
        src: './static/shield.svg',
      },
    };

    this.cursor = [];

    this.eventHandlers = [
      {
        target: this.cursorCanvas,
        type: 'click',
        listener: onBoardClick.bind(this),
      },
      {
        target: this.newGameButton,
        type: 'click',
        listener: onButtonClick.bind(this, Game.bind(null)),
      },
      {
        target: this.backToMenuButton,
        type: 'click',
        listener: onButtonClick.bind(this, Menu.bind(null)),
      },
      {
        target: window,
        type: 'resize',
        listener: handleResize.bind(this),
      },
    ];

    this.isComputerOn = storageIsComputerOn ?? true;
    this.isShowMovesOn = storageIsShowMovesOn ?? true;
    this.timer = (storageTimer ?? 0) * 60;
    this.isMoving = false;

    this.engine = new GameEngine({
      boardSize: this.boardSize,
      difficultyLevel: storageDifficultyLevel ?? DIFFICULTY_EASY,
      firstMove: storageFirstMove === 1 ? 'red' : 'blue',
      timer: this.timer,
    });

    this.animations = {
      cursor: null,
      timers: null,
    };
  }

  public afterMount(): void {
    animateCursor.call(this);

    if (this.timer > 0) {
      animateTimers.call(this);
    }

    if (this.isComputerOn === true && this.players.red.active === true) {
      aiMove.call(this);
    }
  }

  public render(): HTMLElement {
    return renderGameWindow.call(this);
  }

  public beforeUnmount(): void {
    if (this.resizeTimeout !== null) {
      clearTimeout(this.resizeTimeout);
      this.resizeTimeout = null;
    }
  }
}

function redrawBoard(this: Game): void {
  sizeCanvases.call(this);
  renderGrid.call(this);
  renderMap.call(this);
  renderPanel.call(this);

  if (this.lockedCell.length > 0) {
    renderShield.call(this);
  }

  if (this.cursor.length > 0 && this.isShowMovesOn) {
    renderPossibleMoves.call(this, this.engine.getPossibleMoves(this.cursor[1], this.cursor[0]));
  }
}

function handleResize(this: Game): void {
  if (this.resizeTimeout !== null) {
    clearTimeout(this.resizeTimeout);
  }

  this.resizeTimeout = window.setTimeout((): void => {
    this.resizeTimeout = null;
    this.cellSize = getCellSize(CELL_SIZE_VMIN);
    redrawBoard.call(this);
  }, 150);
}

export { Game };
