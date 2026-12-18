import { z } from 'zod';

export const TRACK_SLUGS = [
  'html-css',
  'javascript',
  'typescript',
  'nodejs',
  'php',
  'python',
  'arquitetura-software',
] as const;
export const TrackSlugSchema = z.enum(TRACK_SLUGS);
export type TrackSlug = z.infer<typeof TrackSlugSchema>;

export const TrackCategorySchema = z.enum(['desenvolvimento', 'arquitetura']);
export type TrackCategory = z.infer<typeof TrackCategorySchema>;

export const LevelSchema = z.enum(['iniciante', 'intermediario', 'avancado']);
export type Level = z.infer<typeof LevelSchema>;

export const ExecutionModeSchema = z.enum([
  'web-playground',
  'local-lab',
  'architecture-studio',
]);
export type ExecutionMode = z.infer<typeof ExecutionModeSchema>;

export const PracticeModeSchema = z.enum([
  'web-html-css',
  'web-js',
  'web-ts',
  'local-node',
  'local-php',
  'local-python',
  'arch-case',
]);
export type PracticeMode = z.infer<typeof PracticeModeSchema>;

export const CheckTypeSchema = z.enum([
  'output-includes',
  'code-includes',
  'code-regex',
  'dom-selector',
]);
export type CheckType = z.infer<typeof CheckTypeSchema>;

export const LessonStatusSchema = z.enum(['nao_iniciado', 'em_andamento', 'concluido']);
export type LessonStatus = z.infer<typeof LessonStatusSchema>;

export const ProjectStatusSchema = z.enum(['nao_iniciado', 'em_andamento', 'concluido']);
export type ProjectStatus = z.infer<typeof ProjectStatusSchema>;

export const ReferenceSchema = z.object({
  title: z.string().min(1),
  url: z.string().url(),
});
export type ReferenceItem = z.infer<typeof ReferenceSchema>;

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
export type PracticeCheck = z.infer<typeof PracticeCheckSchema>;

export const PracticeSchema = z.object({
  mode: PracticeModeSchema,
  title: z.string().min(1),
  instructions: z.string().min(1),
  files: z.object({
    filename: z.string().min(1),
    html: z.string().optional(),
    css: z.string().optional(),
    code: z.string(),
  }),
  solutionHtml: z.string().optional(),
  solutionCss: z.string().optional(),
  solutionCode: z.string(),
  expectedConsoleOutput: z.array(z.string()),
  checks: z.array(PracticeCheckSchema).min(1),
  localLab: LocalLabSchema.optional(),
});
export type PracticeData = z.infer<typeof PracticeSchema>;

export const LessonExerciseSchema = z.object({
  id: z.string().min(1),
  number: z.number().int().positive(),
  title: z.string().min(1),
  difficulty: LevelSchema,
  kind: z.enum(['code', 'quiz']),
  prompt: z.string().min(1),
  hint: z.string().min(1),
  starterFiles: z
    .object({
      html: z.string().optional(),
      css: z.string().optional(),
      code: z.string(),
    })
    .optional(),
  solutionHtml: z.string().optional(),
  solutionCss: z.string().optional(),
  solutionCode: z.string().optional(),
  checks: z.array(PracticeCheckSchema).optional(),
  options: z.array(z.string().min(1)).length(4).optional(),
  correctOptionIndex: z.number().int().min(0).max(3).optional(),
  explanation: z.string().min(1).optional(),
});
export type LessonExercise = z.infer<typeof LessonExerciseSchema>;

export const LessonSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  level: LevelSchema,
  estimatedMinutes: z.number().int().positive(),
  objectives: z.array(z.string().min(1)).min(1),
  contentMarkdown: z.string().min(1),
  keyTakeaways: z.array(z.string().min(1)).min(1),
  references: z.array(ReferenceSchema).min(2),
  practice: PracticeSchema,
  exercises: z.array(LessonExerciseSchema).min(6).max(12),
});

export const ModuleSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  level: LevelSchema,
  description: z.string().min(1),
  lessons: z.array(LessonSchema).min(1),
});

export const ProjectStepSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  descriptionMarkdown: z.string().min(1),
  deliverable: z.string().min(1),
});

export const TrackProjectSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  title: z.string().min(1),
  tagline: z.string().min(1),
  difficulty: LevelSchema,
  estimatedHours: z.number().positive(),
  technologies: z.array(z.string().min(1)).min(1),
  overviewMarkdown: z.string().min(1),
  learningOutcomes: z.array(z.string().min(1)).min(1),
  steps: z.array(ProjectStepSchema).min(4).max(6),
  practice: PracticeSchema,
  references: z.array(ReferenceSchema).min(2),
});
export type TrackProject = z.infer<typeof TrackProjectSchema>;

