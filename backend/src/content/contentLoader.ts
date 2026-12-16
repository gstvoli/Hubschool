import fs from 'node:fs';
import path from 'node:path';
import {
  LessonData,
  Level,
  ModuleData,
  TRACK_SLUGS,
  TrackData,
  TrackDataSchema,
  TrackProject,
  TrackSlug,
  validateTrackSemantics,
} from '../schemas/trackSchema.js';

export interface LessonLookup {
  track: TrackData;
  module: ModuleData;
  lesson: LessonData;
  prev: { id: string; title: string } | null;
  next: { id: string; title: string } | null;
}

export interface ProjectLookup {
  track: TrackData;
  project: TrackProject;
}

export interface SearchResultItem {
  type: 'lesson' | 'cheatsheet' | 'pitfall' | 'glossary' | 'exercise' | 'project';
  trackSlug: TrackSlug;
  trackName: string;
  title: string;
  excerpt: string;
  lessonId?: string;
  projectId?: string;
}

function buildExcerpt(text: string, queryLower: string, maxLen = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const idx = clean.toLowerCase().indexOf(queryLower);
  if (idx === -1) return `${clean.slice(0, maxLen - 3)}...`;
  const start = Math.max(0, idx - 40);
  const end = Math.min(clean.length, start + maxLen);
  const prefix = start > 0 ? '...' : '';
  const suffix = end < clean.length ? '...' : '';
  return `${prefix}${clean.slice(start, end)}${suffix}`;
}

export function loadTracksFromDirectory(contentDir: string): TrackData[] {
  const resolvedDir = path.resolve(process.cwd(), contentDir);
  if (!fs.existsSync(resolvedDir)) {
    throw new Error(`Diretório de conteúdo não encontrado: ${resolvedDir}`);
  }

  const tracks: TrackData[] = [];
  const parseErrors: string[] = [];

  for (const slug of TRACK_SLUGS) {
    const filePath = path.join(resolvedDir, `${slug}.json`);
    if (!fs.existsSync(filePath)) {
      parseErrors.push(`Arquivo ausente: ${filePath}`);
      continue;
    }

    let rawJson: unknown;
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      rawJson = JSON.parse(content);
    } catch (err) {
      parseErrors.push(
        `Erro de JSON em ${slug}.json: ${err instanceof Error ? err.message : String(err)}`
      );
      continue;
    }

    const parsed = TrackDataSchema.safeParse(rawJson);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        parseErrors.push(`[${slug}.json] ${issue.path.join('.') || '<root>'}: ${issue.message}`);
      }
      continue;
    }

    if (parsed.data.slug !== slug) {
      parseErrors.push(`[${slug}.json] slug esperado "${slug}", encontrado "${parsed.data.slug}"`);
      continue;
    }

    tracks.push(parsed.data);
  }

  if (parseErrors.length > 0) {
    throw new Error(`Falha ao validar arquivos de conteúdo:\n- ${parseErrors.join('\n- ')}`);
  }

  const semantic = validateTrackSemantics(tracks);
  if (!semantic.valid) {
    throw new Error(`Falha na validação semântica do conteúdo:\n- ${semantic.errors.join('\n- ')}`);
  }

  return tracks;
}

export class ContentStore {
  private readonly tracksBySlug = new Map<TrackSlug, TrackData>();
  private readonly sortedTracks: TrackData[];
  private readonly lessonLookupByKey = new Map<string, LessonLookup>();
  private readonly lessonMetaById = new Map<
    string,
    { trackSlug: TrackSlug; trackName: string; lessonTitle: string }
  >();
  private readonly exerciseKeySet = new Set<string>();
  private readonly projectLookupByKey = new Map<string, ProjectLookup>();
  private readonly allProjects: ProjectLookup[] = [];
  private readonly totalLessons: number;
  private readonly totalExercises: number;
  private readonly totalProjects: number;

