import { ContentStore, SearchResultItem } from '../content/contentLoader.js';
import { Errors } from '../errors/AppError.js';
import { BookmarksRepository } from '../repositories/bookmarksRepo.js';
import { NotesRepository, StudyNoteRecord } from '../repositories/notesRepo.js';
import { LessonProgressRecord, ProgressRepository } from '../repositories/progressRepo.js';
import {
  CreateSnippetInput,
  SavedSnippetRecord,
  SnippetsRepository,
  UpdateSnippetInput,
} from '../repositories/snippetsRepo.js';
import { LessonStatus, TrackData, TrackSlug } from '../schemas/trackSchema.js';

export interface TrackSummary {
  slug: TrackSlug;
  name: string;
  tagline: string;
  versionFocus: string;
  executionMode: TrackData['executionMode'];
  recommendedOrder: number;
  modulesCount: number;
  lessonsCount: number;
  completedLessons: number;
  challengesPassed: number;
  progressPercent: number;
}

export class StudyService {
  constructor(
    private readonly content: ContentStore,
    private readonly progressRepo: ProgressRepository,
    private readonly notesRepo: NotesRepository,
    private readonly bookmarksRepo: BookmarksRepository,
    private readonly snippetsRepo: SnippetsRepository
  ) {}

  public getHealth() {
    const totals = this.content.getTotals();
    return {
      status: 'ok' as const,
      tracksCount: totals.tracksCount,
      lessonsCount: totals.lessonsCount,
      timestamp: new Date().toISOString(),
    };
  }

  public listTrackSummaries(): TrackSummary[] {
    const allProgress = this.progressRepo.listAll();
    const progressByLesson = new Map(allProgress.map((p) => [p.lessonId, p]));

    return this.content.getTracksSorted().map((track) => {
      let lessonsCount = 0;
      let completedLessons = 0;
      let challengesPassed = 0;

      for (const mod of track.modules) {
        for (const lesson of mod.lessons) {
          lessonsCount += 1;
          const p = progressByLesson.get(lesson.id);
          if (p?.status === 'concluido') completedLessons += 1;
          if (p?.challengePassed) challengesPassed += 1;
        }
      }

      const progressPercent = lessonsCount > 0 ? Math.round((completedLessons / lessonsCount) * 100) : 0;

      return {
        slug: track.slug,
        name: track.name,
        tagline: track.tagline,
        versionFocus: track.versionFocus,
        executionMode: track.executionMode,
        recommendedOrder: track.recommendedOrder,
        modulesCount: track.modules.length,
        lessonsCount,
        completedLessons,
        challengesPassed,
        progressPercent,
      };
    });
  }