export const TrackDataSchema = z.object({
  slug: TrackSlugSchema,
  name: z.string().min(1),
  category: TrackCategorySchema.default('desenvolvimento'),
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
    officialReferences: z.array(ReferenceSchema).optional(),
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
  projects: z.array(TrackProjectSchema).length(4),
});

export type TrackData = z.infer<typeof TrackDataSchema>;
export type ModuleData = z.infer<typeof ModuleSchema>;
export type LessonData = z.infer<typeof LessonSchema>;

export interface ContentValidationResult {
  valid: boolean;
  errors: string[];
  tracksCount: number;
  lessonsCount: number;
  exercisesCount: number;
  projectsCount: number;
}

function combineSolutionParts(
  html: string | undefined,
  css: string | undefined,
  code: string | undefined
): string {
  return [html ?? '', css ?? '', code ?? ''].join('\n');
}

function validateChecks(
  context: string,
  checks: PracticeCheck[],
  combinedSolution: string,
  isStaticOnly: boolean,
  errors: string[]
): void {
  const seenCheckIds = new Set<string>();
  for (const check of checks) {
    if (seenCheckIds.has(check.id)) {
      errors.push(`${context} ID de check duplicado: ${check.id}`);
    }
    seenCheckIds.add(check.id);

    if (isStaticOnly && check.type !== 'code-includes' && check.type !== 'code-regex') {
      errors.push(
        `${context} Check ${check.id} em modo estático (local-lab/architecture-studio) deve ser code-includes ou code-regex (recebido ${check.type})`
      );
    }

    if (check.type === 'code-includes') {
      if (!combinedSolution.includes(check.target)) {
        errors.push(
          `${context} Check ${check.id} (code-includes) falhou na solução combinada: trecho não encontrado -> ${JSON.stringify(check.target)}`
        );
      }
    } else if (check.type === 'code-regex') {
      try {
        const regex = new RegExp(check.target, 'm');
        if (!regex.test(combinedSolution)) {
          errors.push(
            `${context} Check ${check.id} (code-regex) não deu match na solução combinada -> /${check.target}/m`
          );
        }
      } catch (err) {
        errors.push(
          `${context} Check ${check.id} possui regex inválida (${check.target}): ${err instanceof Error ? err.message : String(err)}`
        );
      }
    }
  }
}

function validatePracticeBlock(
  context: string,
  track: TrackData,
  practice: PracticeData,
  strictLessonModeMatch: boolean,
  errors: string[]
): void {
  const isLocalLab = track.executionMode === 'local-lab';
  const isArchStudio = track.executionMode === 'architecture-studio';
  const isStaticOnly = isLocalLab || isArchStudio;

  if (track.executionMode === 'web-playground') {
    const expectedLessonMode =
      track.slug === 'html-css'
        ? 'web-html-css'
        : track.slug === 'javascript'
          ? 'web-js'
          : track.slug === 'typescript'
            ? 'web-ts'
            : null;
    if (
      practice.mode !== 'web-html-css' &&
      practice.mode !== 'web-js' &&
      practice.mode !== 'web-ts'
    ) {
      errors.push(
        `${context} Trilha web-playground exige practice.mode web-html-css/web-js/web-ts (recebido ${practice.mode})`
      );
    } else if (strictLessonModeMatch && expectedLessonMode && practice.mode !== expectedLessonMode) {
      errors.push(
        `${context} Trilha ${track.slug} deve usar practice.mode ${expectedLessonMode} (recebido ${practice.mode})`
      );
    }
  }

  if (isLocalLab) {
    const expectedMode =
      track.slug === 'nodejs'
        ? 'local-node'
        : track.slug === 'php'
          ? 'local-php'
          : track.slug === 'python'
            ? 'local-python'
            : null;
    if (
      practice.mode !== 'local-node' &&
      practice.mode !== 'local-php' &&
      practice.mode !== 'local-python'
    ) {
      errors.push(
        `${context} Trilha local-lab exige practice.mode local-node/local-php/local-python (recebido ${practice.mode})`
      );
    } else if (expectedMode && practice.mode !== expectedMode) {
      errors.push(
        `${context} Trilha ${track.slug} deve usar practice.mode ${expectedMode} (recebido ${practice.mode})`
      );
    }
    if (!practice.localLab) {
      errors.push(`${context} Trilha local-lab exige practice.localLab preenchido`);
    }
  }

  if (isArchStudio && practice.mode !== 'arch-case') {
    errors.push(
      `${context} Trilha architecture-studio exige practice.mode arch-case (recebido ${practice.mode})`
    );
  }

  const combinedSolution = combineSolutionParts(
    practice.solutionHtml ?? practice.files.html,
    practice.solutionCss ?? practice.files.css,
    practice.solutionCode
  );

  if (combinedSolution.trim().length === 0) {
    errors.push(`${context} Solução não pode ser totalmente vazia`);
  }

  validateChecks(context, practice.checks, combinedSolution, isStaticOnly, errors);
}

