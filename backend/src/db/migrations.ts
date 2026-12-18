import { DbClient } from './connection.js';
import { nowIso } from '../utils/common.js';

function applyMigration001(client: DbClient): void {
  client.db.exec(`
    CREATE TABLE IF NOT EXISTS lesson_progress (
      lesson_id TEXT PRIMARY KEY,
      track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php')),
      status TEXT NOT NULL DEFAULT 'nao_iniciado' CHECK (status IN ('nao_iniciado', 'em_andamento', 'concluido')),
      challenge_passed INTEGER NOT NULL DEFAULT 0 CHECK (challenge_passed IN (0, 1)),
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_lesson_progress_track
      ON lesson_progress (track_slug, status);

    CREATE TABLE IF NOT EXISTS study_notes (
      lesson_id TEXT PRIMARY KEY,
      track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php')),
      content TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_study_notes_track
      ON study_notes (track_slug);

    CREATE TABLE IF NOT EXISTS bookmarks (
      lesson_id TEXT PRIMARY KEY,
      track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php')),
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_bookmarks_track
      ON bookmarks (track_slug, created_at DESC);

    CREATE TABLE IF NOT EXISTS saved_snippets (
      id TEXT PRIMARY KEY,
      track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php')),
      lesson_id TEXT NULL,
      title TEXT NOT NULL,
      mode TEXT NOT NULL CHECK (mode IN ('web-html-css', 'web-js', 'web-ts', 'local-node', 'local-php')),
      html_code TEXT NOT NULL DEFAULT '',
      css_code TEXT NOT NULL DEFAULT '',
      main_code TEXT NOT NULL,
      is_favorite INTEGER NOT NULL DEFAULT 0 CHECK (is_favorite IN (0, 1)),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_saved_snippets_track
      ON saved_snippets (track_slug, updated_at DESC);
  `);
}

function applyMigration002(client: DbClient): void {
  const row = client.db
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'lesson_progress'")
    .get() as { sql: string } | undefined;

  if (row && !row.sql.includes("'html-css'")) {
    client.db.exec(`
      CREATE TABLE lesson_progress_v2 (
        lesson_id TEXT PRIMARY KEY,
        track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php')),
        status TEXT NOT NULL DEFAULT 'nao_iniciado' CHECK (status IN ('nao_iniciado', 'em_andamento', 'concluido')),
        challenge_passed INTEGER NOT NULL DEFAULT 0 CHECK (challenge_passed IN (0, 1)),
        updated_at TEXT NOT NULL
      );
      INSERT INTO lesson_progress_v2 (lesson_id, track_slug, status, challenge_passed, updated_at)
        SELECT lesson_id, track_slug, status, challenge_passed, updated_at FROM lesson_progress;
      DROP TABLE lesson_progress;
      ALTER TABLE lesson_progress_v2 RENAME TO lesson_progress;
      CREATE INDEX IF NOT EXISTS idx_lesson_progress_track
        ON lesson_progress (track_slug, status);

      CREATE TABLE study_notes_v2 (
        lesson_id TEXT PRIMARY KEY,
        track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php')),
        content TEXT NOT NULL DEFAULT '',
        updated_at TEXT NOT NULL
      );
      INSERT INTO study_notes_v2 (lesson_id, track_slug, content, updated_at)
        SELECT lesson_id, track_slug, content, updated_at FROM study_notes;
      DROP TABLE study_notes;
      ALTER TABLE study_notes_v2 RENAME TO study_notes;
      CREATE INDEX IF NOT EXISTS idx_study_notes_track
        ON study_notes (track_slug);

      CREATE TABLE bookmarks_v2 (
        lesson_id TEXT PRIMARY KEY,
        track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php')),
        created_at TEXT NOT NULL
      );
      INSERT INTO bookmarks_v2 (lesson_id, track_slug, created_at)
        SELECT lesson_id, track_slug, created_at FROM bookmarks;
      DROP TABLE bookmarks;
      ALTER TABLE bookmarks_v2 RENAME TO bookmarks;
      CREATE INDEX IF NOT EXISTS idx_bookmarks_track
        ON bookmarks (track_slug, created_at DESC);

      CREATE TABLE saved_snippets_v2 (
        id TEXT PRIMARY KEY,
        track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php')),
        lesson_id TEXT NULL,
        title TEXT NOT NULL,
        mode TEXT NOT NULL CHECK (mode IN ('web-html-css', 'web-js', 'web-ts', 'local-node', 'local-php')),
        html_code TEXT NOT NULL DEFAULT '',
        css_code TEXT NOT NULL DEFAULT '',
        main_code TEXT NOT NULL,
        is_favorite INTEGER NOT NULL DEFAULT 0 CHECK (is_favorite IN (0, 1)),
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      INSERT INTO saved_snippets_v2 (id, track_slug, lesson_id, title, mode, html_code, css_code, main_code, is_favorite, created_at, updated_at)
        SELECT id, track_slug, lesson_id, title, mode, html_code, css_code, main_code, is_favorite, created_at, updated_at FROM saved_snippets;
      DROP TABLE saved_snippets;
      ALTER TABLE saved_snippets_v2 RENAME TO saved_snippets;
      CREATE INDEX IF NOT EXISTS idx_saved_snippets_track
        ON saved_snippets (track_slug, updated_at DESC);
    `);
  }

  client.db.exec(`
    CREATE TABLE IF NOT EXISTS exercise_progress (
      exercise_id TEXT PRIMARY KEY,
      lesson_id TEXT NOT NULL,
      track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php')),
      completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
      selected_option INTEGER NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_exercise_progress_lesson
      ON exercise_progress (lesson_id, completed);

    CREATE INDEX IF NOT EXISTS idx_exercise_progress_track
      ON exercise_progress (track_slug, completed);

    CREATE TABLE IF NOT EXISTS project_progress (
      project_id TEXT PRIMARY KEY,
      track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php')),
      status TEXT NOT NULL DEFAULT 'nao_iniciado' CHECK (status IN ('nao_iniciado', 'em_andamento', 'concluido')),
      completed_steps_json TEXT NOT NULL DEFAULT '[]',
      challenge_passed INTEGER NOT NULL DEFAULT 0 CHECK (challenge_passed IN (0, 1)),
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_project_progress_track
      ON project_progress (track_slug, status);
  `);
}