  constructor(tracks: TrackData[]) {
    const validatedTracks = tracks.map((t) => TrackDataSchema.parse(t));
    const semantic = validateTrackSemantics(validatedTracks);
    if (!semantic.valid) {
      throw new Error(`Conteúdo inválido:\n- ${semantic.errors.join('\n- ')}`);
    }

    this.sortedTracks = [...validatedTracks].sort((a, b) => a.recommendedOrder - b.recommendedOrder);
    let lessonsCount = 0;
    let exercisesCount = 0;
    let projectsCount = 0;

    for (const track of this.sortedTracks) {
      this.tracksBySlug.set(track.slug, track);

      const flatLessons: Array<{ module: ModuleData; lesson: LessonData }> = [];
      for (const mod of track.modules) {
        for (const lesson of mod.lessons) {
          flatLessons.push({ module: mod, lesson });
          lessonsCount += 1;
          for (const ex of lesson.exercises) {
            exercisesCount += 1;
            this.exerciseKeySet.add(`${track.slug}:${lesson.id}:${ex.id}`);
          }
        }
      }

      for (let i = 0; i < flatLessons.length; i += 1) {
        const current = flatLessons[i];
        const prevItem = i > 0 ? flatLessons[i - 1] : null;
        const nextItem = i + 1 < flatLessons.length ? flatLessons[i + 1] : null;

        this.lessonLookupByKey.set(`${track.slug}:${current.lesson.id}`, {
          track,
          module: current.module,
          lesson: current.lesson,
          prev: prevItem ? { id: prevItem.lesson.id, title: prevItem.lesson.title } : null,
          next: nextItem ? { id: nextItem.lesson.id, title: nextItem.lesson.title } : null,
        });

        this.lessonMetaById.set(current.lesson.id, {
          trackSlug: track.slug,
          trackName: track.name,
          lessonTitle: current.lesson.title,
        });
      }

      for (const project of track.projects) {
        projectsCount += 1;
        const entry = { track, project };
        this.projectLookupByKey.set(`${track.slug}:${project.id}`, entry);
        this.allProjects.push(entry);
      }
    }

    this.totalLessons = lessonsCount;
    this.totalExercises = exercisesCount;
    this.totalProjects = projectsCount;
  }

  public getTracksSorted(): TrackData[] {
    return this.sortedTracks;
  }

  public getTrackBySlug(slug: string): TrackData | undefined {
    return this.tracksBySlug.get(slug as TrackSlug);
  }

  public getLesson(slug: string, lessonId: string): LessonLookup | undefined {
    return this.lessonLookupByKey.get(`${slug}:${lessonId}`);
  }

  public hasLessonInTrack(slug: string, lessonId: string): boolean {
    return this.lessonLookupByKey.has(`${slug}:${lessonId}`);
  }

  public hasExerciseInLesson(slug: string, lessonId: string, exerciseId: string): boolean {
    return this.exerciseKeySet.has(`${slug}:${lessonId}:${exerciseId}`);
  }

  public getProject(slug: string, projectIdOrSlug: string): ProjectLookup | undefined {
    const byId = this.projectLookupByKey.get(`${slug}:${projectIdOrSlug}`);
    if (byId) return byId;
    const track = this.getTrackBySlug(slug);
    if (!track) return undefined;
    const bySlug = track.projects.find((p) => p.slug === projectIdOrSlug);
    return bySlug ? { track, project: bySlug } : undefined;
  }

  public hasProjectInTrack(slug: string, projectId: string): boolean {
    return this.projectLookupByKey.has(`${slug}:${projectId}`);
  }

  public listProjects(filters?: {
    trackSlug?: TrackSlug;
    difficulty?: Level;
    tech?: string;
  }): ProjectLookup[] {
    const techLower = filters?.tech?.trim().toLowerCase();
    return this.allProjects.filter(({ track, project }) => {
      if (filters?.trackSlug && track.slug !== filters.trackSlug) return false;
      if (filters?.difficulty && project.difficulty !== filters.difficulty) return false;
      if (
        techLower &&
        !project.technologies.some((t) => t.toLowerCase().includes(techLower))
      ) {
        return false;
      }
      return true;
    });
  }

