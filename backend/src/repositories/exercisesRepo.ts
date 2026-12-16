import { DbClient } from '../db/connection.js';
import { TrackSlug } from '../schemas/trackSchema.js';
import { nowIso } from '../utils/common.js';

export interface ExerciseProgressRecord {
  exerciseId: string;
  lessonId: string;
  trackSlug: TrackSlug;
  completed: boolean;
  selectedOption: number | null;
  updatedAt: string;
}

interface ExerciseProgressRow {
  exercise_id: string;
  lesson_id: string;
  track_slug: TrackSlug;
  completed: number;
  selected_option: number | null;
  updated_at: string;
}

function mapRow(row: ExerciseProgressRow): ExerciseProgressRecord {
  return {
    exerciseId: row.exercise_id,
    lessonId: row.lesson_id,
    trackSlug: row.track_slug,
    completed: row.completed === 1,
    selectedOption: row.selected_option,
    updatedAt: row.updated_at,
  };
}

export class ExercisesRepository {
  constructor(private readonly client: DbClient) {}

  public getByExercise(exerciseId: string): ExerciseProgressRecord | undefined {
    const row = this.client.db
      .prepare(
        `SELECT exercise_id, lesson_id, track_slug, completed, selected_option, updated_at
         FROM exercise_progress WHERE exercise_id = ?`
      )
      .get(exerciseId) as ExerciseProgressRow | undefined;
    return row ? mapRow(row) : undefined;
  }

  public listAll(): ExerciseProgressRecord[] {
    const rows = this.client.db
      .prepare(
        `SELECT exercise_id, lesson_id, track_slug, completed, selected_option, updated_at
         FROM exercise_progress`
      )
      .all() as unknown as ExerciseProgressRow[];
    return rows.map(mapRow);
  }

  public listByTrack(trackSlug: TrackSlug): ExerciseProgressRecord[] {
    const rows = this.client.db
      .prepare(
        `SELECT exercise_id, lesson_id, track_slug, completed, selected_option, updated_at
         FROM exercise_progress WHERE track_slug = ?`
      )
      .all(trackSlug) as unknown as ExerciseProgressRow[];
    return rows.map(mapRow);
  }

  public listByLesson(lessonId: string): ExerciseProgressRecord[] {
    const rows = this.client.db
      .prepare(
        `SELECT exercise_id, lesson_id, track_slug, completed, selected_option, updated_at
         FROM exercise_progress WHERE lesson_id = ?`
      )
      .all(lessonId) as unknown as ExerciseProgressRow[];
    return rows.map(mapRow);
  }

  public upsert(
    exerciseId: string,
    lessonId: string,
    trackSlug: TrackSlug,
    completed: boolean,
    selectedOption?: number | null
  ): ExerciseProgressRecord {
    const existing = this.getByExercise(exerciseId);
    const nextOption =
      selectedOption !== undefined ? selectedOption : existing ? existing.selectedOption : null;
    const updatedAt = nowIso();

    this.client.db
      .prepare(
        `INSERT INTO exercise_progress (exercise_id, lesson_id, track_slug, completed, selected_option, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(exercise_id) DO UPDATE SET
           lesson_id = excluded.lesson_id,
           track_slug = excluded.track_slug,
           completed = excluded.completed,
           selected_option = excluded.selected_option,
           updated_at = excluded.updated_at`
      )
      .run(exerciseId, lessonId, trackSlug, completed ? 1 : 0, nextOption, updatedAt);

    return {
      exerciseId,
      lessonId,
      trackSlug,
      completed,
      selectedOption: nextOption,
      updatedAt,
    };
  }
}
