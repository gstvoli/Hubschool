import { Router } from 'express';
import { z } from 'zod';
import {
  LessonStatusSchema,
  LevelSchema,
  PracticeModeSchema,
  ProjectStatusSchema,
  TrackSlugSchema,
} from '../schemas/trackSchema.js';
import { StudyService } from '../services/studyService.js';

const searchQuerySchema = z.object({
  q: z.string().trim().min(1, 'Parâmetro q é obrigatório para a busca.'),
  track: TrackSlugSchema.optional(),
});

const progressBodySchema = z.object({
  trackSlug: TrackSlugSchema,
  status: LessonStatusSchema,
  challengePassed: z.boolean().optional(),
});

const exerciseProgressBodySchema = z.object({
  trackSlug: TrackSlugSchema,
  lessonId: z.string().min(1),
  completed: z.boolean(),
  selectedOption: z.number().int().min(0).max(3).nullable().optional(),
});

const projectsFilterQuerySchema = z.object({
  trackSlug: TrackSlugSchema.optional(),
  difficulty: LevelSchema.optional(),
  tech: z.string().trim().min(1).optional(),
});

const projectProgressBodySchema = z.object({
  trackSlug: TrackSlugSchema,
  status: ProjectStatusSchema,
  completedStepIds: z.array(z.string().min(1)).optional(),
  challengePassed: z.boolean().optional(),
});

const trackSlugFilterQuerySchema = z.object({
  trackSlug: TrackSlugSchema.optional(),
});

const noteBodySchema = z.object({
  trackSlug: TrackSlugSchema,
  content: z.string().max(20000),
});

const bookmarkBodySchema = z.object({
  trackSlug: TrackSlugSchema,
});

const createSnippetBodySchema = z.object({
  trackSlug: TrackSlugSchema,
  lessonId: z.string().min(1).nullable().optional(),
  title: z.string().trim().min(1).max(160),
  mode: PracticeModeSchema,
  htmlCode: z.string().max(50000).optional(),
  cssCode: z.string().max(50000).optional(),
  mainCode: z.string().max(100000),
  isFavorite: z.boolean().optional(),
});