  public getLessonMeta(
    lessonId: string
  ): { trackSlug: TrackSlug; trackName: string; lessonTitle: string } | undefined {
    return this.lessonMetaById.get(lessonId);
  }

  public getTotals(): {
    tracksCount: number;
    lessonsCount: number;
    exercisesCount: number;
    projectsCount: number;
  } {
    return {
      tracksCount: this.sortedTracks.length,
      lessonsCount: this.totalLessons,
      exercisesCount: this.totalExercises,
      projectsCount: this.totalProjects,
    };
  }

  public search(query: string, trackFilter?: TrackSlug): SearchResultItem[] {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const tracks = trackFilter
      ? this.sortedTracks.filter((t) => t.slug === trackFilter)
      : this.sortedTracks;

    const results: SearchResultItem[] = [];

    for (const track of tracks) {
      for (const mod of track.modules) {
        for (const lesson of mod.lessons) {
          const haystack = [lesson.title, ...lesson.objectives, lesson.contentMarkdown]
            .join('\n')
            .toLowerCase();
          if (haystack.includes(q)) {
            const sourceText = lesson.title.toLowerCase().includes(q)
              ? `${lesson.title} — ${lesson.objectives.join('; ')}`
              : lesson.contentMarkdown;
            results.push({
              type: 'lesson',
              trackSlug: track.slug,
              trackName: track.name,
              title: lesson.title,
              excerpt: buildExcerpt(sourceText, q),
              lessonId: lesson.id,
            });
          }

          for (const ex of lesson.exercises) {
            const exHaystack = [ex.title, ex.prompt, ex.hint, ex.explanation ?? '']
              .join('\n')
              .toLowerCase();
            if (exHaystack.includes(q)) {
              results.push({
                type: 'exercise',
                trackSlug: track.slug,
                trackName: track.name,
                title: `${lesson.title} — Ex. ${ex.number}: ${ex.title}`,
                excerpt: buildExcerpt(ex.prompt, q),
                lessonId: lesson.id,
              });
            }
          }
        }
      }

      for (const project of track.projects) {
        const projHaystack = [
          project.title,
          project.tagline,
          project.overviewMarkdown,
          project.technologies.join(' '),
        ]
          .join('\n')
          .toLowerCase();
        if (projHaystack.includes(q)) {
          results.push({
            type: 'project',
            trackSlug: track.slug,
            trackName: track.name,
            title: project.title,
            excerpt: buildExcerpt(`${project.tagline} — ${project.overviewMarkdown}`, q),
            projectId: project.id,
          });
        }
      }

      for (const group of track.cheatsheet) {
        for (const item of group.items) {
          const haystack = `${group.category} ${item.label} ${item.snippet} ${item.note}`.toLowerCase();
          if (haystack.includes(q)) {
            results.push({
              type: 'cheatsheet',
              trackSlug: track.slug,
              trackName: track.name,
              title: `${group.category}: ${item.label}`,
              excerpt: buildExcerpt(`${item.note} (${item.snippet})`, q),
            });
          }
        }
      }

      for (const pitfall of track.commonPitfalls) {
        const haystack =
          `${pitfall.title} ${pitfall.explanation} ${pitfall.badExample} ${pitfall.goodExample}`.toLowerCase();
        if (haystack.includes(q)) {
          results.push({
            type: 'pitfall',
            trackSlug: track.slug,
            trackName: track.name,
            title: pitfall.title,
            excerpt: buildExcerpt(pitfall.explanation, q),
          });
        }
      }

      for (const entry of track.glossary) {
        const haystack = `${entry.term} ${entry.definition}`.toLowerCase();
        if (haystack.includes(q)) {
          results.push({
            type: 'glossary',
            trackSlug: track.slug,
            trackName: track.name,
            title: entry.term,
            excerpt: buildExcerpt(entry.definition, q),
          });
        }
      }
    }

    return results;
  }
}
