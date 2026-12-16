import { describe, expect, it } from 'vitest';
import { TrackDataSchema, validateTrackSemantics } from '../src/schemas/trackSchema.js';
import { createSampleTracks } from './fixtures/sampleTracks.js';

describe('TrackDataSchema & validateTrackSemantics (v2.0)', () => {
  it('valida corretamente um conjunto completo das 5 trilhas com exercícios e 4 projetos cada', () => {
    const tracks = createSampleTracks();
    for (const track of tracks) {
      expect(() => TrackDataSchema.parse(track)).not.toThrow();
    }
    const result = validateTrackSemantics(tracks);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.tracksCount).toBe(5);
    expect(result.lessonsCount).toBe(10);
    expect(result.exercisesCount).toBe(60);
    expect(result.projectsCount).toBe(20);
  });

  it('rejeita IDs de aula, exercício e projeto duplicados globalmente', () => {
    const tracks = createSampleTracks();
    tracks[1].modules[0].lessons[0].id = tracks[0].modules[0].lessons[0].id;
    tracks[2].modules[0].lessons[0].exercises[0].id =
      tracks[0].modules[0].lessons[0].exercises[0].id;
    tracks[3].projects[0].id = tracks[0].projects[0].id;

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
    tracks[0].modules[0].lessons[0].exercises[0].checks?.push({
      id: 'ex-chk-fail',
      description: 'Trecho inexistente no exercício',
      type: 'code-includes',
      target: 'EX_NAO_EXISTE',
    });
    tracks[0].projects[0].practice.checks.push({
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

  it('rejeita check code-regex inválido', () => {
    const tracks = createSampleTracks();
    tracks[1].modules[0].lessons[0].practice.checks.push({
      id: 'chk-bad-regex',
      description: 'Regex inválida',
      type: 'code-regex',
      target: '[unclosed',
    });
    const result = validateTrackSemantics(tracks);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('regex inválida'))).toBe(true);
  });

  it('rejeita local-lab sem localLab ou com check dom-selector em aulas, exercícios e projetos', () => {
    const tracks = createSampleTracks();
    tracks[3].modules[0].lessons[0].practice.localLab = undefined;
    tracks[3].modules[0].lessons[0].practice.checks.push({
      id: 'chk-dom',
      description: 'Proibido em local-lab',
      type: 'dom-selector',
      target: '#app',
    });
    tracks[3].projects[0].practice.localLab = undefined;

    const result = validateTrackSemantics(tracks);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('localLab'))).toBe(true);
    expect(result.errors.some((e) => e.includes('code-includes ou code-regex'))).toBe(true);
  });
});
