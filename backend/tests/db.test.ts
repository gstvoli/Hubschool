import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DbClient } from '../src/db/connection.js';
import { runMigrations } from '../src/db/migrations.js';

describe('DbClient & SQLite pragmas/migrations (v1 -> v2 -> v3)', () => {
  it('habilita foreign_keys e WAL em arquivo local e cria todas as tabelas v3', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hubschool-db-test-'));
    const dbFile = path.join(tmpDir, 'nested', 'test.db');

    const client = new DbClient(dbFile);
    try {
      const fk = client.db.prepare('PRAGMA foreign_keys;').get() as { foreign_keys: number };
      const wal = client.db.prepare('PRAGMA journal_mode;').get() as { journal_mode: string };

      expect(fk.foreign_keys).toBe(1);
      expect(wal.journal_mode.toLowerCase()).toBe('wal');
      expect(client.ping()).toBe(true);

      runMigrations(client);
      runMigrations(client);

      const tables = client.db
        .prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
        .all() as Array<{ name: string }>;
      const names = tables.map((t) => t.name);
      expect(names).toContain('lesson_progress');
      expect(names).toContain('study_notes');
      expect(names).toContain('bookmarks');
      expect(names).toContain('saved_snippets');
      expect(names).toContain('exercise_progress');
      expect(names).toContain('project_progress');
      expect(names).toContain('schema_migrations');

      // Verifica que python, local-python, arquitetura-software e arch-case são aceitos direto
      client.db
        .prepare(
          "INSERT INTO lesson_progress VALUES ('py-m1-01', 'python', 'concluido', 1, '2026-12-18T18:10:00.000Z')"
        )
        .run();
      client.db
        .prepare(
          "INSERT INTO saved_snippets VALUES ('snip-py', 'python', NULL, 'Python 01', 'local-python', '', '', 'print(1)', 1, '2026-12-18T18:10:00.000Z', '2026-12-18T18:10:00.000Z')"
        )
        .run();
      client.db
        .prepare(
          "INSERT INTO lesson_progress VALUES ('arch-m1-01', 'arquitetura-software', 'concluido', 1, '2026-12-16T18:10:00.000Z')"
        )
        .run();
      client.db
        .prepare(
          "INSERT INTO saved_snippets VALUES ('snip-arch', 'arquitetura-software', NULL, 'ADR 01', 'arch-case', '', '', '# ADR', 1, '2026-12-16T18:10:00.000Z', '2026-12-16T18:10:00.000Z')"
        )
        .run();
    } finally {
      client.close();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('migra automaticamente um banco v1 preservando dados até v3', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hubschool-v1-mig-'));
    const dbFile = path.join(tmpDir, 'v1.db');
    const client = new DbClient(dbFile);

    try {
      client.db.exec(`
        CREATE TABLE schema_migrations (
          version TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          applied_at TEXT NOT NULL
        );
        INSERT INTO schema_migrations (version, name, applied_at)
          VALUES ('001', 'initial_schema', '2026-12-15T18:00:00.000Z');

        CREATE TABLE lesson_progress (
          lesson_id TEXT PRIMARY KEY,
          track_slug TEXT NOT NULL CHECK (track_slug IN ('javascript', 'typescript', 'nodejs', 'php')),
          status TEXT NOT NULL DEFAULT 'nao_iniciado' CHECK (status IN ('nao_iniciado', 'em_andamento', 'concluido')),
          challenge_passed INTEGER NOT NULL DEFAULT 0 CHECK (challenge_passed IN (0, 1)),
          updated_at TEXT NOT NULL
        );
        INSERT INTO lesson_progress VALUES ('js-m1-01', 'javascript', 'concluido', 1, '2026-12-15T18:05:00.000Z');

        CREATE TABLE study_notes (
          lesson_id TEXT PRIMARY KEY,
          track_slug TEXT NOT NULL CHECK (track_slug IN ('javascript', 'typescript', 'nodejs', 'php')),
          content TEXT NOT NULL DEFAULT '',
          updated_at TEXT NOT NULL
        );
        INSERT INTO study_notes VALUES ('js-m1-01', 'javascript', 'Minha nota v1', '2026-12-15T18:06:00.000Z');

        CREATE TABLE bookmarks (
          lesson_id TEXT PRIMARY KEY,
          track_slug TEXT NOT NULL CHECK (track_slug IN ('javascript', 'typescript', 'nodejs', 'php')),
          created_at TEXT NOT NULL
        );
        INSERT INTO bookmarks VALUES ('js-m1-01', 'javascript', '2026-12-15T18:07:00.000Z');

        CREATE TABLE saved_snippets (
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
        INSERT INTO saved_snippets VALUES ('snip-v1', 'javascript', 'js-m1-01', 'Snippet V1', 'web-js', '', '', 'console.log(1);', 1, '2026-12-15T18:08:00.000Z', '2026-12-15T18:08:00.000Z');
      `);

      runMigrations(client);

      const prog = client.db
        .prepare("SELECT lesson_id, status, challenge_passed FROM lesson_progress WHERE lesson_id = 'js-m1-01'")
        .get() as { lesson_id: string; status: string; challenge_passed: number };
      expect(prog).toEqual({ lesson_id: 'js-m1-01', status: 'concluido', challenge_passed: 1 });

      client.db
        .prepare("INSERT INTO lesson_progress VALUES ('htmlcss-m1-01', 'html-css', 'em_andamento', 0, '2026-12-16T10:00:00.000Z')")
        .run();
      client.db
        .prepare("INSERT INTO lesson_progress VALUES ('arch-m1-01', 'arquitetura-software', 'em_andamento', 0, '2026-12-16T18:00:00.000Z')")
        .run();
      client.db
        .prepare("INSERT INTO saved_snippets VALUES ('snip-arch', 'arquitetura-software', NULL, 'ADR', 'arch-case', '', '', '# ADR', 0, '2026-12-16T18:00:00.000Z', '2026-12-16T18:00:00.000Z')")
        .run();
    } finally {
      client.close();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('migra automaticamente um banco v2 (002 -> 003) preservando todas as 6 tabelas e liberando arquitetura-software', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hubschool-v2-mig-'));
    const dbFile = path.join(tmpDir, 'v2.db');
    const client = new DbClient(dbFile);

    try {
      client.db.exec(`
        CREATE TABLE schema_migrations (
          version TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          applied_at TEXT NOT NULL
        );
        INSERT INTO schema_migrations VALUES ('001', 'initial_schema', '2026-12-15T18:00:00.000Z');
        INSERT INTO schema_migrations VALUES ('002', 'v2_html_css_exercises_projects', '2026-12-16T10:00:00.000Z');

        CREATE TABLE lesson_progress (
          lesson_id TEXT PRIMARY KEY,
          track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php')),
          status TEXT NOT NULL DEFAULT 'nao_iniciado' CHECK (status IN ('nao_iniciado', 'em_andamento', 'concluido')),
          challenge_passed INTEGER NOT NULL DEFAULT 0 CHECK (challenge_passed IN (0, 1)),
          updated_at TEXT NOT NULL
        );
        INSERT INTO lesson_progress VALUES ('htmlcss-m1-01', 'html-css', 'concluido', 1, '2026-12-16T10:05:00.000Z');

        CREATE TABLE study_notes (
          lesson_id TEXT PRIMARY KEY,
          track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php')),
          content TEXT NOT NULL DEFAULT '',
          updated_at TEXT NOT NULL
        );
        INSERT INTO study_notes VALUES ('htmlcss-m1-01', 'html-css', 'Nota v2', '2026-12-16T10:05:00.000Z');

        CREATE TABLE bookmarks (
          lesson_id TEXT PRIMARY KEY,
          track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php')),
          created_at TEXT NOT NULL
        );
        INSERT INTO bookmarks VALUES ('htmlcss-m1-01', 'html-css', '2026-12-16T10:05:00.000Z');

        CREATE TABLE saved_snippets (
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
        INSERT INTO saved_snippets VALUES ('snip-v2', 'html-css', NULL, 'Card v2', 'web-html-css', '<div></div>', '', '', 0, '2026-12-16T10:05:00.000Z', '2026-12-16T10:05:00.000Z');

        CREATE TABLE exercise_progress (
          exercise_id TEXT PRIMARY KEY,
          lesson_id TEXT NOT NULL,
          track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php')),
          completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
          selected_option INTEGER NULL,
          updated_at TEXT NOT NULL
        );
        INSERT INTO exercise_progress VALUES ('htmlcss-m1-01-ex01', 'htmlcss-m1-01', 'html-css', 1, 2, '2026-12-16T10:05:00.000Z');

        CREATE TABLE project_progress (
          project_id TEXT PRIMARY KEY,
          track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php')),
          status TEXT NOT NULL DEFAULT 'nao_iniciado' CHECK (status IN ('nao_iniciado', 'em_andamento', 'concluido')),
          completed_steps_json TEXT NOT NULL DEFAULT '[]',
          challenge_passed INTEGER NOT NULL DEFAULT 0 CHECK (challenge_passed IN (0, 1)),
          updated_at TEXT NOT NULL
        );
        INSERT INTO project_progress VALUES ('proj-html-css-01', 'html-css', 'em_andamento', '["step-1"]', 0, '2026-12-16T10:05:00.000Z');
      `);

      runMigrations(client);

      // Dados v2 preservados
      const ex = client.db
        .prepare("SELECT completed, selected_option FROM exercise_progress WHERE exercise_id = 'htmlcss-m1-01-ex01'")
        .get() as { completed: number; selected_option: number | null };
      expect(ex).toEqual({ completed: 1, selected_option: 2 });

      const proj = client.db
        .prepare("SELECT status, completed_steps_json FROM project_progress WHERE project_id = 'proj-html-css-01'")
        .get() as { status: string; completed_steps_json: string };
      expect(proj).toEqual({ status: 'em_andamento', completed_steps_json: '["step-1"]' });

      // Novos valores arquitetura-software e arch-case permitidos em todas as 6 tabelas
      client.db
        .prepare("INSERT INTO lesson_progress VALUES ('arch-m1-01', 'arquitetura-software', 'concluido', 1, '2026-12-16T18:15:00.000Z')")
        .run();
      client.db
        .prepare("INSERT INTO study_notes VALUES ('arch-m1-01', 'arquitetura-software', 'ADR note', '2026-12-16T18:15:00.000Z')")
        .run();
      client.db
        .prepare("INSERT INTO bookmarks VALUES ('arch-m1-01', 'arquitetura-software', '2026-12-16T18:15:00.000Z')")
        .run();
      client.db
        .prepare("INSERT INTO saved_snippets VALUES ('snip-v3', 'arquitetura-software', 'arch-m1-01', 'ADR', 'arch-case', '', '', '# ADR', 1, '2026-12-16T18:15:00.000Z', '2026-12-16T18:15:00.000Z')")
        .run();
      client.db
        .prepare("INSERT INTO exercise_progress VALUES ('arch-m1-01-ex01', 'arch-m1-01', 'arquitetura-software', 1, 0, '2026-12-16T18:15:00.000Z')")
        .run();
      client.db
        .prepare("INSERT INTO project_progress VALUES ('proj-arch-01', 'arquitetura-software', 'concluido', '[\"step-1\"]', 1, '2026-12-16T18:15:00.000Z')")
        .run();
    } finally {
      client.close();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
