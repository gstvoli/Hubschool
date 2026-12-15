import { DbClient } from './connection.js';
import { nowIso } from '../utils/common.js';

interface Migration {
  version: string;
  name: string;
  sql: string;
}

const MIGRATIONS: Migration[] = [
  {
    version: '001',
    name: 'initial_schema',
    sql: `
      CREATE TABLE IF NOT EXISTS lesson_progress (
        lesson_id TEXT PRIMARY KEY,
        track_slug TEXT NOT NULL CHECK (track_slug IN ('javascript', 'typescript', 'nodejs', 'php')),
        status TEXT NOT NULL DEFAULT 'nao_iniciado' CHECK (status IN ('nao_iniciado', 'em_andamento', 'concluido')),
        challenge_passed INTEGER NOT NULL DEFAULT 0 CHECK (challenge_passed IN (0, 1)),
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_lesson_progress_track
        ON lesson_progress (track_slug, status);

      CREATE TABLE IF NOT EXISTS study_notes (
        lesson_id TEXT PRIMARY KEY,
        track_slug TEXT NOT NULL CHECK (track_slug IN ('javascript', 'typescript', 'nodejs', 'php')),
        content TEXT NOT NULL DEFAULT '',
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_study_notes_track
        ON study_notes (track_slug);

      CREATE TABLE IF NOT EXISTS bookmarks (
        lesson_id TEXT PRIMARY KEY,
        track_slug TEXT NOT NULL CHECK (track_slug IN ('javascript', 'typescript', 'nodejs', 'php')),
        created_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_bookmarks_track
        ON bookmarks (track_slug, created_at DESC);

      CREATE TABLE IF NOT EXISTS saved_snippets (
        id TEXT PRIMARY KEY,
        track_slug TEXT NOT NULL CHECK (track_slug IN ('javascript', 'typescript', 'nodejs', 'php')),
        lesson_id TEXT NULL,
        title TEXT NOT NULL,
        mode TEXT NOT NULL CHECK (mode IN ('web-js', 'web-ts', 'local-node', 'local-php')),
        html_code TEXT NOT NULL DEFAULT '',
        css_code TEXT NOT NULL DEFAULT '',
        main_code TEXT NOT NULL,
        is_favorite INTEGER NOT NULL DEFAULT 0 CHECK (is_favorite IN (0, 1)),
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_saved_snippets_track
        ON saved_snippets (track_slug, updated_at DESC);
    `,
  },
];

export function runMigrations(client: DbClient): void {
  client.db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL
    );
  `);

  const appliedRows = client.db
    .prepare('SELECT version FROM schema_migrations')
    .all() as Array<{ version: string }>;
  const applied = new Set(appliedRows.map((r) => r.version));

  for (const migration of MIGRATIONS) {
    if (applied.has(migration.version)) continue;
    client.transaction(() => {
      client.db.exec(migration.sql);
      client.db
        .prepare('INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)')
        .run(migration.version, migration.name, nowIso());
    });
  }
}
