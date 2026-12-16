import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppInstance, createApp } from '../src/app.js';
import { loadConfig } from '../src/config/env.js';
import { createSampleTracks } from './fixtures/sampleTracks.js';

describe('Hubschool API /api/v1 (v2.0)', () => {
  let instance: AppInstance;

  beforeEach(() => {
    const config = loadConfig({
      NODE_ENV: 'test',
      DB_PATH: ':memory:',
      CONTENT_DIR: '../content',
    });
    instance = createApp(config, { tracks: createSampleTracks() });
  });

  afterEach(() => {
    instance.close();
  });

  it('GET /api/v1/health retorna status ok e totais de aulas, exercícios e projetos', async () => {
    const res = await request(instance.app).get('/api/v1/health').expect(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.tracksCount).toBe(5);
    expect(res.body.lessonsCount).toBe(10);
    expect(res.body.exercisesCount).toBe(60);
    expect(res.body.projectsCount).toBe(20);
    expect(typeof res.body.timestamp).toBe('string');
  });

  it('GET /api/v1/tracks retorna as 5 trilhas ordenadas por recommendedOrder', async () => {
    const res = await request(instance.app).get('/api/v1/tracks').expect(200);
    expect(res.body.tracks).toHaveLength(5);
    expect(res.body.tracks.map((t: { slug: string }) => t.slug)).toEqual([
      'html-css',
      'javascript',
      'typescript',
      'nodejs',
      'php',
    ]);
    expect(res.body.tracks[0]).toMatchObject({
      slug: 'html-css',
      modulesCount: 1,
      lessonsCount: 2,
      completedLessons: 0,
      exercisesCount: 12,
      completedExercises: 0,
      projectsCount: 4,
      completedProjects: 0,
      progressPercent: 0,
    });
  });

  it('GET /api/v1/tracks/:slug retorna Raio-X, módulos com contagem de exercícios, 4 projetos e stats', async () => {
    const res = await request(instance.app).get('/api/v1/tracks/html-css').expect(200);
    expect(res.body.track.slug).toBe('html-css');
    expect(res.body.track.modules[0].lessons[0]).toMatchObject({
      id: 'html-css-m1-01',
      practiceMode: 'web-html-css',
      status: 'nao_iniciado',
      challengePassed: false,
      isBookmarked: false,
      exercisesCount: 6,
      completedExercisesCount: 0,
    });
    expect(res.body.track.projects).toHaveLength(4);
    expect(res.body.track.projects[0]).toMatchObject({
      id: 'proj-html-css-01',
      stepsCount: 4,
      completedStepsCount: 0,
      status: 'nao_iniciado',
      challengePassed: false,
    });
    expect(res.body.stats).toEqual({
      lessonsCount: 2,
      completedLessons: 0,
      challengesPassed: 0,
      exercisesCount: 12,
      completedExercises: 0,
      projectsCount: 4,
      completedProjects: 0,
      progressPercent: 0,
    });

    await request(instance.app).get('/api/v1/tracks/python').expect(400);
  });

  it('GET /api/v1/tracks/:slug/lessons/:lessonId retorna references, exercises, userState e navegação', async () => {
    const res = await request(instance.app)
      .get('/api/v1/tracks/html-css/lessons/html-css-m1-01')
      .expect(200);

    expect(res.body.track).toEqual({
      slug: 'html-css',
      name: 'HTML5 & CSS3',
      executionMode: 'web-playground',
    });
    expect(res.body.lesson.references).toHaveLength(2);
    expect(res.body.lesson.exercises).toHaveLength(6);
    expect(res.body.navigation.prev).toBeNull();
    expect(res.body.navigation.next).toEqual({
      id: 'html-css-m1-02',
      title: 'Prática Avançada em HTML5 & CSS3',
    });
    expect(res.body.userState).toEqual({
      status: 'nao_iniciado',
      challengePassed: false,
      isBookmarked: false,
      note: '',
      updatedAt: null,
      completedExerciseIds: [],
      quizAnswers: {},
    });

    await request(instance.app)
      .get('/api/v1/tracks/html-css/lessons/nao-existe')
      .expect(404);
  });

  it('PUT /api/v1/exercises/:exerciseId/progress persiste quiz/código e reflete na aula, trilha e dashboard', async () => {
    const quizRes = await request(instance.app)
      .put('/api/v1/exercises/html-css-m1-01-ex04/progress')
      .send({
        trackSlug: 'html-css',
        lessonId: 'html-css-m1-01',
        completed: true,
        selectedOption: 1,
      })
      .expect(200);

    expect(quizRes.body).toMatchObject({
      exerciseId: 'html-css-m1-01-ex04',
      lessonId: 'html-css-m1-01',
      trackSlug: 'html-css',
      completed: true,
      selectedOption: 1,
    });

    await request(instance.app)
      .put('/api/v1/exercises/html-css-m1-01-ex01/progress')
      .send({
        trackSlug: 'html-css',
        lessonId: 'html-css-m1-01',
        completed: true,
      })
      .expect(200);

    const lessonRes = await request(instance.app)
      .get('/api/v1/tracks/html-css/lessons/html-css-m1-01')
      .expect(200);
    expect(lessonRes.body.userState.completedExerciseIds).toEqual(
      expect.arrayContaining(['html-css-m1-01-ex01', 'html-css-m1-01-ex04'])
    );
    expect(lessonRes.body.userState.quizAnswers).toEqual({
      'html-css-m1-01-ex04': 1,
    });

    const dash = await request(instance.app).get('/api/v1/dashboard').expect(200);
    expect(dash.body.totals.exercises).toBe(60);
    expect(dash.body.totals.completedExercises).toBe(2);

    // Exercício de outra trilha/aula retorna 404
    await request(instance.app)
      .put('/api/v1/exercises/html-css-m1-01-ex01/progress')
      .send({
        trackSlug: 'javascript',
        lessonId: 'html-css-m1-01',
        completed: true,
      })
      .expect(404);
  });

  it('GET /api/v1/projects, GET /api/v1/tracks/:slug/projects/:projectId e PUT /api/v1/projects/:projectId/progress funcionam', async () => {
    const allRes = await request(instance.app).get('/api/v1/projects').expect(200);
    expect(allRes.body.projects).toHaveLength(20);

    const filteredRes = await request(instance.app)
      .get('/api/v1/projects?trackSlug=html-css&difficulty=iniciante&tech=grid')
      .expect(200);
    expect(filteredRes.body.projects).toHaveLength(1);
    expect(filteredRes.body.projects[0].id).toBe('proj-html-css-01');

    const updateRes = await request(instance.app)
      .put('/api/v1/projects/proj-html-css-01/progress')
      .send({
        trackSlug: 'html-css',
        status: 'concluido',
        completedStepIds: ['step-1', 'step-2', 'step-3', 'step-4'],
        challengePassed: true,
      })
      .expect(200);
    expect(updateRes.body).toMatchObject({
      projectId: 'proj-html-css-01',
      trackSlug: 'html-css',
      status: 'concluido',
      completedStepIds: ['step-1', 'step-2', 'step-3', 'step-4'],
      challengePassed: true,
    });

    // Preserva completedStepIds e challengePassed se omitidos
    const update2 = await request(instance.app)
      .put('/api/v1/projects/proj-html-css-01/progress')
      .send({
        trackSlug: 'html-css',
        status: 'em_andamento',
      })
      .expect(200);
    expect(update2.body.completedStepIds).toEqual(['step-1', 'step-2', 'step-3', 'step-4']);
    expect(update2.body.challengePassed).toBe(true);

    // Passo inválido -> 400
    await request(instance.app)
      .put('/api/v1/projects/proj-html-css-01/progress')
      .send({
        trackSlug: 'html-css',
        status: 'em_andamento',
        completedStepIds: ['step-invalido'],
      })
      .expect(400);

    // Detalhe por ID e por slug
    const detailById = await request(instance.app)
      .get('/api/v1/tracks/html-css/projects/proj-html-css-01')
      .expect(200);
    expect(detailById.body.userState.status).toBe('em_andamento');
    expect(detailById.body.userState.completedStepIds).toHaveLength(4);

    const detailBySlug = await request(instance.app)
      .get('/api/v1/tracks/html-css/projects/projeto-html-css-01')
      .expect(200);
    expect(detailBySlug.body.project.id).toBe('proj-html-css-01');
  });

  it('GET /api/v1/search busca em aulas, exercícios, projetos, cheatsheet, pitfalls e glossary', async () => {
    await request(instance.app).get('/api/v1/search').expect(400);
    await request(instance.app).get('/api/v1/search?q=%20%20').expect(400);

    const projSearch = await request(instance.app).get('/api/v1/search?q=Projeto%201').expect(200);
    expect(projSearch.body.results.some((r: { type: string }) => r.type === 'project')).toBe(true);

    const exSearch = await request(instance.app).get('/api/v1/search?q=exerc%C3%ADcio%20pr%C3%A1tico').expect(200);
    expect(exSearch.body.results.some((r: { type: string }) => r.type === 'exercise')).toBe(true);

    const filteredRes = await request(instance.app)
      .get('/api/v1/search?q=event%20loop&track=php')
      .expect(200);
    expect(
      filteredRes.body.results.every((r: { trackSlug: string }) => r.trackSlug === 'php')
    ).toBe(true);
  });

  it('PUT /api/v1/progress/:lessonId atualiza progresso, preserva challengePassed e reflete no dashboard', async () => {
    const first = await request(instance.app)
      .put('/api/v1/progress/javascript-m1-01')
      .send({
        trackSlug: 'javascript',
        status: 'concluido',
        challengePassed: true,
      })
      .expect(200);

    expect(first.body.status).toBe('concluido');
    expect(first.body.challengePassed).toBe(true);

    const second = await request(instance.app)
      .put('/api/v1/progress/javascript-m1-01')
      .send({
        trackSlug: 'javascript',
        status: 'em_andamento',
      })
      .expect(200);
    expect(second.body.status).toBe('em_andamento');
    expect(second.body.challengePassed).toBe(true);

    await request(instance.app)
      .put('/api/v1/progress/javascript-m1-01')
      .send({ trackSlug: 'javascript', status: 'concluido' })
      .expect(200);

    const dash = await request(instance.app).get('/api/v1/dashboard').expect(200);
    expect(dash.body.totals.completedLessons).toBe(1);
    expect(dash.body.totals.challengesPassed).toBe(1);
    expect(dash.body.recentProgress).toHaveLength(1);

    await request(instance.app)
      .put('/api/v1/progress/javascript-m1-01')
      .send({ trackSlug: 'php', status: 'concluido' })
      .expect(404);
  });

  it('PUT /api/v1/notes/:lessonId e POST/DELETE /api/v1/bookmarks/:lessonId funcionam', async () => {
    await request(instance.app)
      .put('/api/v1/notes/typescript-m1-01')
      .send({ trackSlug: 'typescript', content: 'Lembrar de strict mode.' })
      .expect(200);

    const notesRes = await request(instance.app)
      .get('/api/v1/notes?trackSlug=typescript')
      .expect(200);
    expect(notesRes.body.notes).toHaveLength(1);

    await request(instance.app)
      .post('/api/v1/bookmarks/nodejs-m1-01')
      .send({ trackSlug: 'nodejs' })
      .expect(200);

    const del = await request(instance.app).delete('/api/v1/bookmarks/nodejs-m1-01').expect(200);
    expect(del.body).toEqual({ lessonId: 'nodejs-m1-01', isBookmarked: false });
  });

  it('CRUD completo de /api/v1/snippets funciona incluindo modo web-html-css', async () => {
    const s1 = await request(instance.app)
      .post('/api/v1/snippets')
      .send({
        trackSlug: 'html-css',
        lessonId: 'html-css-m1-01',
        title: 'Card Semântico Grid',
        mode: 'web-html-css',
        htmlCode: '<article class="card"></article>',
        cssCode: '.card { display: grid; }',
        mainCode: '',
        isFavorite: false,
      })
      .expect(201);

    const s2 = await request(instance.app)
      .post('/api/v1/snippets')
      .send({
        trackSlug: 'php',
        title: 'Snippet Favorito PHP',
        mode: 'local-php',
        mainCode: "<?php echo 'ok';",
        isFavorite: true,
      })
      .expect(201);

    const listAll = await request(instance.app).get('/api/v1/snippets').expect(200);
    expect(listAll.body.snippets).toHaveLength(2);
    expect(listAll.body.snippets[0].id).toBe(s2.body.snippet.id);

    const updated = await request(instance.app)
      .put(`/api/v1/snippets/${s1.body.snippet.id}`)
      .send({ title: 'Card Grid v2', isFavorite: true })
      .expect(200);
    expect(updated.body.snippet.title).toBe('Card Grid v2');

    await request(instance.app)
      .put(`/api/v1/snippets/${s1.body.snippet.id}`)
      .send({})
      .expect(400);

    await request(instance.app)
      .delete(`/api/v1/snippets/${s1.body.snippet.id}`)
      .expect(200);

    await request(instance.app)
      .delete(`/api/v1/snippets/${s1.body.snippet.id}`)
      .expect(404);
  });

  it('Rota inexistente retorna 404 NOT_FOUND padronizado', async () => {
    const res = await request(instance.app).get('/api/v1/rota-inexistente').expect(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
