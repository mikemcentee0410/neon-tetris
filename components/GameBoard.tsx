'use client';

import { useRef, useEffect } from 'react';
import { GameState } from '@/lib/tetris/engine';
import { BOARD_WIDTH, BOARD_HEIGHT } from '@/lib/tetris/constants';
import { PIECE_COLORS, PIECE_GLOW_COLORS, PieceType } from '@/lib/tetris/pieces';

interface Props {
  gameState: GameState;
  cellSize: number;
}

function drawBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  glow: string,
) {
  const p = 1;
  const s = size - p * 2;

  ctx.shadowColor = glow;
  ctx.shadowBlur = 10;
  ctx.fillStyle = color;
  ctx.fillRect(x + p, y + p, s, s);
  ctx.shadowBlur = 0;

  // top-left highlight
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(x + p, y + p, s, 2);
  ctx.fillRect(x + p, y + p, 2, s);

  // bottom-right shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + p, y + p + s - 2, s, 2);
  ctx.fillRect(x + p + s - 2, y + p, 2, s);
}

export default function GameBoard({ gameState, cellSize }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const w = BOARD_WIDTH * cellSize;
  const h = BOARD_HEIGHT * cellSize;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(dpr, dpr);

    // Background
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, w, h);

    // Board border outline
    ctx.strokeStyle = 'rgba(0,245,255,0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, w - 2, h - 2);

    // Faint grid
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 0.5;
    for (let r = 0; r <= BOARD_HEIGHT; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * cellSize);
      ctx.lineTo(w, r * cellSize);
      ctx.stroke();
    }
    for (let c = 0; c <= BOARD_WIDTH; c++) {
      ctx.beginPath();
      ctx.moveTo(c * cellSize, 0);
      ctx.lineTo(c * cellSize, h);
      ctx.stroke();
    }

    // Locked blocks
    for (let r = 0; r < BOARD_HEIGHT; r++) {
      for (let c = 0; c < BOARD_WIDTH; c++) {
        const cell = gameState.board[r][c];
        if (cell) {
          drawBlock(ctx, c * cellSize, r * cellSize, cellSize, PIECE_COLORS[cell], PIECE_GLOW_COLORS[cell]);
        }
      }
    }

    const piece = gameState.currentPiece;

    // Ghost piece
    if (piece && gameState.phase === 'playing') {
      const { shape, col } = piece;
      const gr = gameState.ghostRow;
      ctx.globalAlpha = 0.25;
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          if (shape[r][c]) {
            drawBlock(
              ctx,
              (col + c) * cellSize,
              (gr + r) * cellSize,
              cellSize,
              PIECE_COLORS[piece.type],
              PIECE_GLOW_COLORS[piece.type],
            );
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    // Current piece
    if (piece && gameState.phase !== 'gameover') {
      const { shape, row, col, type } = piece;
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          if (shape[r][c]) {
            drawBlock(
              ctx,
              (col + c) * cellSize,
              (row + r) * cellSize,
              cellSize,
              PIECE_COLORS[type],
              PIECE_GLOW_COLORS[type],
            );
          }
        }
      }
    }
  }, [gameState, cellSize, w, h]);

  return (
    <canvas
      ref={canvasRef}
      className="block rounded-sm border-2 border-cyan-500/50 shadow-[0_0_15px_rgba(0,245,255,0.15)]"
      style={{ width: w, height: h, imageRendering: 'pixelated' }}
    />
  );
}
