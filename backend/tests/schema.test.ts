import { describe, expect, it } from 'vitest';
import { TrackDataSchema, validateTrackSemantics } from '../src/schemas/trackSchema.js';
import { createSampleTracks } from './fixtures/sampleTracks.js';

describe('TrackDataSchema & validateTrackSemantics', () => {
  it('valida corretamente um conjunto completo das 4 trilhas', () => {
    const tracks = createSampleTracks();
    for (const track of tracks) {
      expect(() => TrackDataSchema.parse(track)).not.toThrow();
    }
    const result = validateTrackSemantics(tracks);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.tracksCount).toBe(4);
    expect(result.lessonsCount).toBe(8);
  });

  it('rejeita IDs de aula duplicados globalmente', () => {
    const tracks = createSampleTracks();
    tracks[1].modules[0].lessons[0].id = tracks[0].modules[0].lessons[0].id;
    const result = validateTrackSemantics(tracks);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('duplicado globalmente'))).toBe(true);
  });

  it('rejeita check code-includes que não bate com solutionCode', () => {
    const tracks = createSampleTracks();
    tracks[0].modules[0].lessons[0].practice.checks.push({
      id: 'chk-fail',
      description: 'Trecho inexistente',
      type: 'code-includes',
      target: 'NAO_EXISTE_NO_CODIGO',
    });
    const result = validateTrackSemantics(tracks);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('code-includes'))).toBe(true);
  });

  it('rejeita check code-regex que não dá match ou tem regex inválida', () => {
    const tracks = createSampleTracks();
    tracks[0].modules[0].lessons[0].practice.checks.push({
      id: 'chk-bad-regex',
      description: 'Regex inválida',
      type: 'code-regex',
      target: '[unclosed',
    });
    const result = validateTrackSemantics(tracks);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('regex inválida'))).toBe(true);
  });

  it('rejeita local-lab sem localLab ou com check dom-selector', () => {
    const tracks = createSampleTracks();
    tracks[2].modules[0].lessons[0].practice.localLab = undefined;
    tracks[2].modules[0].lessons[0].practice.checks.push({
      id: 'chk-dom',
      description: 'Proibido em local-lab',
      type: 'dom-selector',
      target: '#app',
    });
    const result = validateTrackSemantics(tracks);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('localLab'))).toBe(true);
    expect(result.errors.some((e) => e.includes('code-includes ou code-regex'))).toBe(true);
  });
});
