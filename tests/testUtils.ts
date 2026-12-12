import { BEADS_COUNT } from '../src/constants/game';

import { CellType, GameState, Player, Players } from '../src/components/Game/types';

const CHAR_TO_CELL: Record<string, CellType> = {
  '.': CellType.Empty,
  R: CellType.RedStatue,
  r: CellType.RedBead,
  B: CellType.BlueStatue,
  b: CellType.BlueBead,
};

export function parseBoard(rows: string[]): CellType[][] {
  return rows.map((row: string): CellType[] => {
    return row.split('').map((char: string): CellType => {
      const cell: CellType | undefined = CHAR_TO_CELL[char];

      if (cell === undefined) {
        throw new Error(`Unknown board character: "${char}"`);
      }

      return cell;
    });
  });
}

export interface MakeStateOptions {
  difficultyLevel?: number;
  lockedCell?: number[];
  idleMovesCounter?: number;
  isGameOver?: boolean;
  red?: Partial<Player>;
  blue?: Partial<Player>;
}

export function makeGameState(board: CellType[][], options: MakeStateOptions = {}): GameState {
  const createPlayer = (active: boolean, overrides?: Partial<Player>): Player => ({
    captured: 0,
    beads: BEADS_COUNT,
    active,
    move: 0,
    lockedStatue: [],
    timer: 0,
    ...overrides,
  });

  const players: Players = {
    red: createPlayer(false, options.red),
    blue: createPlayer(true, options.blue),
  };

  return {
    boardMap: board,
    lockedCell: options.lockedCell ?? [],
    players,
    idleMovesCounter: options.idleMovesCounter ?? 0,
    isGameOver: options.isGameOver ?? false,
    difficultyLevel: options.difficultyLevel ?? 1,
  };
}
