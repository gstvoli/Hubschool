import { z } from 'zod';

export const TRACK_SLUGS = ['javascript', 'typescript', 'nodejs', 'php'] as const;
export const TrackSlugSchema = z.enum(TRACK_SLUGS);
export type TrackSlug = z.infer<typeof TrackSlugSchema>;

export const LevelSchema = z.enum(['iniciante', 'intermediario', 'avancado']);
export type Level = z.infer<typeof LevelSchema>;

export const ExecutionModeSchema = z.enum(['web-playground', 'local-lab']);
export type ExecutionMode = z.infer<typeof ExecutionModeSchema>;

export const PracticeModeSchema = z.enum(['web-js', 'web-ts', 'local-node', 'local-php']);
export type PracticeMode = z.infer<typeof PracticeModeSchema>;

export const CheckTypeSchema = z.enum(['output-includes', 'code-includes', 'code-regex', 'dom-selector']);
export type CheckType = z.infer<typeof CheckTypeSchema>;

export const LessonStatusSchema = z.enum(['nao_iniciado', 'em_andamento', 'concluido']);
export type LessonStatus = z.infer<typeof LessonStatusSchema>;

export const LocalLabSchema = z.object({
  prerequisites: z.array(z.string().min(1)).min(1),
  quickCreatePowerShell: z.string().min(1),
  quickCreateBash: z.string().min(1),
  runCommand: z.string().min(1),
  howToVerifyLocally: z.array(z.string().min(1)).min(1),
  troubleshooting: z.array(z.string().min(1)).min(1),
});

export const PracticeCheckSchema = z.object({
  id: z.string().min(1),
  description: z.string().min(1),
  type: CheckTypeSchema,
  target: z.string().min(1),
});

export const PracticeSchema = z.object({
  mode: PracticeModeSchema,
  title: z.string().min(1),
  instructions: z.string().min(1),
  files: z.object({
    filename: z.string().min(1),
    html: z.string().optional(),
    css: z.string().optional(),
    code: z.string().min(1),
  }),
  solutionCode: z.string().min(1),
  expectedConsoleOutput: z.array(z.string()),
  checks: z.array(PracticeCheckSchema).min(1),
  localLab: LocalLabSchema.optional(),
});

export const LessonSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  level: LevelSchema,
  estimatedMinutes: z.number().int().positive(),
  objectives: z.array(z.string().min(1)).min(1),
  contentMarkdown: z.string().min(1),
  keyTakeaways: z.array(z.string().min(1)).min(1),
  practice: PracticeSchema,
});

export const ModuleSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  level: LevelSchema,
  description: z.string().min(1),
  lessons: z.array(LessonSchema).min(1),
});

export const TrackDataSchema = z.object({
  slug: TrackSlugSchema,
  name: z.string().min(1),
  tagline: z.string().min(1),
  versionFocus: z.string().min(1),
  executionMode: ExecutionModeSchema,
  recommendedOrder: z.number().int().positive(),
  overview: z.object({
    summary: z.string().min(1),
    howItWorks: z.string().min(1),
    useCases: z.array(z.string().min(1)).min(1),
    whenNotToUse: z.array(z.string().min(1)).min(1),
    prerequisites: z.array(z.string().min(1)),
    ecosystem: z.object({
      packageManager: z.string().min(1),
      officialDocsUrl: z.string().url(),
      keyTools: z
        .array(
          z.object({
            name: z.string().min(1),
            category: z.string().min(1),
            description: z.string().min(1),
          })
        )
        .min(1),
    }),
  }),
  roadmap: z
    .array(
      z.object({
        level: LevelSchema,
        title: z.string().min(1),
        milestones: z.array(z.string().min(1)).min(1),
      })
    )
    .min(1),
  localSetupGuide: z.object({
    windows: z.array(z.string().min(1)).min(1),
    linuxMac: z.array(z.string().min(1)).min(1),
    verifyCommand: z.string().min(1),
    ideRecommendations: z.array(z.string().min(1)).min(1),
    commonSetupErrors: z
      .array(
        z.object({
          problem: z.string().min(1),
          fix: z.string().min(1),
        })
      )
      .min(1),
  }),
  cheatsheet: z
    .array(
      z.object({
        category: z.string().min(1),
        items: z
          .array(
            z.object({
              label: z.string().min(1),
              snippet: z.string().min(1),
              note: z.string().min(1),
            })
          )
          .min(1),
      })
    )
    .min(1),
  commonPitfalls: z
    .array(
      z.object({
        title: z.string().min(1),
        badExample: z.string().min(1),
        goodExample: z.string().min(1),
        explanation: z.string().min(1),
      })
    )
    .min(1),
  glossary: z
    .array(
      z.object({
        term: z.string().min(1),
        definition: z.string().min(1),
      })
    )
    .min(1),
  modules: z.array(ModuleSchema).min(1),
});

