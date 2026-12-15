import { DbClient } from '../db/connection.js';
import { PracticeMode, TrackSlug } from '../schemas/trackSchema.js';
import { newId, nowIso } from '../utils/common.js';

export interface SavedSnippetRecord {
  id: string;
  trackSlug: TrackSlug;
  lessonId: string | null;
  title: string;
  mode: PracticeMode;
  htmlCode: string;
  cssCode: string;
  mainCode: string;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSnippetInput {
  trackSlug: TrackSlug;
  lessonId?: string | null;
  title: string;
  mode: PracticeMode;
  htmlCode?: string;
  cssCode?: string;
  mainCode: string;
  isFavorite?: boolean;
}

export interface UpdateSnippetInput {
  trackSlug?: TrackSlug;
  lessonId?: string | null;
  title?: string;
  mode?: PracticeMode;
  htmlCode?: string;
  cssCode?: string;
  mainCode?: string;
  isFavorite?: boolean;
}

interface SnippetRow {
  id: string;
  track_slug: TrackSlug;
  lesson_id: string | null;
  title: string;
  mode: PracticeMode;
  html_code: string;
  css_code: string;
  main_code: string;
  is_favorite: number;
  created_at: string;
  updated_at: string;
}

function mapRow(row: SnippetRow): SavedSnippetRecord {
  return {
    id: row.id,
    trackSlug: row.track_slug,
    lessonId: row.lesson_id,
    title: row.title,
    mode: row.mode,
    htmlCode: row.html_code,
    cssCode: row.css_code,
    mainCode: row.main_code,
    isFavorite: row.is_favorite === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class SnippetsRepository {
  constructor(private readonly client: DbClient) {}

  public list(trackSlug?: TrackSlug): SavedSnippetRecord[] {
    if (trackSlug) {
      const rows = this.client.db
        .prepare(
          `SELECT id, track_slug, lesson_id, title, mode, html_code, css_code, main_code, is_favorite, created_at, updated_at
           FROM saved_snippets
           WHERE track_slug = ?
           ORDER BY is_favorite DESC, updated_at DESC`
        )
        .all(trackSlug) as unknown as SnippetRow[];
      return rows.map(mapRow);
    }

    const rows = this.client.db
      .prepare(
        `SELECT id, track_slug, lesson_id, title, mode, html_code, css_code, main_code, is_favorite, created_at, updated_at
         FROM saved_snippets
         ORDER BY is_favorite DESC, updated_at DESC`
      )
      .all() as unknown as SnippetRow[];
    return rows.map(mapRow);
  }

  public count(): number {
    const row = this.client.db
      .prepare('SELECT COUNT(*) AS total FROM saved_snippets')
      .get() as { total: number };
    return row.total;
  }

  public getById(id: string): SavedSnippetRecord | undefined {
    const row = this.client.db
      .prepare(
        `SELECT id, track_slug, lesson_id, title, mode, html_code, css_code, main_code, is_favorite, created_at, updated_at
         FROM saved_snippets WHERE id = ?`
      )
      .get(id) as SnippetRow | undefined;
    return row ? mapRow(row) : undefined;
  }

  public create(input: CreateSnippetInput): SavedSnippetRecord {
    const id = newId();
    const now = nowIso();
    const lessonId = input.lessonId ?? null;
    const htmlCode = input.htmlCode ?? '';
    const cssCode = input.cssCode ?? '';
    const isFavorite = input.isFavorite ?? false;

    this.client.db
      .prepare(
        `INSERT INTO saved_snippets (id, track_slug, lesson_id, title, mode, html_code, css_code, main_code, is_favorite, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        input.trackSlug,
        lessonId,
        input.title,
        input.mode,
        htmlCode,
        cssCode,
        input.mainCode,
        isFavorite ? 1 : 0,
        now,
        now
      );

    return {
      id,
      trackSlug: input.trackSlug,
      lessonId,
      title: input.title,
      mode: input.mode,
      htmlCode,
      cssCode,
      mainCode: input.mainCode,
      isFavorite,
      createdAt: now,
      updatedAt: now,
    };
  }

  public update(id: string, patch: UpdateSnippetInput): SavedSnippetRecord | undefined {
    const existing = this.getById(id);
    if (!existing) return undefined;

    const updatedAt = nowIso();
    const next: SavedSnippetRecord = {
      ...existing,
      trackSlug: patch.trackSlug ?? existing.trackSlug,
      lessonId: patch.lessonId !== undefined ? patch.lessonId : existing.lessonId,
      title: patch.title ?? existing.title,
      mode: patch.mode ?? existing.mode,
      htmlCode: patch.htmlCode ?? existing.htmlCode,
      cssCode: patch.cssCode ?? existing.cssCode,
      mainCode: patch.mainCode ?? existing.mainCode,
      isFavorite: patch.isFavorite ?? existing.isFavorite,
      updatedAt,
    };

    this.client.db
      .prepare(
        `UPDATE saved_snippets
         SET track_slug = ?, lesson_id = ?, title = ?, mode = ?, html_code = ?, css_code = ?, main_code = ?, is_favorite = ?, updated_at = ?
         WHERE id = ?`
      )
      .run(
        next.trackSlug,
        next.lessonId,
        next.title,
        next.mode,
        next.htmlCode,
        next.cssCode,
        next.mainCode,
        next.isFavorite ? 1 : 0,
        next.updatedAt,
        id
      );

    return next;
  }

  public delete(id: string): boolean {
    const result = this.client.db.prepare('DELETE FROM saved_snippets WHERE id = ?').run(id);
    return Number(result.changes) > 0;
  }
}
