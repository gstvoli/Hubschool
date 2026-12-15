import { DbClient } from '../db/connection.js';
import { TrackSlug } from '../schemas/trackSchema.js';
import { nowIso } from '../utils/common.js';

export interface BookmarkRecord {
  lessonId: string;
  trackSlug: TrackSlug;
  createdAt: string;
}

interface BookmarkRow {
  lesson_id: string;
  track_slug: TrackSlug;
  created_at: string;
}

function mapRow(row: BookmarkRow): BookmarkRecord {
  return {
    lessonId: row.lesson_id,
    trackSlug: row.track_slug,
    createdAt: row.created_at,
  };
}

export class BookmarksRepository {
  constructor(private readonly client: DbClient) {}

  public add(lessonId: string, trackSlug: TrackSlug): BookmarkRecord {
    const existing = this.client.db
      .prepare('SELECT lesson_id, track_slug, created_at FROM bookmarks WHERE lesson_id = ?')
      .get(lessonId) as BookmarkRow | undefined;
    if (existing) {
      return mapRow(existing);
    }

    const createdAt = nowIso();
    this.client.db
      .prepare('INSERT INTO bookmarks (lesson_id, track_slug, created_at) VALUES (?, ?, ?)')
      .run(lessonId, trackSlug, createdAt);

    return {
      lessonId,
      trackSlug,
      createdAt,
    };
  }

  public remove(lessonId: string): void {
    this.client.db.prepare('DELETE FROM bookmarks WHERE lesson_id = ?').run(lessonId);
  }

  public isBookmarked(lessonId: string): boolean {
    const row = this.client.db
      .prepare('SELECT 1 AS found FROM bookmarks WHERE lesson_id = ?')
      .get(lessonId) as { found: number } | undefined;
    return row?.found === 1;
  }

  public listAll(): BookmarkRecord[] {
    const rows = this.client.db
      .prepare('SELECT lesson_id, track_slug, created_at FROM bookmarks ORDER BY created_at DESC')
      .all() as unknown as BookmarkRow[];
    return rows.map(mapRow);
  }

  public listByTrack(trackSlug: TrackSlug): BookmarkRecord[] {
    const rows = this.client.db
      .prepare(
        'SELECT lesson_id, track_slug, created_at FROM bookmarks WHERE track_slug = ? ORDER BY created_at DESC'
      )
      .all(trackSlug) as unknown as BookmarkRow[];
    return rows.map(mapRow);
  }
}
