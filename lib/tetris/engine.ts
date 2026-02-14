import {
  Board,
  createEmptyBoard,
  checkCollision,
  lockPiece,
  clearLines,
  getGhostRow,
} from './board';
import {
  Piece,
  PieceType,
  createPiece,
  generateBag,
  rotateShapeCW,
} from './pieces';
import {
  INITIAL_DROP_INTERVAL,
  MIN_DROP_INTERVAL,
  SPEED_DECREASE_PER_LEVEL,
  LINES_PER_LEVEL,
  SCORE_TABLE,
  SOFT_DROP_SCORE,
  HARD_DROP_SCORE,
} from './constants';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type GamePhase = 'idle' | 'playing' | 'paused' | 'gameover';

export interface GameState {
  board: Board;
  currentPiece: Piece | null;
  nextPieces: PieceType[];
  heldPiece: PieceType | null;
  canHold: boolean;
  score: number;
  level: number;
  lines: number;
  phase: GamePhase;
  ghostRow: number;
  bag: PieceType[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export function createInitialState(): GameState {
  return {
    board: createEmptyBoard(),
    currentPiece: null,
    nextPieces: [],
    heldPiece: null,
    canHold: true,
    score: 0,
    level: 1,
    lines: 0,
    phase: 'idle',
    ghostRow: 0,
    bag: [],
  };
}

/** ms between gravity ticks for the given level */
export function getDropInterval(level: number): number {
  return Math.max(
    MIN_DROP_INTERVAL,
    INITIAL_DROP_INTERVAL - (level - 1) * SPEED_DECREASE_PER_LEVEL,
  );
}

// Fill the nextPieces queue from the 7-bag, return updated bag + queue + next type
function drawFromBag(state: GameState): {
  pieceType: PieceType;
  bag: PieceType[];
  nextPieces: PieceType[];
} {
  let bag = [...state.bag];
  let nextPieces = [...state.nextPieces];

  // Keep at least 4 upcoming pieces buffered
  while (nextPieces.length < 5) {
    if (bag.length === 0) bag = generateBag();
    nextPieces.push(bag.shift()!);
  }

  const pieceType = nextPieces.shift()!;

  // Refill one more so the queue stays full
  if (bag.length === 0) bag = generateBag();
  nextPieces.push(bag.shift()!);

  return { pieceType, bag, nextPieces };
}

function spawnPiece(state: GameState): GameState {
  const { pieceType, bag, nextPieces } = drawFromBag(state);
  const piece = createPiece(pieceType);

  if (checkCollision(state.board, piece)) {
    return {
      ...state,
      currentPiece: piece,
      nextPieces,
      bag,
      phase: 'gameover',
      ghostRow: piece.row,
    };
  }

  return {
    ...state,
    currentPiece: piece,
    nextPieces,
    bag,
    canHold: true,
    ghostRow: getGhostRow(state.board, piece),
  };
}

function lockAndSpawn(state: GameState): GameState {
  if (!state.currentPiece) return state;

  const board = lockPiece(state.board, state.currentPiece);
  const { board: clearedBoard, linesCleared } = clearLines(board);
  const lines = state.lines + linesCleared;
  const level = Math.floor(lines / LINES_PER_LEVEL) + 1;
  const score = state.score + SCORE_TABLE[linesCleared] * level;

  return spawnPiece({ ...state, board: clearedBoard, score, level, lines });
}

// ---------------------------------------------------------------------------
// SRS wall-kick tables  ([rowOffset, colOffset] in grid coords, row↓ positive)
// ---------------------------------------------------------------------------

const WALL_KICKS: Record<string, [number, number][]> = {
  '0>1': [[0,0],[0,-1],[-1,-1],[2,0],[2,-1]],
  '1>2': [[0,0],[0,1],[1,1],[-2,0],[-2,1]],
  '2>3': [[0,0],[0,1],[-1,1],[2,0],[2,1]],
  '3>0': [[0,0],[0,-1],[1,-1],[-2,0],[-2,-1]],
};

const I_WALL_KICKS: Record<string, [number, number][]> = {
  '0>1': [[0,0],[0,-2],[0,1],[1,-2],[-2,1]],
  '1>2': [[0,0],[0,-1],[0,2],[-2,-1],[1,2]],
  '2>3': [[0,0],[0,2],[0,-1],[-1,2],[2,-1]],
  '3>0': [[0,0],[0,1],[0,-2],[2,1],[-1,-2]],
};

// ---------------------------------------------------------------------------
// Public actions — each returns a new GameState
// ---------------------------------------------------------------------------

export function startGame(_state: GameState): GameState {
  return spawnPiece({ ...createInitialState(), phase: 'playing' });
}

export function tick(state: GameState): GameState {
  if (state.phase !== 'playing' || !state.currentPiece) return state;
  return moveDown(state);
}

export function moveLeft(state: GameState): GameState {
  if (state.phase !== 'playing' || !state.currentPiece) return state;
  if (!checkCollision(state.board, state.currentPiece, 0, -1)) {
    const piece = { ...state.currentPiece, col: state.currentPiece.col - 1 };
    return { ...state, currentPiece: piece, ghostRow: getGhostRow(state.board, piece) };
  }
  return state;
}

export function moveRight(state: GameState): GameState {
  if (state.phase !== 'playing' || !state.currentPiece) return state;
  if (!checkCollision(state.board, state.currentPiece, 0, 1)) {
    const piece = { ...state.currentPiece, col: state.currentPiece.col + 1 };
    return { ...state, currentPiece: piece, ghostRow: getGhostRow(state.board, piece) };
  }
  return state;
}

export function moveDown(state: GameState): GameState {
  if (state.phase !== 'playing' || !state.currentPiece) return state;
  if (!checkCollision(state.board, state.currentPiece, 1, 0)) {
    const piece = { ...state.currentPiece, row: state.currentPiece.row + 1 };
    return { ...state, currentPiece: piece };
  }
  return lockAndSpawn(state);
}

export function softDrop(state: GameState): GameState {
  if (state.phase !== 'playing' || !state.currentPiece) return state;
  if (!checkCollision(state.board, state.currentPiece, 1, 0)) {
    const piece = { ...state.currentPiece, row: state.currentPiece.row + 1 };
    return { ...state, currentPiece: piece, score: state.score + SOFT_DROP_SCORE };
  }
  return lockAndSpawn(state);
}

export function hardDrop(state: GameState): GameState {
  if (state.phase !== 'playing' || !state.currentPiece) return state;
  let dist = 0;
  while (!checkCollision(state.board, state.currentPiece, dist + 1, 0)) dist++;
  const piece = { ...state.currentPiece, row: state.currentPiece.row + dist };
  return lockAndSpawn({
    ...state,
    currentPiece: piece,
    score: state.score + dist * HARD_DROP_SCORE,
  });
}

export function rotate(state: GameState): GameState {
  if (state.phase !== 'playing' || !state.currentPiece) return state;
  if (state.currentPiece.type === 'O') return state;

  const piece = state.currentPiece;
  const newShape = rotateShapeCW(piece.shape);
  const newRotation = (piece.rotation + 1) % 4;
  const key = `${piece.rotation}>${newRotation}`;
  const kicks = piece.type === 'I' ? I_WALL_KICKS[key] : WALL_KICKS[key];
  if (!kicks) return state;

  for (const [rowOff, colOff] of kicks) {
    const test: Piece = {
      ...piece,
      shape: newShape,
      rotation: newRotation,
      row: piece.row + rowOff,
      col: piece.col + colOff,
    };
    if (!checkCollision(state.board, test)) {
      return {
        ...state,
        currentPiece: test,
        ghostRow: getGhostRow(state.board, test),
      };
    }
  }
  return state;
}

export function holdPiece(state: GameState): GameState {
  if (state.phase !== 'playing' || !state.currentPiece || !state.canHold) return state;

  const curType = state.currentPiece.type;

  if (state.heldPiece) {
    const piece = createPiece(state.heldPiece);
    if (checkCollision(state.board, piece)) return state;
    return {
      ...state,
      currentPiece: piece,
      heldPiece: curType,
      canHold: false,
      ghostRow: getGhostRow(state.board, piece),
    };
  }

  return spawnPiece({ ...state, heldPiece: curType, currentPiece: null, canHold: false });
}

export function togglePause(state: GameState): GameState {
  if (state.phase === 'playing') return { ...state, phase: 'paused' };
  if (state.phase === 'paused') return { ...state, phase: 'playing' };
  return state;
}