export function validateTrackSemantics(tracks: TrackData[]): ContentValidationResult {
  const errors: string[] = [];
  const seenSlugs = new Set<string>();
  const seenLessonIds = new Set<string>();
  const seenExerciseIds = new Set<string>();
  const seenProjectIds = new Set<string>();
  let lessonsCount = 0;
  let exercisesCount = 0;
  let projectsCount = 0;

  for (const track of tracks) {
    if (seenSlugs.has(track.slug)) {
      errors.push(`Trilha duplicada: ${track.slug}`);
    }
    seenSlugs.add(track.slug);

    const isStaticOnly =
      track.executionMode === 'local-lab' || track.executionMode === 'architecture-studio';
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

        validatePracticeBlock(`[${track.slug}/${lesson.id}]`, track, lesson.practice, true, errors);

        const seenNumbers = new Set<number>();
        for (const exercise of lesson.exercises) {
          exercisesCount += 1;
          const exCtx = `[${track.slug}/${lesson.id}/${exercise.id}]`;

          if (seenExerciseIds.has(exercise.id)) {
            errors.push(`${exCtx} ID de exercício duplicado globalmente: ${exercise.id}`);
          }
          seenExerciseIds.add(exercise.id);

          if (seenNumbers.has(exercise.number)) {
            errors.push(`${exCtx} Número de exercício duplicado na aula: ${exercise.number}`);
          }
          seenNumbers.add(exercise.number);

          if (exercise.kind === 'code') {
            if (!exercise.starterFiles) {
              errors.push(`${exCtx} Exercício kind="code" exige starterFiles`);
            }
            if (!exercise.checks || exercise.checks.length === 0) {
              errors.push(`${exCtx} Exercício kind="code" exige ao menos 1 check`);
            } else {
              const combinedExSolution = combineSolutionParts(
                exercise.solutionHtml ?? exercise.starterFiles?.html,
                exercise.solutionCss ?? exercise.starterFiles?.css,
                exercise.solutionCode
              );
              if (combinedExSolution.trim().length === 0) {
                errors.push(`${exCtx} Exercício kind="code" exige solução não vazia`);
              } else {
                validateChecks(exCtx, exercise.checks, combinedExSolution, isStaticOnly, errors);
              }
            }
          } else {
            if (!exercise.options || exercise.options.length !== 4) {
              errors.push(`${exCtx} Exercício kind="quiz" exige exatamente 4 options`);
            }
            if (
              exercise.correctOptionIndex === undefined ||
              exercise.correctOptionIndex < 0 ||
              exercise.correctOptionIndex > 3
            ) {
              errors.push(`${exCtx} Exercício kind="quiz" exige correctOptionIndex entre 0 e 3`);
            }
            if (!exercise.explanation) {
              errors.push(`${exCtx} Exercício kind="quiz" exige explanation`);
            }
          }
        }
      }
    }

    const seenProjectSlugs = new Set<string>();
    for (const project of track.projects) {
      projectsCount += 1;
      const projCtx = `[${track.slug}/project:${project.id}]`;

      if (seenProjectIds.has(project.id)) {
        errors.push(`${projCtx} ID de projeto duplicado globalmente: ${project.id}`);
      }
      seenProjectIds.add(project.id);

      if (seenProjectSlugs.has(project.slug)) {
        errors.push(`${projCtx} Slug de projeto duplicado na trilha: ${project.slug}`);
      }
      seenProjectSlugs.add(project.slug);

      const seenStepIds = new Set<string>();
      for (const step of project.steps) {
        if (seenStepIds.has(step.id)) {
          errors.push(`${projCtx} ID de passo duplicado: ${step.id}`);
        }
        seenStepIds.add(step.id);
      }

      validatePracticeBlock(projCtx, track, project.practice, false, errors);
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
    exercisesCount,
    projectsCount,
  };
}
