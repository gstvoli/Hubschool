import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DashboardPage } from '../pages/DashboardPage';
import { api } from '../api/client';
import type { DashboardResponse } from '../types/hubschool';

vi.mock('../api/client', () => ({
  api: {
    getDashboard: vi.fn(),
  },
}));

const mockDashboard: DashboardResponse = {
  totals: {
    tracks: 4,
    lessons: 32,
    completedLessons: 5,
    challengesPassed: 4,
    savedSnippets: 2,
    bookmarks: 1,
  },
  tracks: [
    {
      slug: 'javascript',
      name: 'JavaScript',
      tagline: 'A linguagem da Web',
      versionFocus: 'ES2024+ & Web APIs',
      executionMode: 'web-playground',
      recommendedOrder: 1,
      modulesCount: 4,
      lessonsCount: 8,
      completedLessons: 3,
      challengesPassed: 2,
      progressPercent: 38,
    },
    {
      slug: 'typescript',
      name: 'TypeScript',
      tagline: 'Tipagem estrutural',
      versionFocus: 'TypeScript 5.x',
      executionMode: 'web-playground',
      recommendedOrder: 2,
      modulesCount: 4,
      lessonsCount: 8,
      completedLessons: 1,
      challengesPassed: 1,
      progressPercent: 13,
    },
    {
      slug: 'nodejs',
      name: 'Node.js',
      tagline: 'Runtime JS no servidor',
      versionFocus: 'Node.js 22–26',
      executionMode: 'local-lab',
      recommendedOrder: 3,
      modulesCount: 4,
      lessonsCount: 8,
      completedLessons: 1,
      challengesPassed: 1,
      progressPercent: 13,
    },
    {
      slug: 'php',
      name: 'PHP',
      tagline: 'PHP moderno no backend',
      versionFocus: 'PHP 8.3–8.5',
      executionMode: 'local-lab',
      recommendedOrder: 4,
      modulesCount: 4,
      lessonsCount: 8,
      completedLessons: 0,
      challengesPassed: 0,
      progressPercent: 0,
    },
  ],
  recentProgress: [
    {
      lessonId: 'js-m1-01',
      lessonTitle: 'Variáveis e Coerção',
      trackSlug: 'javascript',
      trackName: 'JavaScript',
      status: 'concluido',
      challengePassed: true,
      updatedAt: '2026-12-15T20:00:00.000Z',
    },
  ],
  bookmarkedLessons: [
    {
      lessonId: 'ts-m1-01',
      lessonTitle: 'Tipos Base e Narrowing',
      trackSlug: 'typescript',
      trackName: 'TypeScript',
      createdAt: '2026-12-15T20:05:00.000Z',
    },
  ],
};

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('exibe métricas, 4 trilhas com badges de execução, rota de pré-requisitos e favoritos', async () => {
    vi.mocked(api.getDashboard).mockResolvedValueOnce(mockDashboard);

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    expect(
      await screen.findByText('Hubschool — Trilhas de Desenvolvimento Web & Backend')
    ).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: 'JavaScript' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'TypeScript' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Node.js' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'PHP' })).toBeInTheDocument();

    expect(screen.getAllByText('Playground Web Ao Vivo')).toHaveLength(2);
    expect(screen.getAllByText('Laboratório Guiado PC')).toHaveLength(2);

    expect(screen.getByText('Variáveis e Coerção')).toBeInTheDocument();
    expect(screen.getByText('Tipos Base e Narrowing')).toBeInTheDocument();
    expect(screen.getByText('Base Web (HTML, CSS & HTTP)')).toBeInTheDocument();
  });
});
