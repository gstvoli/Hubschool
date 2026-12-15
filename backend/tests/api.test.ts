import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppInstance, createApp } from '../src/app.js';
import { loadConfig } from '../src/config/env.js';
import { createSampleTracks } from './fixtures/sampleTracks.js';

describe('Hubschool API /api/v1', () => {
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

  it('GET /api/v1/health retorna status ok e totais', async () => {
    const res = await request(instance.app).get('/api/v1/health').expect(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.tracksCount).toBe(4);
    expect(res.body.lessonsCount).toBe(8);
    expect(typeof res.body.timestamp).toBe('string');
  });

  it('GET /api/v1/tracks retorna as 4 trilhas ordenadas por recommendedOrder', async () => {
    const res = await request(instance.app).get('/api/v1/tracks').expect(200);
    expect(res.body.tracks).toHaveLength(4);
    expect(res.body.tracks.map((t: { slug: string }) => t.slug)).toEqual([
      'javascript',
      'typescript',
      'nodejs',
      'php',
    ]);
    expect(res.body.tracks[0]).toMatchObject({
      slug: 'javascript',
      modulesCount: 1,
      lessonsCount: 2,
      completedLessons: 0,
      progressPercent: 0,
    });
  });

  it('GET /api/v1/tracks/:slug retorna Raio-X, módulos e valida slug inválido', async () => {
    const res = await request(instance.app).get('/api/v1/tracks/javascript').expect(200);
    expect(res.body.track.slug).toBe('javascript');
    expect(res.body.track.modules[0].lessons[0]).toMatchObject({
      id: 'javascript-m1-01',
      practiceMode: 'web-js',
      status: 'nao_iniciado',
      challengePassed: false,
      isBookmarked: false,
    });
    expect(res.body.stats).toEqual({
      lessonsCount: 2,
      completedLessons: 0,
      challengesPassed: 0,
      progressPercent: 0,
    });

    await request(instance.app).get('/api/v1/tracks/python').expect(400);
  });

  it('GET /api/v1/tracks/:slug/lessons/:lessonId retorna aula, estado e navegação', async () => {
    const res = await request(instance.app)
      .get('/api/v1/tracks/javascript/lessons/javascript-m1-01')
      .expect(200);

    expect(res.body.track).toEqual({
      slug: 'javascript',
      name: 'JavaScript',
      executionMode: 'web-playground',
    });
    expect(res.body.navigation.prev).toBeNull();
    expect(res.body.navigation.next).toEqual({
      id: 'javascript-m1-02',
      title: 'Prática Avançada em JavaScript',
    });
    expect(res.body.userState).toEqual({
      status: 'nao_iniciado',
      challengePassed: false,
      isBookmarked: false,
      note: '',
      updatedAt: null,
    });

    await request(instance.app)
      .get('/api/v1/tracks/javascript/lessons/nao-existe')
      .expect(404);
  });

  it('GET /api/v1/search busca em aulas, cheatsheet, pitfalls e glossary e valida q', async () => {
    await request(instance.app).get('/api/v1/search').expect(400);
    await request(instance.app).get('/api/v1/search?q=%20%20').expect(400);

    const allRes = await request(instance.app).get('/api/v1/search?q=event%20loop').expect(200);
    expect(allRes.body.query).toBe('event loop');
    expect(allRes.body.results.length).toBeGreaterThanOrEqual(4);
    expect(allRes.body.results.some((r: { type: string }) => r.type === 'lesson')).toBe(true);
    expect(allRes.body.results.some((r: { type: string }) => r.type === 'glossary')).toBe(true);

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

    // Omitir challengePassed deve preservar true
    const second = await request(instance.app)
      .put('/api/v1/progress/javascript-m1-01')
      .send({
        trackSlug: 'javascript',
        status: 'em_andamento',
      })
      .expect(200);
    expect(second.body.status).toBe('em_andamento');
    expect(second.body.challengePassed).toBe(true);

    // Concluir novamente
    await request(instance.app)
      .put('/api/v1/progress/javascript-m1-01')
      .send({ trackSlug: 'javascript', status: 'concluido' })
      .expect(200);

    const dash = await request(instance.app).get('/api/v1/dashboard').expect(200);
    expect(dash.body.totals.completedLessons).toBe(1);
    expect(dash.body.totals.challengesPassed).toBe(1);
    expect(dash.body.recentProgress).toHaveLength(1);
    expect(dash.body.tracks[0].progressPercent).toBe(50);

    // Aula de outra trilha retorna 404
    await request(instance.app)
      .put('/api/v1/progress/javascript-m1-01')
      .send({ trackSlug: 'php', status: 'concluido' })
      .expect(404);
  });

  it('PUT /api/v1/notes/:lessonId e GET /api/v1/notes persistem anotações', async () => {
    await request(instance.app)
      .put('/api/v1/notes/typescript-m1-01')
      .send({ trackSlug: 'typescript', content: 'Lembrar de strict mode.' })
      .expect(200);

    const notesRes = await request(instance.app)
      .get('/api/v1/notes?trackSlug=typescript')
      .expect(200);
    expect(notesRes.body.notes).toHaveLength(1);
    expect(notesRes.body.notes[0].content).toBe('Lembrar de strict mode.');

    const lessonRes = await request(instance.app)
      .get('/api/v1/tracks/typescript/lessons/typescript-m1-01')
      .expect(200);
    expect(lessonRes.body.userState.note).toBe('Lembrar de strict mode.');
  });

  it('POST e DELETE /api/v1/bookmarks/:lessonId são idempotentes', async () => {
    const add1 = await request(instance.app)
      .post('/api/v1/bookmarks/nodejs-m1-01')
      .send({ trackSlug: 'nodejs' })
      .expect(200);
    expect(add1.body).toEqual({ lessonId: 'nodejs-m1-01', isBookmarked: true });

    await request(instance.app)
      .post('/api/v1/bookmarks/nodejs-m1-01')
      .send({ trackSlug: 'nodejs' })
      .expect(200);

    const dash1 = await request(instance.app).get('/api/v1/dashboard').expect(200);
    expect(dash1.body.totals.bookmarks).toBe(1);

    const del = await request(instance.app).delete('/api/v1/bookmarks/nodejs-m1-01').expect(200);
    expect(del.body).toEqual({ lessonId: 'nodejs-m1-01', isBookmarked: false });

    const dash2 = await request(instance.app).get('/api/v1/dashboard').expect(200);
    expect(dash2.body.totals.bookmarks).toBe(0);
  });

  it('CRUD completo de /api/v1/snippets funciona e ordena favoritos primeiro', async () => {
    const s1 = await request(instance.app)
      .post('/api/v1/snippets')
      .send({
        trackSlug: 'javascript',
        lessonId: 'javascript-m1-01',
        title: 'Snippet Normal',
        mode: 'web-js',
        htmlCode: '<div></div>',
        cssCode: '',
        mainCode: 'console.log(1);',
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
      .send({ title: 'Snippet Editado', isFavorite: true })
      .expect(200);
    expect(updated.body.snippet.title).toBe('Snippet Editado');
    expect(updated.body.snippet.isFavorite).toBe(true);

    // Body vazio no PUT retorna 400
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
