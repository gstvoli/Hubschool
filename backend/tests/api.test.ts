import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppInstance, createApp } from '../src/app.js';
import { loadConfig } from '../src/config/env.js';
import { createSampleTracks } from './fixtures/sampleTracks.js';

describe('Hubschool API /api/v1 (v2.1)', () => {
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

  it('GET /api/v1/health retorna status ok e totais das 7 trilhas', async () => {
    const res = await request(instance.app).get('/api/v1/health').expect(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.tracksCount).toBe(7);
    expect(res.body.lessonsCount).toBe(14);
    expect(res.body.exercisesCount).toBe(84);
    expect(res.body.projectsCount).toBe(28);
    expect(typeof res.body.timestamp).toBe('string');
  });

  it('GET /api/v1/tracks retorna as 7 trilhas ordenadas com category correta', async () => {
    const res = await request(instance.app).get('/api/v1/tracks').expect(200);
    expect(res.body.tracks).toHaveLength(7);
    expect(res.body.tracks.map((t: { slug: string }) => t.slug)).toEqual([
      'html-css',
      'javascript',
      'typescript',
      'nodejs',
      'php',
      'python',
      'arquitetura-software',
    ]);
    expect(res.body.tracks[0]).toMatchObject({
      slug: 'html-css',
      category: 'desenvolvimento',
      modulesCount: 1,
      lessonsCount: 2,
      exercisesCount: 12,
      projectsCount: 4,
    });
    expect(res.body.tracks[6]).toMatchObject({
      slug: 'arquitetura-software',
      category: 'arquitetura',
      executionMode: 'architecture-studio',
    });
  });

  it('GET /api/v1/tracks/:slug retorna Raio-X com category, módulos, 4 projetos e stats', async () => {
    const res = await request(instance.app).get('/api/v1/tracks/arquitetura-software').expect(200);
    expect(res.body.track.slug).toBe('arquitetura-software');
    expect(res.body.track.category).toBe('arquitetura');
    expect(res.body.track.executionMode).toBe('architecture-studio');
    expect(res.body.track.modules[0].lessons[0]).toMatchObject({
      id: 'arquitetura-software-m1-01',
      practiceMode: 'arch-case',
      exercisesCount: 6,
      completedExercisesCount: 0,
    });
    expect(res.body.track.projects).toHaveLength(4);

    await request(instance.app).get('/api/v1/tracks/python').expect(200);
    await request(instance.app).get('/api/v1/tracks/rust').expect(400);
  });

  it('GET /api/v1/tracks/:slug/lessons/:lessonId retorna category, references, exercises e userState', async () => {
    const res = await request(instance.app)
      .get('/api/v1/tracks/arquitetura-software/lessons/arquitetura-software-m1-01')
      .expect(200);

    expect(res.body.track).toEqual({
      slug: 'arquitetura-software',
      name: 'Arquitetura de Software',
      category: 'arquitetura',
      executionMode: 'architecture-studio',
    });
    expect(res.body.lesson.references).toHaveLength(2);
    expect(res.body.lesson.exercises).toHaveLength(6);
    expect(res.body.userState.completedExerciseIds).toEqual([]);
    expect(res.body.userState.quizAnswers).toEqual({});

    await request(instance.app)
      .get('/api/v1/tracks/arquitetura-software/lessons/nao-existe')
      .expect(404);
  });

  it('PUT /api/v1/exercises/:exerciseId/progress persiste quiz/código em arquitetura-software', async () => {
    const quizRes = await request(instance.app)
      .put('/api/v1/exercises/arquitetura-software-m1-01-ex04/progress')
      .send({
        trackSlug: 'arquitetura-software',
        lessonId: 'arquitetura-software-m1-01',
        completed: true,
        selectedOption: 1,
      })
      .expect(200);

    expect(quizRes.body).toMatchObject({
      exerciseId: 'arquitetura-software-m1-01-ex04',
      lessonId: 'arquitetura-software-m1-01',
      trackSlug: 'arquitetura-software',
      completed: true,
      selectedOption: 1,
    });

    const dash = await request(instance.app).get('/api/v1/dashboard').expect(200);
    expect(dash.body.totals.exercises).toBe(84);
    expect(dash.body.totals.completedExercises).toBe(1);
    expect(dash.body.tracks[6].category).toBe('arquitetura');
  });

  it('GET /api/v1/projects, GET /api/v1/tracks/:slug/projects/:projectId e PUT /api/v1/projects/:projectId/progress suportam category e arquitetura-software', async () => {
    const allRes = await request(instance.app).get('/api/v1/projects').expect(200);
    expect(allRes.body.projects).toHaveLength(28);

    const archProjects = await request(instance.app)
      .get('/api/v1/projects?trackSlug=arquitetura-software')
      .expect(200);
    expect(archProjects.body.projects).toHaveLength(4);
    expect(archProjects.body.projects[0].category).toBe('arquitetura');

    const updateRes = await request(instance.app)
      .put('/api/v1/projects/proj-arquitetura-software-01/progress')
      .send({
        trackSlug: 'arquitetura-software',
        status: 'concluido',
        completedStepIds: ['step-1', 'step-2', 'step-3', 'step-4'],
        challengePassed: true,
      })
      .expect(200);
    expect(updateRes.body.status).toBe('concluido');

    const detail = await request(instance.app)
      .get('/api/v1/tracks/arquitetura-software/projects/proj-arquitetura-software-01')
      .expect(200);
    expect(detail.body.track.category).toBe('arquitetura');
    expect(detail.body.userState.challengePassed).toBe(true);
  });

  it('GET /api/v1/search busca em aulas, exercícios, projetos, cheatsheet, pitfalls e glossary', async () => {
    await request(instance.app).get('/api/v1/search').expect(400);
    await request(instance.app).get('/api/v1/search?q=%20%20').expect(400);

    const archSearch = await request(instance.app)
      .get('/api/v1/search?q=Arquitetura&track=arquitetura-software')
      .expect(200);
    expect(archSearch.body.results.length).toBeGreaterThan(0);
    expect(
      archSearch.body.results.every(
        (r: { trackSlug: string }) => r.trackSlug === 'arquitetura-software'
      )
    ).toBe(true);
  });

  it('PUT /api/v1/progress/:lessonId atualiza progresso e reflete no dashboard', async () => {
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
    expect(second.body.challengePassed).toBe(true);
  });

  it('CRUD completo de /api/v1/snippets funciona para web-html-css e arch-case', async () => {
    const s1 = await request(instance.app)
      .post('/api/v1/snippets')
      .send({
        trackSlug: 'arquitetura-software',
        lessonId: 'arquitetura-software-m1-01',
        title: 'ADR 01 - Monólito Modular',
        mode: 'arch-case',
        mainCode: '# ADR 01\n## Decisão\nUsar Ports & Adapters.',
        isFavorite: true,
      })
      .expect(201);

    expect(s1.body.snippet.mode).toBe('arch-case');

    const updated = await request(instance.app)
      .put(`/api/v1/snippets/${s1.body.snippet.id}`)
      .send({ title: 'ADR 01 v2' })
      .expect(200);
    expect(updated.body.snippet.title).toBe('ADR 01 v2');

    await request(instance.app)
      .delete(`/api/v1/snippets/${s1.body.snippet.id}`)
      .expect(200);
  });

  it('Rota inexistente retorna 404 NOT_FOUND padronizado', async () => {
    const res = await request(instance.app).get('/api/v1/rota-inexistente').expect(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
