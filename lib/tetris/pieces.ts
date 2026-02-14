export type PieceType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

export interface Piece {
  type: PieceType;
  shape: number[][];
  rotation: number; // 0-3
  row: number;
  col: number;
}

// Shapes defined as 2D arrays (1 = filled, 0 = empty)
export const SHAPES: Record<PieceType, number[][]> = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  O: [
    [1, 1],
    [1, 1],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
};

// Neon colors for each piece type
export const PIECE_COLORS: Record<PieceType, string> = {
  I: '#00f5ff', // Cyan
  O: '#ffff00', // Yellow
  T: '#ff00ff', // Magenta
  S: '#39ff14', // Lime green
  Z: '#ff073a', // Hot pink / red
  J: '#4d4dff', // Blue
  L: '#ff8800', // Orange
};

export const PIECE_GLOW_COLORS: Record<PieceType, string> = {
  I: '#00f5ff',
  O: '#ffff00',
  T: '#ff00ff',
  S: '#39ff14',
  Z: '#ff073a',
  J: '#6666ff',
  L: '#ffaa33',
};

export const PIECE_TYPES: PieceType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

/** Rotate a shape matrix 90° clockwise */
export function rotateShapeCW(shape: number[][]): number[][] {
  const size = shape.length;
  const rotated: number[][] = Array.from({ length: size }, () =>
    Array(size).fill(0),
  );
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      rotated[c][size - 1 - r] = shape[r][c];
    }
  }
  return rotated;
}

/** 7-bag randomiser: returns a shuffled copy of all 7 piece types */
export function generateBag(): PieceType[] {
  const bag = [...PIECE_TYPES];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

/** Create a new piece at the top-centre of the board */
export function createPiece(type: PieceType): Piece {
  const shape = SHAPES[type].map((row) => [...row]);
  const col = Math.floor((10 - shape[0].length) / 2);
  return { type, shape, rotation: 0, row: 0, col };
}
