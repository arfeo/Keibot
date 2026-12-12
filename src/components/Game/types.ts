export enum CellType {
  Empty = 0,
  RedStatue = 1,
  RedBead = 2,
  BlueStatue = 3,
  BlueBead = 4,
}

export type PlayerColor = 'red' | 'blue';

export interface Cell {
  x: number;
  y: number;
}

export interface Player {
  captured: number;
  beads: number;
  active: boolean;
  move: number;
  lockedStatue: number[];
  timer: number;
}

export interface Players {
  red: Player;
  blue: Player;
}

export interface GameState {
  boardMap: CellType[][];
  lockedCell: number[];
  players: Players;
  idleMovesCounter: number;
  isGameOver: boolean;
  difficultyLevel: number;
}

export type ApplyMoveResult = [number[][], GameState];

export interface DifficultyLevel {
  id: number;
  name: string;
  depth: number;
  // How many of the best-valued moves the AI picks from at random.
  // 1 means the AI always plays a best move; a larger value makes it
  // sometimes choose a suboptimal move, weakening its play.
  topK: number;
}

export interface GameEngineConfig {
  boardSize: number;
  difficultyLevel: number;
  firstMove: PlayerColor;
  timer?: number;
}
