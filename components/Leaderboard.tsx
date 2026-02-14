'use client';

import { useEffect, useState } from 'react';

interface Score {
  id: number;
  player_name: string;
  score: number;
  lines: number;
  level: number;
  created_at: string;
}

interface Props {
  refreshKey?: number; // bump to refetch
}

export default function Leaderboard({ refreshKey = 0 }: Props) {
  const [scores, setScores] = useState<Score[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch('/api/scores')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (!cancelled) setScores(data);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  return (
    <div className="w-full max-w-xs">
      <h3 className="mb-2 text-center text-[10px] tracking-widest text-yellow-400 uppercase">
        High Scores
      </h3>

      {loading ? (
        <p className="text-center text-[9px] text-cyan-600 animate-pulse">Loading…</p>
      ) : scores.length === 0 ? (
        <p className="text-center text-[9px] text-cyan-700">No scores yet</p>
      ) : (
        <table className="w-full text-[9px] text-cyan-300">
          <thead>
            <tr className="text-cyan-500 border-b border-cyan-900">
              <th className="px-1 py-0.5 text-left">#</th>
              <th className="px-1 py-0.5 text-left">Name</th>
              <th className="px-1 py-0.5 text-right">Score</th>
              <th className="px-1 py-0.5 text-right hidden sm:table-cell">Lvl</th>
            </tr>
          </thead>
          <tbody>
            {scores.slice(0, 10).map((s, i) => (
              <tr key={s.id} className="border-b border-cyan-950/60">
                <td className="px-1 py-0.5 text-yellow-500">{i + 1}</td>
                <td className="px-1 py-0.5 truncate max-w-[80px]">{s.player_name}</td>
                <td className="px-1 py-0.5 text-right font-mono">{s.score.toLocaleString()}</td>
                <td className="px-1 py-0.5 text-right hidden sm:table-cell">{s.level}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
