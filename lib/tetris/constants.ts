export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;
export const CELL_SIZE = 30; // pixels per cell on desktop

export const INITIAL_DROP_INTERVAL = 1000; // ms between gravity ticks at level 1
export const MIN_DROP_INTERVAL = 100; // fastest possible gravity
export const SPEED_DECREASE_PER_LEVEL = 75; // ms faster per level
export const LINES_PER_LEVEL = 10;

// Points for clearing 0, 1, 2, 3, 4 lines (multiplied by level)
export const SCORE_TABLE = [0, 100, 300, 500, 800];
export const SOFT_DROP_SCORE = 1; // per cell
export const HARD_DROP_SCORE = 2; // per cell
