import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { scores } from '@/lib/db/schema';
import { desc } from 'drizzle-orm';

// ---------------------------------------------------------------------------
// In-memory fallback when DATABASE_URL is not set (dev convenience).
// Scores persist as long as the dev server is running.
// ---------------------------------------------------------------------------
interface MemScore {
  id: number;
  player_name: string;
  score: number;
  lines: number;
  level: number;
  created_at: string;
}

let memScores: MemScore[] = [];
let memNextId = 1;

// ---------------------------------------------------------------------------

/** GET /api/scores — top 50 scores */
export async function GET() {
  // Postgres path
  if (db) {
    try {
      const rows = await db
        .select()
        .from(scores)
        .orderBy(desc(scores.score))
        .limit(50);
      return NextResponse.json(rows);
    } catch (err) {
      console.error('Failed to fetch scores:', err);
      return NextResponse.json([], { status: 200 });
    }
  }

  // In-memory fallback
  const sorted = [...memScores].sort((a, b) => b.score - a.score).slice(0, 50);
  return NextResponse.json(sorted);
}

/** POST /api/scores — submit a new score */
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { playerName, score, lines, level } = body;

  // Validate
  if (
    typeof playerName !== 'string' ||
    playerName.trim().length === 0 ||
    playerName.length > 20
  ) {
    return NextResponse.json({ error: 'Invalid name' }, { status: 400 });
  }
  if (
    typeof score !== 'number' ||
    typeof lines !== 'number' ||
    typeof level !== 'number'
  ) {
    return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
  }

  // Postgres path
  if (db) {
    try {
      await db.insert(scores).values({
        playerName: playerName.trim(),
        score,
        lines,
        level,
      });
      return NextResponse.json({ ok: true }, { status: 201 });
    } catch (err) {
      console.error('Failed to insert score:', err);
      return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
  }

  // In-memory fallback
  memScores.push({
    id: memNextId++,
    player_name: playerName.trim(),
    score,
    lines,
    level,
    created_at: new Date().toISOString(),
  });
  return NextResponse.json({ ok: true }, { status: 201 });
}
