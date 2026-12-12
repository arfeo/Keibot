import { BEADS_COUNT } from '../../constants/game';

import {
  CellType,
  GameState,
  Player,
  PlayerColor,
  ApplyMoveResult,
} from './types';

import {
  checkPossibleMoves,
  checkMoveToCell,
  checkUnderAttack,
  applyMove,
} from './actions';

export interface GameEngineConfig {
  boardSize: number;
  difficultyLevel: number;
  firstMove: PlayerColor;
  timer?: number;
}

export function createInitialState(config: GameEngineConfig): GameState {
  const { boardSize, difficultyLevel, firstMove, timer = 0 } = config;

  const boardMap: CellType[][] = [...new Array(boardSize)].map(
    (_: CellType[], index: number): CellType[] => {
      const row: CellType[] = new Array(boardSize).fill(CellType.Empty);

      // Always place initially four red statues in the top left corner of the game board
      if (index === 0 || index === 1) {
        row[0] = row[1] = CellType.RedStatue;
      }

      // Always place initially four blue statues in the bottom right corner of the game board
      if (index === boardSize - 2 || index === boardSize - 1) {
        row[boardSize - 2] = row[boardSize - 1] = CellType.BlueStatue;
      }

      return row;
    },
  );

  const createPlayer = (active: boolean): Player => ({
    captured: 0,
    beads: BEADS_COUNT,
    active,
    move: 0,
    lockedStatue: [],
    timer,
  });

  return {
    boardMap,
    lockedCell: [],
    players: {
      red: createPlayer(firstMove === 'red'),
      blue: createPlayer(firstMove === 'blue'),
    },
    idleMovesCounter: 0,
    isGameOver: false,
    difficultyLevel,
  };
}

export class GameEngine {
  private state: GameState;

  public constructor(config: GameEngineConfig) {
    this.state = createInitialState(config);
  }

  public getState(): GameState {
    return this.state;
  }

  public getPossibleMoves(x: number, y: number): number[][] | undefined {
    return checkPossibleMoves(this.state, x, y);
  }

  public canMoveTo(itemX: number, itemY: number, cellX: number, cellY: number): boolean {
    return checkMoveToCell(this.state, itemX, itemY, cellX, cellY);
  }

  public isUnderAttack(x: number, y: number): boolean {
    return checkUnderAttack(this.state, x, y);
  }

  public makeMove(itemX: number, itemY: number, cellX: number, cellY: number): ApplyMoveResult | null {
    const result = applyMove(this.state, itemX, itemY, cellX, cellY, this.state.difficultyLevel);

    if (result) {
      const [, newState] = result;

      this.state = newState;
    }

    return result;
  }

  public decrementTimer(color: PlayerColor): void {
    const player: Player = this.state.players[color];

    this.state = {
      ...this.state,
      players: {
        ...this.state.players,
        [color]: {
          ...player,
          timer: player.timer - 1,
        },
      },
    };
  }

  public endGame(): void {
    this.state = {
      ...this.state,
      isGameOver: true,
      players: {
        red: { ...this.state.players.red, active: false },
        blue: { ...this.state.players.blue, active: false },
      },
    };
  }
}
