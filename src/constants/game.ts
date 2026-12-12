import { Cell, DifficultyLevel } from '../components/Game/types';

export const STORAGE_NAME = 'keibot';

export const DIFFICULTY_EASY = 1;
export const DIFFICULTY_NORMAL = 2;
export const DIFFICULTY_HARD = 3;

export const DIFFICULTY_LEVELS: DifficultyLevel[] = [
  {
    id: DIFFICULTY_EASY,
    name: 'Easy',
    depth: 1,
    topK: 4,
  },
  {
    id: DIFFICULTY_NORMAL,
    name: 'Normal',
    depth: 1,
    topK: 1,
  },
  {
    id: DIFFICULTY_HARD,
    name: 'Hard',
    depth: 3,
    topK: 1,
  },
];

export const CELL_SIZE_VMIN = 10;
export const DEFAULT_BOARD_SIZE = 8;
export const BEADS_COUNT = 10;
export const FADE_OUT_ANIMATION_SPEED = 0.2;
export const IDLE_MOVES_LIMIT = 8;

// Statues move like knights in chess: an L-shaped move
export const KNIGHT_MOVES: ReadonlyArray<Cell> = [
  { x: -1, y: -2 },
  { x: 1, y: -2 },
  { x: -2, y: -1 },
  { x: 2, y: -1 },
  { x: -2, y: 1 },
  { x: 2, y: 1 },
  { x: -1, y: 2 },
  { x: 1, y: 2 },
];

// A bead is placed in the cell between the moved statue and an enemy statue
// aligned at knight distance (one square in between)
export const BEAD_OFFSETS: ReadonlyArray<Cell> = [
  { x: -2, y: -2 },
  { x: 0, y: -2 },
  { x: 2, y: -2 },
  { x: -2, y: 0 },
  { x: 2, y: 0 },
  { x: -2, y: 2 },
  { x: 0, y: 2 },
  { x: 2, y: 2 },
];
