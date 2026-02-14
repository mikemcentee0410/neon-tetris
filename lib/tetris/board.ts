import { BOARD_WIDTH, BOARD_HEIGHT } from './constants';
import { Piece, PieceType } from './pieces';

export type Cell = PieceType | null;
export type Board = Cell[][];

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_HEIGHT }, () =>
    Array<Cell>(BOARD_WIDTH).fill(null),
  );
}

/** Returns true if the piece (with optional offset) overlaps walls or locked blocks */
export function checkCollision(
  board: Board,
  piece: Piece,
  rowOffset = 0,
  colOffset = 0,
): boolean {
  const { shape, row, col } = piece;
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c]) {
        const nr = row + r + rowOffset;
        const nc = col + c + colOffset;
        if (nr < 0 || nr >= BOARD_HEIGHT || nc < 0 || nc >= BOARD_WIDTH) {
          return true;
        }
        if (board[nr][nc] !== null) {
          return true;
        }
      }
    }
  }
  return false;
}

/** Stamp the piece onto the board, returning a new board */
export function lockPiece(board: Board, piece: Piece): Board {
  const newBoard = board.map((row) => [...row]);
  const { shape, row, col, type } = piece;
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c]) {
        const br = row + r;
        const bc = col + c;
        if (br >= 0 && br < BOARD_HEIGHT && bc >= 0 && bc < BOARD_WIDTH) {
          newBoard[br][bc] = type;
        }
      }
    }
  }
  return newBoard;
}

/** Remove completed lines and return the new board + count */
export function clearLines(board: Board): { board: Board; linesCleared: number } {
  const remaining = board.filter((row) => row.some((cell) => cell === null));
  const linesCleared = BOARD_HEIGHT - remaining.length;
  while (remaining.length < BOARD_HEIGHT) {
    remaining.unshift(Array<Cell>(BOARD_WIDTH).fill(null));
  }
  return { board: remaining, linesCleared };
}

/** How far the piece can drop from its current position */
export function getGhostRow(board: Board, piece: Piece): number {
  let offset = 0;
  while (!checkCollision(board, piece, offset + 1, 0)) {
    offset++;
  }
  return piece.row + offset;
}
