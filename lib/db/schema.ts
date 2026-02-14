import { pgTable, serial, varchar, integer, timestamp, index } from 'drizzle-orm/pg-core';

export const scores = pgTable(
  'scores',
  {
    id: serial('id').primaryKey(),
    playerName: varchar('player_name', { length: 20 }).notNull(),
    score: integer('score').notNull(),
    lines: integer('lines').notNull(),
    level: integer('level').notNull(),
    createdAt: timestamp('created_at').defaultNow(),
  },
  (table) => [
    index('idx_scores_score').on(table.score),
  ],
);
