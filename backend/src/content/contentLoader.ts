import fs from 'node:fs';
import path from 'node:path';
import {
  LessonData,
  ModuleData,
  TRACK_SLUGS,
  TrackData,
  TrackDataSchema,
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

export interface SearchResultItem {
  type: 'lesson' | 'cheatsheet' | 'pitfall' | 'glossary';
  trackSlug: TrackSlug;
  trackName: string;
  title: string;
  excerpt: string;
  lessonId?: string;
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
  private readonly totalLessons: number;

  constructor(tracks: TrackData[]) {
    const validatedTracks = tracks.map((t) => TrackDataSchema.parse(t));
    const semantic = validateTrackSemantics(validatedTracks);
    if (!semantic.valid) {
      throw new Error(`Conteúdo inválido:\n- ${semantic.errors.join('\n- ')}`);
    }

    this.sortedTracks = [...validatedTracks].sort((a, b) => a.recommendedOrder - b.recommendedOrder);
    let count = 0;

    for (const track of this.sortedTracks) {
      this.tracksBySlug.set(track.slug, track);

      const flatLessons: Array<{ module: ModuleData; lesson: LessonData }> = [];
      for (const mod of track.modules) {
        for (const lesson of mod.lessons) {
          flatLessons.push({ module: mod, lesson });
          count += 1;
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
    }

    this.totalLessons = count;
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

  public getLessonMeta(lessonId: string): { trackSlug: TrackSlug; trackName: string; lessonTitle: string } | undefined {
    return this.lessonMetaById.get(lessonId);
  }

  public getTotals(): { tracksCount: number; lessonsCount: number } {
    return {
      tracksCount: this.sortedTracks.length,
      lessonsCount: this.totalLessons,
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
          const haystack = [lesson.title, ...lesson.objectives, lesson.contentMarkdown].join('\n').toLowerCase();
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
        const haystack = `${pitfall.title} ${pitfall.explanation} ${pitfall.badExample} ${pitfall.goodExample}`.toLowerCase();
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
