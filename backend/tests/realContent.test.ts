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
];

function isV2ContentReady(): boolean {
  if (!requiredFiles.every((file) => fs.existsSync(path.join(contentDir, file)))) {
    return false;
  }
  try {
    return requiredFiles.every((file) => {
      const raw = JSON.parse(fs.readFileSync(path.join(contentDir, file), 'utf8')) as {
        projects?: unknown[];
      };
      return Array.isArray(raw.projects) && raw.projects.length === 4;
    });
  } catch {
    return false;
  }
}

describe.skipIf(!isV2ContentReady())('Integração com content/*.json real v2.0', () => {
  it('carrega as 5 trilhas reais v2.0 e responde /health, /tracks, /projects e /search', async () => {
    const config = loadConfig({
      NODE_ENV: 'test',
      DB_PATH: ':memory:',
      CONTENT_DIR: '../content',
    });
    const instance = createApp(config);

    try {
      const health = await request(instance.app).get('/api/v1/health').expect(200);
      expect(health.body.status).toBe('ok');
      expect(health.body.tracksCount).toBe(5);
      expect(health.body.lessonsCount).toBeGreaterThanOrEqual(48);
      expect(health.body.projectsCount).toBe(20);
      expect(health.body.exercisesCount).toBeGreaterThanOrEqual(288);

      const tracks = await request(instance.app).get('/api/v1/tracks').expect(200);
      expect(tracks.body.tracks.map((t: { slug: string }) => t.slug)).toEqual([
        'html-css',
        'javascript',
        'typescript',
        'nodejs',
        'php',
      ]);

      const projects = await request(instance.app).get('/api/v1/projects').expect(200);
      expect(projects.body.projects).toHaveLength(20);

      const search = await request(instance.app).get('/api/v1/search?q=event').expect(200);
      expect(search.body.results.length).toBeGreaterThan(0);
    } finally {
      instance.close();
    }
  });
});
