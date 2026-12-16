import { DbClient } from '../db/connection.js';
import { ProjectStatus, TrackSlug } from '../schemas/trackSchema.js';
import { nowIso } from '../utils/common.js';

export interface ProjectProgressRecord {
  projectId: string;
  trackSlug: TrackSlug;
  status: ProjectStatus;
  completedStepIds: string[];
  challengePassed: boolean;
  updatedAt: string;
}

interface ProjectProgressRow {
  project_id: string;
  track_slug: TrackSlug;
  status: ProjectStatus;
  completed_steps_json: string;
  challenge_passed: number;
  updated_at: string;
}

function parseStepIds(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function mapRow(row: ProjectProgressRow): ProjectProgressRecord {
  return {
    projectId: row.project_id,
    trackSlug: row.track_slug,
    status: row.status,
    completedStepIds: parseStepIds(row.completed_steps_json),
    challengePassed: row.challenge_passed === 1,
    updatedAt: row.updated_at,
  };
}

export class ProjectsRepository {
  constructor(private readonly client: DbClient) {}

  public getByProject(projectId: string): ProjectProgressRecord | undefined {
    const row = this.client.db
      .prepare(
        `SELECT project_id, track_slug, status, completed_steps_json, challenge_passed, updated_at
         FROM project_progress WHERE project_id = ?`
      )
      .get(projectId) as ProjectProgressRow | undefined;
    return row ? mapRow(row) : undefined;
  }

  public listAll(): ProjectProgressRecord[] {
    const rows = this.client.db
      .prepare(
        `SELECT project_id, track_slug, status, completed_steps_json, challenge_passed, updated_at
         FROM project_progress`
      )
      .all() as unknown as ProjectProgressRow[];
    return rows.map(mapRow);
  }

  public listByTrack(trackSlug: TrackSlug): ProjectProgressRecord[] {
    const rows = this.client.db
      .prepare(
        `SELECT project_id, track_slug, status, completed_steps_json, challenge_passed, updated_at
         FROM project_progress WHERE track_slug = ?`
      )
      .all(trackSlug) as unknown as ProjectProgressRow[];
    return rows.map(mapRow);
  }

  public upsert(
    projectId: string,
    trackSlug: TrackSlug,
    status: ProjectStatus,
    completedStepIds?: string[],
    challengePassed?: boolean
  ): ProjectProgressRecord {
    const existing = this.getByProject(projectId);
    const nextSteps =
      completedStepIds !== undefined
        ? Array.from(new Set(completedStepIds))
        : existing
          ? existing.completedStepIds
          : [];
    const nextChallengePassed =
      challengePassed !== undefined
        ? challengePassed
        : existing
          ? existing.challengePassed
          : false;
    const updatedAt = nowIso();

    this.client.db
      .prepare(
        `INSERT INTO project_progress (project_id, track_slug, status, completed_steps_json, challenge_passed, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(project_id) DO UPDATE SET
           track_slug = excluded.track_slug,
           status = excluded.status,
           completed_steps_json = excluded.completed_steps_json,
           challenge_passed = excluded.challenge_passed,
           updated_at = excluded.updated_at`
      )
      .run(
        projectId,
        trackSlug,
        status,
        JSON.stringify(nextSteps),
        nextChallengePassed ? 1 : 0,
        updatedAt
      );

    return {
      projectId,
      trackSlug,
      status,
      completedStepIds: nextSteps,
      challengePassed: nextChallengePassed,
      updatedAt,
    };
  }
}