function applyMigration003(client: DbClient): void {
  const row = client.db
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'lesson_progress'")
    .get() as { sql: string } | undefined;

  if (!row || row.sql.includes("'arquitetura-software'")) {
    return;
  }

  client.db.exec(`
    CREATE TABLE lesson_progress_v3 (
      lesson_id TEXT PRIMARY KEY,
      track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php', 'arquitetura-software')),
      status TEXT NOT NULL DEFAULT 'nao_iniciado' CHECK (status IN ('nao_iniciado', 'em_andamento', 'concluido')),
      challenge_passed INTEGER NOT NULL DEFAULT 0 CHECK (challenge_passed IN (0, 1)),
      updated_at TEXT NOT NULL
    );
    INSERT INTO lesson_progress_v3 (lesson_id, track_slug, status, challenge_passed, updated_at)
      SELECT lesson_id, track_slug, status, challenge_passed, updated_at FROM lesson_progress;
    DROP TABLE lesson_progress;
    ALTER TABLE lesson_progress_v3 RENAME TO lesson_progress;
    CREATE INDEX IF NOT EXISTS idx_lesson_progress_track
      ON lesson_progress (track_slug, status);

    CREATE TABLE study_notes_v3 (
      lesson_id TEXT PRIMARY KEY,
      track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php', 'arquitetura-software')),
      content TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );
    INSERT INTO study_notes_v3 (lesson_id, track_slug, content, updated_at)
      SELECT lesson_id, track_slug, content, updated_at FROM study_notes;
    DROP TABLE study_notes;
    ALTER TABLE study_notes_v3 RENAME TO study_notes;
    CREATE INDEX IF NOT EXISTS idx_study_notes_track
      ON study_notes (track_slug);

    CREATE TABLE bookmarks_v3 (
      lesson_id TEXT PRIMARY KEY,
      track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php', 'arquitetura-software')),
      created_at TEXT NOT NULL
    );
    INSERT INTO bookmarks_v3 (lesson_id, track_slug, created_at)
      SELECT lesson_id, track_slug, created_at FROM bookmarks;
    DROP TABLE bookmarks;
    ALTER TABLE bookmarks_v3 RENAME TO bookmarks;
    CREATE INDEX IF NOT EXISTS idx_bookmarks_track
      ON bookmarks (track_slug, created_at DESC);

    CREATE TABLE saved_snippets_v3 (
      id TEXT PRIMARY KEY,
      track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php', 'arquitetura-software')),
      lesson_id TEXT NULL,
      title TEXT NOT NULL,
      mode TEXT NOT NULL CHECK (mode IN ('web-html-css', 'web-js', 'web-ts', 'local-node', 'local-php', 'arch-case')),
      html_code TEXT NOT NULL DEFAULT '',
      css_code TEXT NOT NULL DEFAULT '',
      main_code TEXT NOT NULL,
      is_favorite INTEGER NOT NULL DEFAULT 0 CHECK (is_favorite IN (0, 1)),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    INSERT INTO saved_snippets_v3 (id, track_slug, lesson_id, title, mode, html_code, css_code, main_code, is_favorite, created_at, updated_at)
      SELECT id, track_slug, lesson_id, title, mode, html_code, css_code, main_code, is_favorite, created_at, updated_at FROM saved_snippets;
    DROP TABLE saved_snippets;
    ALTER TABLE saved_snippets_v3 RENAME TO saved_snippets;
    CREATE INDEX IF NOT EXISTS idx_saved_snippets_track
      ON saved_snippets (track_slug, updated_at DESC);

    CREATE TABLE exercise_progress_v3 (
      exercise_id TEXT PRIMARY KEY,
      lesson_id TEXT NOT NULL,
      track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php', 'arquitetura-software')),
      completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
      selected_option INTEGER NULL,
      updated_at TEXT NOT NULL
    );
    INSERT INTO exercise_progress_v3 (exercise_id, lesson_id, track_slug, completed, selected_option, updated_at)
      SELECT exercise_id, lesson_id, track_slug, completed, selected_option, updated_at FROM exercise_progress;
    DROP TABLE exercise_progress;
    ALTER TABLE exercise_progress_v3 RENAME TO exercise_progress;
    CREATE INDEX IF NOT EXISTS idx_exercise_progress_lesson
      ON exercise_progress (lesson_id, completed);
    CREATE INDEX IF NOT EXISTS idx_exercise_progress_track
      ON exercise_progress (track_slug, completed);

    CREATE TABLE project_progress_v3 (
      project_id TEXT PRIMARY KEY,
      track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php', 'arquitetura-software')),
      status TEXT NOT NULL DEFAULT 'nao_iniciado' CHECK (status IN ('nao_iniciado', 'em_andamento', 'concluido')),
      completed_steps_json TEXT NOT NULL DEFAULT '[]',
      challenge_passed INTEGER NOT NULL DEFAULT 0 CHECK (challenge_passed IN (0, 1)),
      updated_at TEXT NOT NULL
    );
    INSERT INTO project_progress_v3 (project_id, track_slug, status, completed_steps_json, challenge_passed, updated_at)
      SELECT project_id, track_slug, status, completed_steps_json, challenge_passed, updated_at FROM project_progress;
    DROP TABLE project_progress;
    ALTER TABLE project_progress_v3 RENAME TO project_progress;
    CREATE INDEX IF NOT EXISTS idx_project_progress_track
      ON project_progress (track_slug, status);
  `);
}

