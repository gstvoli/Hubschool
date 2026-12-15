import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TrackDetailPage } from '../pages/TrackDetailPage';
import { api } from '../api/client';
import type { TrackDetailResponse } from '../types/hubschool';

vi.mock('../api/client', () => ({
  api: {
    getTrack: vi.fn(),
  },
}));

const mockTrackDetail: TrackDetailResponse = {
  track: {
    slug: 'javascript',
    name: 'JavaScript',
    tagline: 'Linguagem multiparadigma da Web',
    versionFocus: 'ES2024+ & Web APIs',
    executionMode: 'web-playground',
    recommendedOrder: 1,
    overview: {
      summary: 'Resumo de JavaScript moderno.',
      howItWorks: 'V8, Call Stack e Event Loop.',
      useCases: ['Interatividade DOM', 'SPAs'],
      whenNotToUse: ['Processamento pesado síncrono na main thread'],
      prerequisites: ['Lógica básica'],
      ecosystem: {
        packageManager: 'npm',
        officialDocsUrl: 'https://developer.mozilla.org',
        keyTools: [
          { name: 'Vite', category: 'Bundler', description: 'Build rápido em desenvolvimento' },
        ],
      },
    },
    roadmap: [
      { level: 'iniciante', title: 'Base sólida', milestones: ['Dominar let/const'] },
    ],
    localSetupGuide: {
      windows: ['winget install OpenJS.NodeJS.LTS'],
      linuxMac: ['curl -fsSL https://fnm.vercel.app/install | bash'],
      verifyCommand: 'node -v',
      ideRecommendations: ['VS Code'],
      commonSetupErrors: [
        { problem: 'ExecutionPolicy bloqueia npm.ps1', fix: 'Use npm.cmd no PowerShell' },
      ],
    },
    cheatsheet: [
      {
        category: 'Arrays',
        items: [
          { label: 'Array.map', snippet: 'arr.map(x => x * 2)', note: 'Transforma cada item' },
        ],
      },
      {
        category: 'DOM',
        items: [
          { label: 'querySelector', snippet: 'document.querySelector("#app")', note: 'Seleciona elemento' },
        ],
      },
    ],
    commonPitfalls: [
      {
        title: 'Igualdade frouxa ==',
        badExample: '0 == "0"',
        goodExample: '0 === "0"',
        explanation: 'Use === para evitar coerção implícita.',
      },
    ],
    glossary: [
      { term: 'Closure', definition: 'Função que lembra seu escopo léxico.' },
      { term: 'Hoisting', definition: 'Elevação de declarações no escopo.' },
    ],
    modules: [
      {
        id: 'js-m1',
        title: 'Fundamentos',
        level: 'iniciante',
        description: 'Base da linguagem',
        lessons: [
          {
            id: 'js-m1-01',
            title: 'Variáveis e Tipos',
            level: 'iniciante',
            estimatedMinutes: 15,
            objectives: ['Usar const e let'],
            practiceMode: 'web-js',
            status: 'em_andamento',
            challengePassed: false,
            isBookmarked: true,
          },
        ],
      },
    ],
  },
  stats: {
    lessonsCount: 1,
    completedLessons: 0,
    challengesPassed: 0,
    progressPercent: 0,
  },
};

describe('TrackDetailPage (Raio-X da Trilha)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('navega entre as 5 abas e filtra Cheatsheet & Glossário', async () => {
    vi.mocked(api.getTrack).mockResolvedValueOnce(mockTrackDetail);
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/trilhas/javascript']}>
        <Routes>
          <Route path="/trilhas/:slug" element={<TrackDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText('Variáveis e Tipos')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Como Funciona & Ecossistema' }));
    expect(screen.getByText('V8, Call Stack e Event Loop.')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Guia de Setup no PC' }));
    expect(screen.getByText('ExecutionPolicy bloqueia npm.ps1')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Armadilhas Comuns' }));
    expect(screen.getByText('Igualdade frouxa ==')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Cheatsheet & Glossário' }));
    expect(screen.getByText('Array.map')).toBeInTheDocument();
    expect(screen.getByText('Closure')).toBeInTheDocument();

    const filterInput = screen.getByLabelText('Filtrar cheatsheet e glossário');
    await user.type(filterInput, 'Closure');

    expect(screen.getByText('Closure')).toBeInTheDocument();
    expect(screen.queryByText('Array.map')).not.toBeInTheDocument();
    expect(screen.queryByText('Hoisting')).not.toBeInTheDocument();
  });
});
