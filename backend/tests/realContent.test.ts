import fs from 'node:fs';
import path from 'node:path';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config/env.js';

const contentDir = path.resolve(process.cwd(), '../content');
const hasAllRealTracks = ['javascript.json', 'typescript.json', 'nodejs.json', 'php.json'].every(
  (file) => fs.existsSync(path.join(contentDir, file))
);

describe.skipIf(!hasAllRealTracks)('Integração com content/*.json real', () => {
  it('carrega as 4 trilhas reais e responde /health, /tracks, /tracks/:slug e /search', async () => {
    const config = loadConfig({
      NODE_ENV: 'test',
      DB_PATH: ':memory:',
      CONTENT_DIR: '../content',
    });
    const instance = createApp(config);

    try {
      const health = await request(instance.app).get('/api/v1/health').expect(200);
      expect(health.body.status).toBe('ok');
      expect(health.body.tracksCount).toBe(4);
      expect(health.body.lessonsCount).toBeGreaterThanOrEqual(32);

      const tracks = await request(instance.app).get('/api/v1/tracks').expect(200);
      expect(tracks.body.tracks.map((t: { slug: string }) => t.slug)).toEqual([
        'javascript',
        'typescript',
        'nodejs',
        'php',
      ]);

      const jsTrack = await request(instance.app).get('/api/v1/tracks/javascript').expect(200);
      expect(jsTrack.body.track.modules.length).toBeGreaterThanOrEqual(4);

      const search = await request(instance.app).get('/api/v1/search?q=event').expect(200);
      expect(search.body.results.length).toBeGreaterThan(0);
    } finally {
      instance.close();
    }
  });
});
