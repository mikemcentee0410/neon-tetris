# Neon Tetris

Retro 80s arcade Tetris with a neon aesthetic, online leaderboard, and mobile touch controls.

## Quick Start (Local)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The game is fully playable without a database — the leaderboard just shows "No scores yet."

## Controls

### Desktop

| Key         | Action         |
| ----------- | -------------- |
| Arrow Left  | Move left      |
| Arrow Right | Move right     |
| Arrow Down  | Soft drop      |
| Arrow Up    | Rotate CW      |
| Space       | Hard drop      |
| C / Shift   | Hold piece     |
| P / Escape  | Pause          |

### Mobile

On-screen D-pad and action buttons appear below the game board.

## Database Setup (Neon Postgres)

1. Go to [https://console.neon.tech](https://console.neon.tech) and create a new project/database.
2. Copy the connection string (starts with `postgresql://…`).
3. Paste it into `.env.local`:

```
DATABASE_URL=postgresql://user:pass@ep-xxx.region.aws.neon.tech/neondb?sslmode=require
```

4. Push the schema to your database:

```bash
npx drizzle-kit push
```

5. Restart the dev server. Scores will now persist to the leaderboard.

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import it in [https://vercel.com/new](https://vercel.com/new).
3. Add the `DATABASE_URL` environment variable in the Vercel dashboard.
4. Deploy — done!

## Tech Stack

- Next.js 14+ (App Router, TypeScript)
- HTML5 Canvas game rendering
- Tailwind CSS
- Drizzle ORM + Neon Postgres
- Press Start 2P pixel font
