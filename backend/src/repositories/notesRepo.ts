import { DbClient } from '../db/connection.js';
import { TrackSlug } from '../schemas/trackSchema.js';
import { nowIso } from '../utils/common.js';

export interface StudyNoteRecord {
  lessonId: string;
  trackSlug: TrackSlug;
  content: string;
  updatedAt: string;
}

interface NoteRow {
  lesson_id: string;
  track_slug: TrackSlug;
  content: string;
  updated_at: string;
}

function mapRow(row: NoteRow): StudyNoteRecord {
  return {
    lessonId: row.lesson_id,
    trackSlug: row.track_slug,
    content: row.content,
    updatedAt: row.updated_at,
  };
}

export class NotesRepository {
  constructor(private readonly client: DbClient) {}

  public list(trackSlug?: TrackSlug): StudyNoteRecord[] {
    if (trackSlug) {
      const rows = this.client.db
        .prepare(
          'SELECT lesson_id, track_slug, content, updated_at FROM study_notes WHERE track_slug = ? ORDER BY updated_at DESC'
        )
        .all(trackSlug) as unknown as NoteRow[];
      return rows.map(mapRow);
    }

    const rows = this.client.db
      .prepare('SELECT lesson_id, track_slug, content, updated_at FROM study_notes ORDER BY updated_at DESC')
      .all() as unknown as NoteRow[];
    return rows.map(mapRow);
  }

  public getByLesson(lessonId: string): StudyNoteRecord | undefined {
    const row = this.client.db
      .prepare('SELECT lesson_id, track_slug, content, updated_at FROM study_notes WHERE lesson_id = ?')
      .get(lessonId) as NoteRow | undefined;
    return row ? mapRow(row) : undefined;
  }

  public upsert(lessonId: string, trackSlug: TrackSlug, content: string): StudyNoteRecord {
    const updatedAt = nowIso();
    this.client.db
      .prepare(
        `INSERT INTO study_notes (lesson_id, track_slug, content, updated_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(lesson_id) DO UPDATE SET
           track_slug = excluded.track_slug,
           content = excluded.content,
           updated_at = excluded.updated_at`
      )
      .run(lessonId, trackSlug, content, updatedAt);

    return {
      lessonId,
      trackSlug,
      content,
      updatedAt,
    };
  }
}