const updateSnippetBodySchema = z
  .object({
    trackSlug: TrackSlugSchema.optional(),
    lessonId: z.string().min(1).nullable().optional(),
    title: z.string().trim().min(1).max(160).optional(),
    mode: PracticeModeSchema.optional(),
    htmlCode: z.string().max(50000).optional(),
    cssCode: z.string().max(50000).optional(),
    mainCode: z.string().max(100000).optional(),
    isFavorite: z.boolean().optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, {
    message: 'Informe ao menos um campo para atualizar.',
  });

export function createApiRouter(studyService: StudyService): Router {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json(studyService.getHealth());
  });

  router.get('/dashboard', (_req, res) => {
    res.json(studyService.getDashboard());
  });

  router.get('/tracks', (_req, res) => {
    res.json({ tracks: studyService.listTrackSummaries() });
  });

  router.get('/tracks/:slug', (req, res, next) => {
    try {
      const slug = TrackSlugSchema.parse(req.params.slug);
      res.json(studyService.getTrackDetail(slug));
    } catch (err) {
      next(err);
    }
  });

  router.get('/tracks/:slug/lessons/:lessonId', (req, res, next) => {
    try {
      const slug = TrackSlugSchema.parse(req.params.slug);
      const lessonId = z.string().min(1).parse(req.params.lessonId);
      res.json(studyService.getLessonDetail(slug, lessonId));
    } catch (err) {
      next(err);
    }
  });

  router.get('/tracks/:slug/projects/:projectId', (req, res, next) => {
    try {
      const slug = TrackSlugSchema.parse(req.params.slug);
      const projectId = z.string().min(1).parse(req.params.projectId);
      res.json(studyService.getProjectDetail(slug, projectId));
    } catch (err) {
      next(err);
    }
  });

  router.get('/projects', (req, res, next) => {
    try {
      const filters = projectsFilterQuerySchema.parse(req.query);
      res.json(studyService.listProjects(filters));
    } catch (err) {
      next(err);
    }
  });

  router.put('/projects/:projectId/progress', (req, res, next) => {
    try {
      const projectId = z.string().min(1).parse(req.params.projectId);
      const body = projectProgressBodySchema.parse(req.body);
      res.json(
        studyService.updateProjectProgress(
          projectId,
          body.trackSlug,
          body.status,
          body.completedStepIds,
          body.challengePassed
        )
      );
    } catch (err) {
      next(err);
    }
  });

  router.put('/exercises/:exerciseId/progress', (req, res, next) => {
    try {
      const exerciseId = z.string().min(1).parse(req.params.exerciseId);
      const body = exerciseProgressBodySchema.parse(req.body);
      res.json(
        studyService.updateExerciseProgress(
          exerciseId,
          body.trackSlug,
          body.lessonId,
          body.completed,
          body.selectedOption
        )
      );
    } catch (err) {
      next(err);
    }
  });

  router.get('/search', (req, res, next) => {
    try {
      const parsed = searchQuerySchema.parse(req.query);
      res.json(studyService.search(parsed.q, parsed.track));
    } catch (err) {
      next(err);
    }
  });

  router.put('/progress/:lessonId', (req, res, next) => {
    try {
      const lessonId = z.string().min(1).parse(req.params.lessonId);
      const body = progressBodySchema.parse(req.body);
      const result = studyService.updateProgress(
        lessonId,
        body.trackSlug,
        body.status,
        body.challengePassed
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  router.get('/notes', (req, res, next) => {
    try {
      const parsed = trackSlugFilterQuerySchema.parse(req.query);
      res.json({ notes: studyService.listNotes(parsed.trackSlug) });
    } catch (err) {
      next(err);
    }
  });

  router.put('/notes/:lessonId', (req, res, next) => {
    try {
      const lessonId = z.string().min(1).parse(req.params.lessonId);
      const body = noteBodySchema.parse(req.body);
      res.json(studyService.upsertNote(lessonId, body.trackSlug, body.content));
    } catch (err) {
      next(err);
    }
  });

  router.post('/bookmarks/:lessonId', (req, res, next) => {
    try {
      const lessonId = z.string().min(1).parse(req.params.lessonId);
      const body = bookmarkBodySchema.parse(req.body);
      res.json(studyService.addBookmark(lessonId, body.trackSlug));
    } catch (err) {
      next(err);
    }
  });

  router.delete('/bookmarks/:lessonId', (req, res, next) => {
    try {
      const lessonId = z.string().min(1).parse(req.params.lessonId);
      res.json(studyService.removeBookmark(lessonId));
    } catch (err) {
      next(err);
    }
  });

  router.get('/snippets', (req, res, next) => {
    try {
      const parsed = trackSlugFilterQuerySchema.parse(req.query);
      res.json({ snippets: studyService.listSnippets(parsed.trackSlug) });
    } catch (err) {
      next(err);
    }
  });

  router.post('/snippets', (req, res, next) => {
    try {
      const body = createSnippetBodySchema.parse(req.body);
      const snippet = studyService.createSnippet(body);
      res.status(201).json({ snippet });
    } catch (err) {
      next(err);
    }
  });

  router.put('/snippets/:id', (req, res, next) => {
    try {
      const id = z.string().min(1).parse(req.params.id);
      const body = updateSnippetBodySchema.parse(req.body);
      const snippet = studyService.updateSnippet(id, body);
      res.json({ snippet });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/snippets/:id', (req, res, next) => {
    try {
      const id = z.string().min(1).parse(req.params.id);
      res.json(studyService.deleteSnippet(id));
    } catch (err) {
      next(err);
    }
  });

  return router;
}
