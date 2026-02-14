'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  GameState,
  createInitialState,
  startGame,
  tick,
  moveLeft,
  moveRight,
  softDrop,
  hardDrop,
  rotate,
  holdPiece,
  togglePause,
  getDropInterval,
} from '@/lib/tetris/engine';
import { CELL_SIZE } from '@/lib/tetris/constants';
import GameBoard from './GameBoard';
import PiecePreview from './PiecePreview';
import TouchControls from './TouchControls';
import Leaderboard from './Leaderboard';
import ScoreSubmit from './ScoreSubmit';

export default function TetrisGame() {
  const [gameState, setGameState] = useState<GameState>(createInitialState);
  const [showSubmit, setShowSubmit] = useState(false);
  const [leaderboardKey, setLeaderboardKey] = useState(0);
  const [cellSize, setCellSize] = useState(CELL_SIZE);
  const phaseRef = useRef(gameState.phase);

  // Keep phase ref current
  useEffect(() => {
    phaseRef.current = gameState.phase;
  }, [gameState.phase]);

  // Responsive cell size
  useEffect(() => {
    const calc = () => {
      const w = window.innerWidth;
      if (w < 640) {
        setCellSize(Math.floor(Math.min(w - 40, 300) / 10));
      } else {
        setCellSize(CELL_SIZE);
      }
    };
    calc();
    window.addEventListener('resize', calc);
    return () => window.removeEventListener('resize', calc);
  }, []);

  // Gravity loop
  useEffect(() => {
    if (gameState.phase !== 'playing') return;
    const interval = getDropInterval(gameState.level);
    const id = setInterval(() => setGameState((s) => tick(s)), interval);
    return () => clearInterval(id);
  }, [gameState.phase, gameState.level]);

  // Detect game over
  useEffect(() => {
    if (gameState.phase === 'gameover') setShowSubmit(true);
  }, [gameState.phase]);

  // Keyboard
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Allow typing in the score-submit input
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          setGameState((s) => moveLeft(s));
          break;
        case 'ArrowRight':
          e.preventDefault();
          setGameState((s) => moveRight(s));
          break;
        case 'ArrowDown':
          e.preventDefault();
          setGameState((s) => softDrop(s));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setGameState((s) => rotate(s));
          break;
        case ' ':
          e.preventDefault();
          if (phaseRef.current === 'idle') {
            setGameState((s) => startGame(s));
          } else {
            setGameState((s) => hardDrop(s));
          }
          break;
        case 'c':
        case 'C':
        case 'Shift':
          e.preventDefault();
          setGameState((s) => holdPiece(s));
          break;
        case 'p':
        case 'P':
        case 'Escape':
          e.preventDefault();
          setGameState((s) => togglePause(s));
          break;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Touch action helpers
  const tLeft = useCallback(() => setGameState((s) => moveLeft(s)), []);
  const tRight = useCallback(() => setGameState((s) => moveRight(s)), []);
  const tSoftDrop = useCallback(() => setGameState((s) => softDrop(s)), []);
  const tHardDrop = useCallback(() => setGameState((s) => hardDrop(s)), []);
  const tRotate = useCallback(() => setGameState((s) => rotate(s)), []);
  const tHold = useCallback(() => setGameState((s) => holdPiece(s)), []);

  const handleStart = useCallback(() => {
    setShowSubmit(false);
    setGameState((s) => startGame(s));
  }, []);

  const handleScoreSubmitted = useCallback(() => {
    setShowSubmit(false);
    setLeaderboardKey((k) => k + 1);
    setGameState(createInitialState);
  }, []);

  const handleSkip = useCallback(() => {
    setShowSubmit(false);
    setGameState(createInitialState);
  }, []);

  const { phase, score, level, lines, nextPieces, heldPiece } = gameState;

  return (
    <div className="flex flex-col items-center gap-3 select-none touch-none">
      {/* ── Title ── */}
      <h1 className="text-xl sm:text-2xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-yellow-400 neon-title">
        NEON TETRIS
      </h1>

      {/* ── Main area ── */}
      <div className="flex flex-col sm:flex-row items-start gap-4">
        {/* Mobile: hold + score row above board */}
        <div className="flex w-full items-center justify-between sm:hidden px-1 gap-2">
          <PiecePreview pieceType={heldPiece} label="Hold" cellSize={Math.floor(cellSize * 0.6)} />
          <div className="flex flex-col items-center text-[10px] text-cyan-400 gap-0.5">
            <span className="text-yellow-400 text-base font-bold neon-text-yellow">{score.toLocaleString()}</span>
            <span>Lvl {level} &middot; {lines} lines</span>
          </div>
          <PiecePreview pieceType={nextPieces[0] ?? null} label="Next" cellSize={Math.floor(cellSize * 0.6)} />
        </div>

        {/* Board + overlays */}
        <div className="relative">
          <GameBoard gameState={gameState} cellSize={cellSize} />

          {/* Idle overlay */}
          {phase === 'idle' && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/70 backdrop-blur-[2px] gap-4">
              <p className="text-sm text-cyan-300 tracking-widest animate-pulse uppercase">
                Press Start
              </p>
              <button
                onClick={handleStart}
                className="rounded-lg border border-cyan-500/50 bg-cyan-900/50 px-6 py-2 text-xs text-cyan-200 tracking-wider uppercase hover:bg-cyan-700/50 transition-colors"
              >
                Play
              </button>
              <p className="text-[9px] text-cyan-700 mt-1">
                Space / tap to start
              </p>
            </div>
          )}

          {/* Pause overlay */}
          {phase === 'paused' && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/70 backdrop-blur-[2px]">
              <p className="text-lg text-yellow-400 tracking-widest animate-pulse uppercase neon-text-yellow">
                Paused
              </p>
            </div>
          )}

          {/* Game-over / score submit */}
          {showSubmit && phase === 'gameover' && (
            <ScoreSubmit
              score={score}
              lines={lines}
              level={level}
              onSubmitted={handleScoreSubmitted}
              onSkip={handleSkip}
            />
          )}
        </div>

        {/* Desktop sidebar */}
        <div className="hidden sm:flex flex-col gap-4 min-w-[130px]">
          <PiecePreview pieceType={nextPieces[0] ?? null} label="Next" />
          <PiecePreview pieceType={heldPiece} label="Hold" />

          <div className="flex flex-col gap-2 mt-2 text-[10px] tracking-wider">
            <div className="flex flex-col items-center border border-cyan-900/30 rounded-lg p-2 bg-cyan-950/20">
              <span className="text-cyan-600 uppercase">Score</span>
              <span className="text-lg text-yellow-400 font-bold neon-text-yellow">
                {score.toLocaleString()}
              </span>
            </div>
            <div className="flex gap-2">
              <div className="flex-1 flex flex-col items-center border border-cyan-900/30 rounded-lg p-2 bg-cyan-950/20">
                <span className="text-cyan-600 uppercase">Level</span>
                <span className="text-sm text-cyan-300">{level}</span>
              </div>
              <div className="flex-1 flex flex-col items-center border border-cyan-900/30 rounded-lg p-2 bg-cyan-950/20">
                <span className="text-cyan-600 uppercase">Lines</span>
                <span className="text-sm text-cyan-300">{lines}</span>
              </div>
            </div>
          </div>

          <div className="mt-2">
            <Leaderboard refreshKey={leaderboardKey} />
          </div>
        </div>
      </div>

      {/* Mobile touch controls */}
      <TouchControls
        onLeft={tLeft}
        onRight={tRight}
        onSoftDrop={tSoftDrop}
        onHardDrop={tHardDrop}
        onRotate={tRotate}
        onHold={tHold}
      />

      {/* Mobile leaderboard (below controls) */}
      <div className="sm:hidden w-full flex justify-center mt-1">
        <Leaderboard refreshKey={leaderboardKey} />
      </div>

      {/* Controls hint (desktop) */}
      <p className="hidden sm:block text-[8px] text-cyan-800 tracking-wider mt-1">
        ← → Move &middot; ↑ Rotate &middot; ↓ Soft drop &middot; Space Hard drop &middot; C Hold &middot; P Pause
      </p>
    </div>
  );
}
