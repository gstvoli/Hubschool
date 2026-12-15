import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DbClient } from '../src/db/connection.js';
import { runMigrations } from '../src/db/migrations.js';

describe('DbClient & SQLite pragmas/migrations', () => {
  it('habilita foreign_keys e WAL em arquivo local e executa migrations de forma idempotente', () => {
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
      expect(names).toContain('schema_migrations');
    } finally {
      client.close();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
