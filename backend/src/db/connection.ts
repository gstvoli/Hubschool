import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export class DbClient {
  public readonly db: DatabaseSync;
  public readonly path: string;
  private txDepth = 0;

  constructor(databasePath: string) {
    this.path = databasePath;

    if (databasePath !== ':memory:') {
      const resolved = path.resolve(process.cwd(), databasePath);
      const dir = path.dirname(resolved);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      this.db = new DatabaseSync(resolved);
    } else {
      this.db = new DatabaseSync(':memory:');
    }

    this.db.exec('PRAGMA foreign_keys = ON;');
    this.db.exec('PRAGMA busy_timeout = 5000;');
    if (databasePath !== ':memory:') {
      this.db.exec('PRAGMA journal_mode = WAL;');
    }
  }

  public transaction<T>(fn: () => T): T {
    const isTopLevel = this.txDepth === 0;
    const spName = `sp_${this.txDepth}`;

    if (isTopLevel) {
      this.db.exec('BEGIN IMMEDIATE;');
    } else {
      this.db.exec(`SAVEPOINT ${spName};`);
    }

    this.txDepth += 1;
    try {
      const result = fn();
      this.txDepth -= 1;
      if (isTopLevel) {
        this.db.exec('COMMIT;');
      } else {
        this.db.exec(`RELEASE SAVEPOINT ${spName};`);
      }
      return result;
    } catch (err) {
      this.txDepth -= 1;
      if (isTopLevel) {
        try {
          this.db.exec('ROLLBACK;');
        } catch {
          // ignore rollback error if connection already rolled back
        }
      } else {
        try {
          this.db.exec(`ROLLBACK TO SAVEPOINT ${spName};`);
          this.db.exec(`RELEASE SAVEPOINT ${spName};`);
        } catch {
          // ignore
        }
      }
      throw err;
    }
  }

  public ping(): boolean {
    const row = this.db.prepare('SELECT 1 AS ok').get() as { ok: number } | undefined;
    return row?.ok === 1;
  }

  public close(): void {
    this.db.close();
  }
}
