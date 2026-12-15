import { DbClient } from '../db/connection.js';
import { LessonStatus, TrackSlug } from '../schemas/trackSchema.js';
import { nowIso } from '../utils/common.js';

export interface LessonProgressRecord {
  lessonId: string;
  trackSlug: TrackSlug;
  status: LessonStatus;
  challengePassed: boolean;
  updatedAt: string;
}

interface ProgressRow {
  lesson_id: string;
  track_slug: TrackSlug;
  status: LessonStatus;
  challenge_passed: number;
  updated_at: string;
}

function mapRow(row: ProgressRow): LessonProgressRecord {
  return {
    lessonId: row.lesson_id,
    trackSlug: row.track_slug,
    status: row.status,
    challengePassed: row.challenge_passed === 1,
    updatedAt: row.updated_at,
  };
}

export class ProgressRepository {
  constructor(private readonly client: DbClient) {}

  public getByLesson(lessonId: string): LessonProgressRecord | undefined {
    const row = this.client.db
      .prepare('SELECT lesson_id, track_slug, status, challenge_passed, updated_at FROM lesson_progress WHERE lesson_id = ?')
      .get(lessonId) as ProgressRow | undefined;
    return row ? mapRow(row) : undefined;
  }

  public listAll(): LessonProgressRecord[] {
    const rows = this.client.db
      .prepare('SELECT lesson_id, track_slug, status, challenge_passed, updated_at FROM lesson_progress')
      .all() as unknown as ProgressRow[];
    return rows.map(mapRow);
  }

  public listByTrack(trackSlug: TrackSlug): LessonProgressRecord[] {
    const rows = this.client.db
      .prepare('SELECT lesson_id, track_slug, status, challenge_passed, updated_at FROM lesson_progress WHERE track_slug = ?')
      .all(trackSlug) as unknown as ProgressRow[];
    return rows.map(mapRow);
  }

  public listRecent(limit = 10): LessonProgressRecord[] {
    const rows = this.client.db
      .prepare(
        'SELECT lesson_id, track_slug, status, challenge_passed, updated_at FROM lesson_progress ORDER BY updated_at DESC LIMIT ?'
      )
      .all(limit) as unknown as ProgressRow[];
    return rows.map(mapRow);
  }

  public upsert(
    lessonId: string,
    trackSlug: TrackSlug,
    status: LessonStatus,
    challengePassed?: boolean
  ): LessonProgressRecord {
    const existing = this.getByLesson(lessonId);
    const nextChallengePassed =
      challengePassed !== undefined ? challengePassed : existing ? existing.challengePassed : false;
    const updatedAt = nowIso();

    this.client.db
      .prepare(
        `INSERT INTO lesson_progress (lesson_id, track_slug, status, challenge_passed, updated_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(lesson_id) DO UPDATE SET
           track_slug = excluded.track_slug,
           status = excluded.status,
           challenge_passed = excluded.challenge_passed,
           updated_at = excluded.updated_at`
      )
      .run(lessonId, trackSlug, status, nextChallengePassed ? 1 : 0, updatedAt);

    return {
      lessonId,
      trackSlug,
      status,
      challengePassed: nextChallengePassed,
      updatedAt,
    };
  }
}
