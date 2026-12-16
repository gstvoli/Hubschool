import cors from 'cors';
import express, { Express } from 'express';
import helmet from 'helmet';
import { AppConfig } from './config/env.js';
import { ContentStore, loadTracksFromDirectory } from './content/contentLoader.js';
import { DbClient } from './db/connection.js';
import { runMigrations } from './db/migrations.js';
import { Errors } from './errors/AppError.js';
import { createErrorHandler } from './middlewares/errorHandler.js';
import { BookmarksRepository } from './repositories/bookmarksRepo.js';
import { ExercisesRepository } from './repositories/exercisesRepo.js';
import { NotesRepository } from './repositories/notesRepo.js';
import { ProgressRepository } from './repositories/progressRepo.js';
import { ProjectsRepository } from './repositories/projectsRepo.js';
import { SnippetsRepository } from './repositories/snippetsRepo.js';
import { createApiRouter } from './routes/apiRouter.js';
import { TrackData } from './schemas/trackSchema.js';
import { StudyService } from './services/studyService.js';

export interface AppInstance {
  app: Express;
  config: AppConfig;
  db: DbClient;
  content: ContentStore;
  studyService: StudyService;
  close: () => void;
}

export function createApp(config: AppConfig, options?: { tracks?: TrackData[] }): AppInstance {
  const tracks = options?.tracks ?? loadTracksFromDirectory(config.contentDir);
  const content = new ContentStore(tracks);

  const db = new DbClient(config.dbPath);
  runMigrations(db);

  const progressRepo = new ProgressRepository(db);
  const notesRepo = new NotesRepository(db);
  const bookmarksRepo = new BookmarksRepository(db);
  const snippetsRepo = new SnippetsRepository(db);
  const exercisesRepo = new ExercisesRepository(db);
  const projectsRepo = new ProjectsRepository(db);

  const studyService = new StudyService(
    content,
    progressRepo,
    notesRepo,
    bookmarksRepo,
    snippetsRepo,
    exercisesRepo,
    projectsRepo
  );

  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        if (config.corsOrigins.includes('*') || config.corsOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.use('/api/v1', createApiRouter(studyService));

  app.use((_req, _res, next) => {
    next(Errors.notFound('Rota'));
  });

  app.use(createErrorHandler(config));

  const close = () => {
    db.close();
  };

  return {
    app,
    config,
    db,
    content,
    studyService,
    close,
  };
}
