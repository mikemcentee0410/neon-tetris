'use client';

import { useRef, useEffect } from 'react';
import { PieceType, SHAPES, PIECE_COLORS, PIECE_GLOW_COLORS } from '@/lib/tetris/pieces';

interface Props {
  pieceType: PieceType | null;
  label: string;
  cellSize?: number;
}

export default function PiecePreview({ pieceType, label, cellSize = 20 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = 4 * cellSize; // 4x4 grid max

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(10,10,26,0.6)';
    ctx.fillRect(0, 0, size, size);

    if (!pieceType) return;

    const shape = SHAPES[pieceType];
    const color = PIECE_COLORS[pieceType];
    const glow = PIECE_GLOW_COLORS[pieceType];

    // Centre the shape
    const rows = shape.length;
    const cols = shape[0].length;
    const oX = Math.floor((4 - cols) / 2) * cellSize;
    const oY = Math.floor((4 - rows) / 2) * cellSize;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (shape[r][c]) {
          const x = oX + c * cellSize;
          const y = oY + r * cellSize;
          const p = 1;
          const s = cellSize - p * 2;
          ctx.shadowColor = glow;
          ctx.shadowBlur = 6;
          ctx.fillStyle = color;
          ctx.fillRect(x + p, y + p, s, s);
          ctx.shadowBlur = 0;
          ctx.fillStyle = 'rgba(255,255,255,0.2)';
          ctx.fillRect(x + p, y + p, s, 2);
          ctx.fillRect(x + p, y + p, 2, s);
        }
      }
    }
  }, [pieceType, cellSize, size]);

  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-[10px] tracking-wider text-cyan-400 uppercase opacity-80">
        {label}
      </span>
      <canvas
        ref={canvasRef}
        className="rounded-sm border border-white/10"
        style={{ width: size, height: size }}
      />
    </div>
  );
}
