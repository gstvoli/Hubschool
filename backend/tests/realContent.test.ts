import fs from 'node:fs';
import path from 'node:path';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config/env.js';

const contentDir = path.resolve(process.cwd(), '../content');
const requiredFiles = [
  'html-css.json',
  'javascript.json',
  'typescript.json',
  'nodejs.json',
  'php.json',
  'python.json',
  'arquitetura-software.json',
];

function isV21ContentReady(): boolean {
  return requiredFiles.every((file) => fs.existsSync(path.join(contentDir, file)));
}

describe.skipIf(!isV21ContentReady())('Integração com content/*.json real v2.2', () => {
  it('carrega as 7 trilhas reais e responde /health, /tracks, /projects e /search', async () => {
    const config = loadConfig({
      NODE_ENV: 'test',
      DB_PATH: ':memory:',
      CONTENT_DIR: '../content',
    });
    const instance = createApp(config);

    try {
      const health = await request(instance.app).get('/api/v1/health').expect(200);
      expect(health.body.status).toBe('ok');
      expect(health.body.tracksCount).toBe(7);
      expect(health.body.lessonsCount).toBeGreaterThanOrEqual(66);
      expect(health.body.projectsCount).toBe(28);
      expect(health.body.exercisesCount).toBeGreaterThanOrEqual(730);

      const tracks = await request(instance.app).get('/api/v1/tracks').expect(200);
      expect(tracks.body.tracks.map((t: { slug: string }) => t.slug)).toEqual([
        'html-css',
        'javascript',
        'typescript',
        'nodejs',
        'php',
        'python',
        'arquitetura-software',
      ]);
      expect(tracks.body.tracks[6].category).toBe('arquitetura');

      const projects = await request(instance.app).get('/api/v1/projects').expect(200);
      expect(projects.body.projects).toHaveLength(28);

      const search = await request(instance.app).get('/api/v1/search?q=SOLID').expect(200);
      expect(search.body.results.length).toBeGreaterThan(0);
    } finally {
      instance.close();
    }
  });
});