export type TrackData = z.infer<typeof TrackDataSchema>;
export type ModuleData = z.infer<typeof ModuleSchema>;
export type LessonData = z.infer<typeof LessonSchema>;

export interface ContentValidationResult {
  valid: boolean;
  errors: string[];
  tracksCount: number;
  lessonsCount: number;
}

export function validateTrackSemantics(tracks: TrackData[]): ContentValidationResult {
  const errors: string[] = [];
  const seenSlugs = new Set<string>();
  const seenLessonIds = new Set<string>();
  let lessonsCount = 0;

  for (const track of tracks) {
    if (seenSlugs.has(track.slug)) {
      errors.push(`Trilha duplicada: ${track.slug}`);
    }
    seenSlugs.add(track.slug);

    const seenModuleIds = new Set<string>();

    for (const mod of track.modules) {
      if (seenModuleIds.has(mod.id)) {
        errors.push(`[${track.slug}] ID de módulo duplicado: ${mod.id}`);
      }
      seenModuleIds.add(mod.id);

      for (const lesson of mod.lessons) {
        lessonsCount += 1;
        if (seenLessonIds.has(lesson.id)) {
          errors.push(`[${track.slug}] ID de aula duplicado globalmente: ${lesson.id}`);
        }
        seenLessonIds.add(lesson.id);

        const { practice } = lesson;

        if (track.executionMode === 'web-playground') {
          const expectedMode = track.slug === 'javascript' ? 'web-js' : track.slug === 'typescript' ? 'web-ts' : null;
          if (practice.mode !== 'web-js' && practice.mode !== 'web-ts') {
            errors.push(
              `[${track.slug}/${lesson.id}] Trilha web-playground exige practice.mode web-js/web-ts (recebido ${practice.mode})`
            );
          } else if (expectedMode && practice.mode !== expectedMode) {
            errors.push(
              `[${track.slug}/${lesson.id}] Trilha ${track.slug} deve usar practice.mode ${expectedMode} (recebido ${practice.mode})`
            );
          }
        }

        if (track.executionMode === 'local-lab') {
          const expectedMode = track.slug === 'nodejs' ? 'local-node' : track.slug === 'php' ? 'local-php' : null;
          if (practice.mode !== 'local-node' && practice.mode !== 'local-php') {
            errors.push(
              `[${track.slug}/${lesson.id}] Trilha local-lab exige practice.mode local-node/local-php (recebido ${practice.mode})`
            );
          } else if (expectedMode && practice.mode !== expectedMode) {
            errors.push(
              `[${track.slug}/${lesson.id}] Trilha ${track.slug} deve usar practice.mode ${expectedMode} (recebido ${practice.mode})`
            );
          }
          if (!practice.localLab) {
            errors.push(`[${track.slug}/${lesson.id}] Trilha local-lab exige practice.localLab preenchido`);
          }
        }

        const seenCheckIds = new Set<string>();
        for (const check of practice.checks) {
          if (seenCheckIds.has(check.id)) {
            errors.push(`[${track.slug}/${lesson.id}] ID de check duplicado: ${check.id}`);
          }
          seenCheckIds.add(check.id);

          if (
            track.executionMode === 'local-lab' &&
            check.type !== 'code-includes' &&
            check.type !== 'code-regex'
          ) {
            errors.push(
              `[${track.slug}/${lesson.id}] Check ${check.id} em local-lab deve ser code-includes ou code-regex (recebido ${check.type})`
            );
          }

          if (check.type === 'code-includes') {
            if (!practice.solutionCode.includes(check.target)) {
              errors.push(
                `[${track.slug}/${lesson.id}] Check ${check.id} (code-includes) falhou em solutionCode: trecho não encontrado -> ${JSON.stringify(check.target)}`
              );
            }
          } else if (check.type === 'code-regex') {
            try {
              const regex = new RegExp(check.target, 'm');
              if (!regex.test(practice.solutionCode)) {
                errors.push(
                  `[${track.slug}/${lesson.id}] Check ${check.id} (code-regex) não deu match em solutionCode -> /${check.target}/m`
                );
              }
            } catch (err) {
              errors.push(
                `[${track.slug}/${lesson.id}] Check ${check.id} possui regex inválida (${check.target}): ${err instanceof Error ? err.message : String(err)}`
              );
            }
          }
        }
      }
    }
  }

  for (const slug of TRACK_SLUGS) {
    if (!seenSlugs.has(slug)) {
      errors.push(`Trilha obrigatória ausente: ${slug}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    tracksCount: tracks.length,
    lessonsCount,
  };
}
