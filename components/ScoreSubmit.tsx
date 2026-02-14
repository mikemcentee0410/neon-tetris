'use client';

import { useState } from 'react';

interface Props {
  score: number;
  lines: number;
  level: number;
  onSubmitted: () => void;
  onSkip: () => void;
}

export default function ScoreSubmit({ score, lines, level, onSubmitted, onSkip }: Props) {
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Enter a name');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName: trimmed, score, lines, level }),
      });
      if (!res.ok) throw new Error('Failed');
      onSubmitted();
    } catch {
      setError('Could not save score. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4 rounded-xl border border-cyan-500/30 bg-[#0d0d2b] p-6 shadow-lg shadow-cyan-500/10 max-w-[280px] w-full mx-4">
        <h2 className="text-sm text-red-400 tracking-widest uppercase neon-text-red">
          Game Over
        </h2>

        <div className="text-center space-y-1">
          <p className="text-2xl text-yellow-400 font-bold neon-text-yellow">
            {score.toLocaleString()}
          </p>
          <p className="text-[10px] text-cyan-500">
            Level {level} &middot; {lines} lines
          </p>
        </div>

        <input
          type="text"
          maxLength={16}
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          autoFocus
          className="w-full rounded border border-cyan-700/50 bg-black/60 px-3 py-2 text-center text-sm text-cyan-200 placeholder-cyan-800 outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40"
        />

        {error && <p className="text-[10px] text-red-500">{error}</p>}

        <div className="flex gap-3 w-full">
          <button
            onClick={onSkip}
            className="flex-1 rounded border border-cyan-800/40 px-3 py-2 text-[10px] text-cyan-600 uppercase tracking-wider hover:bg-cyan-950/40 transition-colors"
          >
            Skip
          </button>
          <button
            onClick={submit}
            disabled={submitting}
            className="flex-1 rounded bg-cyan-600 px-3 py-2 text-[10px] text-black uppercase tracking-wider font-bold hover:bg-cyan-400 transition-colors disabled:opacity-50"
          >
            {submitting ? '…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
