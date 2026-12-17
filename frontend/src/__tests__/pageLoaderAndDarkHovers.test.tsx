// @ts-expect-error Vitest executa testes no runtime Node.js
import { readFileSync } from 'node:fs';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '../context/ThemeContext';
import { Layout } from '../components/Layout';
import { TrackDetailPage } from '../pages/TrackDetailPage';
import { api } from '../api/client';
import type { TrackDetailResponse } from '../types/hubschool';

vi.mock('../api/client', () => ({
  api: {
    getTrack: vi.fn(),
  },
}));

function makeTrackDetail(slug: 'javascript' | 'typescript', name: string): TrackDetailResponse {
  return {
    track: {
      slug,
      name,
      tagline: `Trilha ${name}`,
      versionFocus: name === 'JavaScript' ? 'ES2024+' : 'TS 5.x',
      executionMode: 'web-playground',
      recommendedOrder: slug === 'javascript' ? 2 : 3,
      overview: {
        summary: `Resumo ${name}`,
        howItWorks: `Engine ${name}`,
        useCases: ['Web'],
        whenNotToUse: ['Nenhum'],
        prerequisites: ['HTML'],
        ecosystem: {
          packageManager: 'npm',
          officialDocsUrl: 'https://developer.mozilla.org',
          keyTools: [],
        },
      },
      roadmap: [],
      localSetupGuide: {
        windows: ['node -v'],
        linuxMac: ['node -v'],
        verifyCommand: 'node -v',
        ideRecommendations: ['VS Code'],
        commonSetupErrors: [],
      },
      cheatsheet: [],
      commonPitfalls: [],
      glossary: [],
      modules: [
        {
          id: `${slug}-m1`,
          title: `Módulo 1 ${name}`,
          level: 'iniciante',
          description: 'Base',
          lessons: [],
        },
      ],
      projects: [],
    },
    stats: {
      lessonsCount: 1,
      completedLessons: 0,
      challengesPassed: 0,
      progressPercent: 0,
    },
  };
}

describe('PageLoader, PageContentGate e Hovers Escuros (7 temas)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('exibe PageLoader (role="status", zero .bg-slate-200) na transição JS -> TS até os novos dados renderizarem', async () => {
    let resolveTs!: (val: TrackDetailResponse) => void;
    const tsPromise = new Promise<TrackDetailResponse>((resolve) => {
      resolveTs = resolve;
    });

    vi.mocked(api.getTrack)
      .mockResolvedValueOnce(makeTrackDetail('javascript', 'JavaScript'))
      .mockReturnValueOnce(tsPromise);

    const user = userEvent.setup();
    const { container } = render(
      <ThemeProvider>
        <MemoryRouter initialEntries={['/trilhas/javascript']}>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/trilhas/:slug" element={<TrackDetailPage />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </ThemeProvider>
    );

    expect(await screen.findByText('Módulo 1 JavaScript')).toBeInTheDocument();

    // Abre dropdown Trilhas -> Desenvolvimento e clica no link TS
    await user.click(screen.getByRole('button', { name: 'Trilhas' }));
    await user.click(screen.getByRole('menuitem', { name: 'Desenvolvimento' }));
    await user.click(screen.getByRole('link', { name: 'TS' }));

    expect(
      screen.queryByRole('menu', { name: 'Categorias de trilhas' })
    ).not.toBeInTheDocument();

    // Loader em tela cheia aparece sem skeletons bg-slate-200 e sem vazar dados antigos de JS
    const loader = await screen.findByRole('status');
    expect(loader).toHaveTextContent('Carregando trilha...');
    expect(container.querySelector('main .bg-slate-200')).toBeNull();
    expect(container.querySelector('.animate-pulse')).toBeNull();
    expect(screen.queryByText('Módulo 1 JavaScript')).not.toBeInTheDocument();

    // Resolve dados da trilha TypeScript
    resolveTs(makeTrackDetail('typescript', 'TypeScript'));

    expect(await screen.findByText('Módulo 1 TypeScript')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });
  });

  it('define --hs-surface-hover nos 7 temas e overrides de :hover escuro em src/index.css', () => {
    const css = readFileSync('src/index.css', 'utf8');

    const themes = [
      'light',
      'dark',
      'monokai',
      'onedark',
      'dracula',
      'nord',
      'solarized-dark',
    ];
    for (const theme of themes) {
      expect(css).toContain(`html[data-theme='${theme}']`);
    }

    const hoverVarMatches = css.match(/--hs-surface-hover:/g) ?? [];
    expect(hoverVarMatches.length).toBeGreaterThanOrEqual(7);

    expect(css).toContain('.hs-nav-link');
    expect(css).toContain('.hs-nav-link-active');
    expect(css).toContain('.hs-preview-iframe');
    expect(css).toContain("html[data-theme]:not([data-theme='light']) .hover\\:bg-slate-100:hover");
    expect(css).toContain("html[data-theme]:not([data-theme='light']) .hover\\:bg-slate-50:hover");
    expect(css).toContain("html[data-theme]:not([data-theme='light']) .hover\\:bg-white:hover");
  });
});
