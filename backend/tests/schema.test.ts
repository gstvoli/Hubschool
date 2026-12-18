import { describe, expect, it } from 'vitest';
import { TrackDataSchema, validateTrackSemantics } from '../src/schemas/trackSchema.js';
import { createSampleTracks } from './fixtures/sampleTracks.js';

describe('TrackDataSchema & validateTrackSemantics (v2.1)', () => {
  it('valida corretamente um conjunto completo das 7 trilhas (incluindo python e arquitetura-software)', () => {
    const tracks = createSampleTracks();
    for (const track of tracks) {
      expect(() => TrackDataSchema.parse(track)).not.toThrow();
    }
    const result = validateTrackSemantics(tracks);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.tracksCount).toBe(7);
    expect(result.lessonsCount).toBe(14);
    expect(result.exercisesCount).toBe(84);
    expect(result.projectsCount).toBe(28);
  });

  it('assume category="desenvolvimento" por padrão quando omitido no JSON', () => {
    const tracks = createSampleTracks();
    const rawWithoutCategory = { ...tracks[1] } as Record<string, unknown>;
    delete rawWithoutCategory.category;
    const parsed = TrackDataSchema.parse(rawWithoutCategory);
    expect(parsed.category).toBe('desenvolvimento');
  });

  it('rejeita IDs de aula, exercício e projeto duplicados globalmente', () => {
    const tracks = createSampleTracks();
    tracks[1].modules[0].lessons[0].id = tracks[0].modules[0].lessons[0].id;
    tracks[2].modules[0].lessons[0].exercises[0].id =
      tracks[0].modules[0].lessons[0].exercises[0].id;
    tracks[6].projects[0].id = tracks[0].projects[0].id;

    const result = validateTrackSemantics(tracks);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('ID de aula duplicado'))).toBe(true);
    expect(result.errors.some((e) => e.includes('ID de exercício duplicado'))).toBe(true);
    expect(result.errors.some((e) => e.includes('ID de projeto duplicado'))).toBe(true);
  });

  it('rejeita check code-includes que não bate com solução combinada (aula, exercício ou projeto)', () => {
    const tracks = createSampleTracks();
    tracks[0].modules[0].lessons[0].practice.checks.push({
      id: 'chk-fail',
      description: 'Trecho inexistente',
      type: 'code-includes',
      target: 'NAO_EXISTE_NO_CODIGO',
    });
    tracks[6].modules[0].lessons[0].exercises[0].checks?.push({
      id: 'ex-chk-fail',
      description: 'Trecho inexistente no exercício',
      type: 'code-includes',
      target: 'EX_NAO_EXISTE',
    });
    tracks[6].projects[0].practice.checks.push({
      id: 'proj-chk-fail',
      description: 'Trecho inexistente no projeto',
      type: 'code-includes',
      target: 'PROJ_NAO_EXISTE',
    });

    const result = validateTrackSemantics(tracks);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('chk-fail'))).toBe(true);
    expect(result.errors.some((e) => e.includes('ex-chk-fail'))).toBe(true);
    expect(result.errors.some((e) => e.includes('proj-chk-fail'))).toBe(true);
  });

  it('rejeita local-lab sem localLab e architecture-studio com check dom-selector ou mode errado', () => {
    const tracks = createSampleTracks();
    tracks[3].modules[0].lessons[0].practice.localLab = undefined;
    tracks[6].modules[0].lessons[0].practice.mode = 'web-js';
    tracks[6].modules[0].lessons[0].practice.checks.push({
      id: 'chk-dom-arch',
      description: 'Proibido em architecture-studio',
      type: 'dom-selector',
      target: '#app',
    });

    const result = validateTrackSemantics(tracks);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('localLab'))).toBe(true);
    expect(result.errors.some((e) => e.includes('arch-case'))).toBe(true);
    expect(result.errors.some((e) => e.includes('code-includes ou code-regex'))).toBe(true);
  });
});