  public getDashboard() {
    const tracks = this.listTrackSummaries();
    const totalsContent = this.content.getTotals();
    const completedLessons = tracks.reduce((acc, t) => acc + t.completedLessons, 0);
    const challengesPassed = tracks.reduce((acc, t) => acc + t.challengesPassed, 0);
    const savedSnippets = this.snippetsRepo.count();
    const allBookmarks = this.bookmarksRepo.listAll();

    const recentProgress = this.progressRepo
      .listRecent(10)
      .map((p) => {
        const meta = this.content.getLessonMeta(p.lessonId);
        if (!meta) return null;
        return {
          lessonId: p.lessonId,
          lessonTitle: meta.lessonTitle,
          trackSlug: meta.trackSlug,
          trackName: meta.trackName,
          status: p.status,
          challengePassed: p.challengePassed,
          updatedAt: p.updatedAt,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    const bookmarkedLessons = allBookmarks
      .map((b) => {
        const meta = this.content.getLessonMeta(b.lessonId);
        if (!meta) return null;
        return {
          lessonId: b.lessonId,
          lessonTitle: meta.lessonTitle,
          trackSlug: meta.trackSlug,
          trackName: meta.trackName,
          createdAt: b.createdAt,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    return {
      totals: {
        tracks: totalsContent.tracksCount,
        lessons: totalsContent.lessonsCount,
        completedLessons,
        challengesPassed,
        savedSnippets,
        bookmarks: bookmarkedLessons.length,
      },
      tracks,
      recentProgress,
      bookmarkedLessons,
    };
  }

  public getTrackDetail(slug: string) {
    const track = this.content.getTrackBySlug(slug);
    if (!track) {
      throw Errors.notFound('Trilha');
    }

    const progressMap = new Map(
      this.progressRepo.listByTrack(track.slug).map((p) => [p.lessonId, p])
    );
    const bookmarkSet = new Set(this.bookmarksRepo.listByTrack(track.slug).map((b) => b.lessonId));

    let lessonsCount = 0;
    let completedLessons = 0;
    let challengesPassed = 0;

    const modules = track.modules.map((mod) => ({
      id: mod.id,
      title: mod.title,
      level: mod.level,
      description: mod.description,
      lessons: mod.lessons.map((lesson) => {
        lessonsCount += 1;
        const p = progressMap.get(lesson.id);
        const status: LessonStatus = p?.status ?? 'nao_iniciado';
        const passed = p?.challengePassed ?? false;
        if (status === 'concluido') completedLessons += 1;
        if (passed) challengesPassed += 1;

        return {
          id: lesson.id,
          title: lesson.title,
          level: lesson.level,
          estimatedMinutes: lesson.estimatedMinutes,
          objectives: lesson.objectives,
          practiceMode: lesson.practice.mode,
          status,
          challengePassed: passed,
          isBookmarked: bookmarkSet.has(lesson.id),
        };
      }),
    }));

    const progressPercent = lessonsCount > 0 ? Math.round((completedLessons / lessonsCount) * 100) : 0;

    return {
      track: {
        slug: track.slug,
        name: track.name,
        tagline: track.tagline,
        versionFocus: track.versionFocus,
        executionMode: track.executionMode,
        recommendedOrder: track.recommendedOrder,
        overview: track.overview,
        roadmap: track.roadmap,
        localSetupGuide: track.localSetupGuide,
        cheatsheet: track.cheatsheet,
        commonPitfalls: track.commonPitfalls,
        glossary: track.glossary,
        modules,
      },
      stats: {
        lessonsCount,
        completedLessons,
        challengesPassed,
        progressPercent,
      },
    };
  }

  public getLessonDetail(slug: string, lessonId: string) {
    const found = this.content.getLesson(slug, lessonId);
    if (!found) {
      throw Errors.notFound('Aula');
    }

    const progress = this.progressRepo.getByLesson(lessonId);
    const note = this.notesRepo.getByLesson(lessonId);
    const isBookmarked = this.bookmarksRepo.isBookmarked(lessonId);

    return {
      track: {
        slug: found.track.slug,
        name: found.track.name,
        executionMode: found.track.executionMode,
      },
      module: {
        id: found.module.id,
        title: found.module.title,
      },
      lesson: found.lesson,
      userState: {
        status: progress?.status ?? ('nao_iniciado' as const),
        challengePassed: progress?.challengePassed ?? false,
        isBookmarked,
        note: note?.content ?? '',
        updatedAt: progress?.updatedAt ?? null,
      },
      navigation: {
        prev: found.prev,
        next: found.next,
      },
    };
  }

  public search(query: string, track?: TrackSlug): { query: string; results: SearchResultItem[] } {
    const trimmed = query.trim();
    return {
      query: trimmed,
      results: this.content.search(trimmed, track),
    };
  }

  public updateProgress(
    lessonId: string,
    trackSlug: TrackSlug,
    status: LessonStatus,
    challengePassed?: boolean
  ): LessonProgressRecord {
    if (!this.content.hasLessonInTrack(trackSlug, lessonId)) {
      throw Errors.notFound('Aula');
    }
    return this.progressRepo.upsert(lessonId, trackSlug, status, challengePassed);
  }

  public listNotes(trackSlug?: TrackSlug): StudyNoteRecord[] {
    return this.notesRepo.list(trackSlug);
  }

  public upsertNote(lessonId: string, trackSlug: TrackSlug, content: string): StudyNoteRecord {
    if (!this.content.hasLessonInTrack(trackSlug, lessonId)) {
      throw Errors.notFound('Aula');
    }
    return this.notesRepo.upsert(lessonId, trackSlug, content);
  }

  public addBookmark(lessonId: string, trackSlug: TrackSlug): { lessonId: string; isBookmarked: true } {
    if (!this.content.hasLessonInTrack(trackSlug, lessonId)) {
      throw Errors.notFound('Aula');
    }
    this.bookmarksRepo.add(lessonId, trackSlug);
    return { lessonId, isBookmarked: true };
  }

  public removeBookmark(lessonId: string): { lessonId: string; isBookmarked: false } {
    this.bookmarksRepo.remove(lessonId);
    return { lessonId, isBookmarked: false };
  }

  public listSnippets(trackSlug?: TrackSlug): SavedSnippetRecord[] {
    return this.snippetsRepo.list(trackSlug);
  }

  public createSnippet(input: CreateSnippetInput): SavedSnippetRecord {
    return this.snippetsRepo.create(input);
  }

  public updateSnippet(id: string, patch: UpdateSnippetInput): SavedSnippetRecord {
    const updated = this.snippetsRepo.update(id, patch);
    if (!updated) {
      throw Errors.notFound('Snippet');
    }
    return updated;
  }

  public deleteSnippet(id: string): { deleted: true; id: string } {
    const ok = this.snippetsRepo.delete(id);
    if (!ok) {
      throw Errors.notFound('Snippet');
    }
    return { deleted: true, id };
  }
}