function applyMigration004(client: DbClient): void {
  const row = client.db
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'lesson_progress'")
    .get() as { sql: string } | undefined;

  if (!row || row.sql.includes("'python'")) {
    return;
  }

  client.db.exec(`
    CREATE TABLE lesson_progress_v4 (
      lesson_id TEXT PRIMARY KEY,
      track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php', 'python', 'arquitetura-software')),
      status TEXT NOT NULL DEFAULT 'nao_iniciado' CHECK (status IN ('nao_iniciado', 'em_andamento', 'concluido')),
      challenge_passed INTEGER NOT NULL DEFAULT 0 CHECK (challenge_passed IN (0, 1)),
      updated_at TEXT NOT NULL
    );
    INSERT INTO lesson_progress_v4 (lesson_id, track_slug, status, challenge_passed, updated_at)
      SELECT lesson_id, track_slug, status, challenge_passed, updated_at FROM lesson_progress;
    DROP TABLE lesson_progress;
    ALTER TABLE lesson_progress_v4 RENAME TO lesson_progress;
    CREATE INDEX IF NOT EXISTS idx_lesson_progress_track
      ON lesson_progress (track_slug, status);

    CREATE TABLE study_notes_v4 (
      lesson_id TEXT PRIMARY KEY,
      track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php', 'python', 'arquitetura-software')),
      content TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );
    INSERT INTO study_notes_v4 (lesson_id, track_slug, content, updated_at)
      SELECT lesson_id, track_slug, content, updated_at FROM study_notes;
    DROP TABLE study_notes;
    ALTER TABLE study_notes_v4 RENAME TO study_notes;
    CREATE INDEX IF NOT EXISTS idx_study_notes_track
      ON study_notes (track_slug);

    CREATE TABLE bookmarks_v4 (
      lesson_id TEXT PRIMARY KEY,
      track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php', 'python', 'arquitetura-software')),
      created_at TEXT NOT NULL
    );
    INSERT INTO bookmarks_v4 (lesson_id, track_slug, created_at)
      SELECT lesson_id, track_slug, created_at FROM bookmarks;
    DROP TABLE bookmarks;
    ALTER TABLE bookmarks_v4 RENAME TO bookmarks;
    CREATE INDEX IF NOT EXISTS idx_bookmarks_track
      ON bookmarks (track_slug, created_at DESC);

    CREATE TABLE saved_snippets_v4 (
      id TEXT PRIMARY KEY,
      track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php', 'python', 'arquitetura-software')),
      lesson_id TEXT NULL,
      title TEXT NOT NULL,
      mode TEXT NOT NULL CHECK (mode IN ('web-html-css', 'web-js', 'web-ts', 'local-node', 'local-php', 'local-python', 'arch-case')),
      html_code TEXT NOT NULL DEFAULT '',
      css_code TEXT NOT NULL DEFAULT '',
      main_code TEXT NOT NULL,
      is_favorite INTEGER NOT NULL DEFAULT 0 CHECK (is_favorite IN (0, 1)),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    INSERT INTO saved_snippets_v4 (id, track_slug, lesson_id, title, mode, html_code, css_code, main_code, is_favorite, created_at, updated_at)
      SELECT id, track_slug, lesson_id, title, mode, html_code, css_code, main_code, is_favorite, created_at, updated_at FROM saved_snippets;
    DROP TABLE saved_snippets;
    ALTER TABLE saved_snippets_v4 RENAME TO saved_snippets;
    CREATE INDEX IF NOT EXISTS idx_saved_snippets_track
      ON saved_snippets (track_slug, updated_at DESC);

    CREATE TABLE exercise_progress_v4 (
      exercise_id TEXT PRIMARY KEY,
      lesson_id TEXT NOT NULL,
      track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php', 'python', 'arquitetura-software')),
      completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
      selected_option INTEGER NULL,
      updated_at TEXT NOT NULL
    );
    INSERT INTO exercise_progress_v4 (exercise_id, lesson_id, track_slug, completed, selected_option, updated_at)
      SELECT exercise_id, lesson_id, track_slug, completed, selected_option, updated_at FROM exercise_progress;
    DROP TABLE exercise_progress;
    ALTER TABLE exercise_progress_v4 RENAME TO exercise_progress;
    CREATE INDEX IF NOT EXISTS idx_exercise_progress_lesson
      ON exercise_progress (lesson_id, completed);
    CREATE INDEX IF NOT EXISTS idx_exercise_progress_track
      ON exercise_progress (track_slug, completed);

    CREATE TABLE project_progress_v4 (
      project_id TEXT PRIMARY KEY,
      track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php', 'python', 'arquitetura-software')),
      status TEXT NOT NULL DEFAULT 'nao_iniciado' CHECK (status IN ('nao_iniciado', 'em_andamento', 'concluido')),
      completed_steps_json TEXT NOT NULL DEFAULT '[]',
      challenge_passed INTEGER NOT NULL DEFAULT 0 CHECK (challenge_passed IN (0, 1)),
      updated_at TEXT NOT NULL
    );
    INSERT INTO project_progress_v4 (project_id, track_slug, status, completed_steps_json, challenge_passed, updated_at)
      SELECT project_id, track_slug, status, completed_steps_json, challenge_passed, updated_at FROM project_progress;
    DROP TABLE project_progress;
    ALTER TABLE project_progress_v4 RENAME TO project_progress;
    CREATE INDEX IF NOT EXISTS idx_project_progress_track
      ON project_progress (track_slug, status);
  `);
}

interface Migration {
  version: string;
  name: string;
  apply: (client: DbClient) => void;
}

const MIGRATIONS: Migration[] = [
  { version: '001', name: 'initial_schema', apply: applyMigration001 },
  { version: '002', name: 'v2_html_css_exercises_projects', apply: applyMigration002 },
  { version: '003', name: 'v3_architecture_track', apply: applyMigration003 },
  { version: '004', name: 'v4_python_track', apply: applyMigration004 },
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
      migration.apply(client);
      client.db
        .prepare('INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)')
        .run(migration.version, migration.name, nowIso());
    });
  }
}
