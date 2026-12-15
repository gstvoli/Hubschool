import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LessonStudioPage } from '../pages/LessonStudioPage';
import { PlaygroundPage } from '../pages/PlaygroundPage';
import { SearchPage } from '../pages/SearchPage';
import { api } from '../api/client';
import type { LessonDetailResponse } from '../types/hubschool';

vi.mock('../api/client', () => ({
  api: {
    getLesson: vi.fn(),
    updateProgress: vi.fn(),
    saveNote: vi.fn(),
    addBookmark: vi.fn(),
    removeBookmark: vi.fn(),
    getSnippets: vi.fn(),
    createSnippet: vi.fn(),
    updateSnippet: vi.fn(),
    deleteSnippet: vi.fn(),
    search: vi.fn(),
  },
}));

const mockLesson: LessonDetailResponse = {
  track: {
    slug: 'javascript',
    name: 'JavaScript',
    executionMode: 'web-playground',
  },
  module: {
    id: 'js-m1',
    title: 'Fundamentos',
  },
  lesson: {
    id: 'js-m1-01',
    title: 'Variáveis Modernas',
    level: 'iniciante',
    estimatedMinutes: 15,
    objectives: ['Diferenciar const e let'],
    contentMarkdown: '## Introdução\n\nUse `const` por padrão.',
    keyTakeaways: ['Prefira const'],
    practice: {
      mode: 'web-js',
      title: 'Desafio const',
      instructions: 'Declare uma constante nome.',
      files: {
        filename: 'app.js',
        html: '<div id="app"></div>',
        css: '',
        code: "const nome = 'Hubschool';\nconsole.log(nome);",
      },
      solutionCode: "const nome = 'Hubschool';\nconsole.log(nome);",
      expectedConsoleOutput: ['Hubschool'],
      checks: [
        { id: 'c1', description: 'Usa const', type: 'code-includes', target: 'const' },
      ],
    },
  },
  userState: {
    status: 'nao_iniciado',
    challengePassed: false,
    isBookmarked: false,
    note: 'Nota inicial',
    updatedAt: null,
  },
  navigation: {
    prev: null,
    next: { id: 'js-m1-02', title: 'Funções' },
  },
};

describe('LessonStudioPage, PlaygroundPage e SearchPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('LessonStudioPage exibe conteúdo, salva anotações e alterna conclusão', async () => {
    vi.mocked(api.getLesson).mockResolvedValueOnce(mockLesson);
    vi.mocked(api.saveNote).mockResolvedValueOnce({
      lessonId: 'js-m1-01',
      trackSlug: 'javascript',
      content: 'Nota atualizada',
      updatedAt: '2026-12-15T20:00:00.000Z',
    });
    vi.mocked(api.updateProgress).mockResolvedValueOnce({
      lessonId: 'js-m1-01',
      trackSlug: 'javascript',
      status: 'concluido',
      challengePassed: false,
      updatedAt: '2026-12-15T20:01:00.000Z',
    });

    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/trilhas/javascript/aulas/js-m1-01']}>
        <Routes>
          <Route path="/trilhas/:slug/aulas/:lessonId" element={<LessonStudioPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText('Variáveis Modernas')).toBeInTheDocument();
    expect(screen.getByText('Diferenciar const e let')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Marcar como Concluída' }));
    expect(api.updateProgress).toHaveBeenCalledWith('js-m1-01', {
      trackSlug: 'javascript',
      status: 'concluido',
      challengePassed: false,
    });

    await user.click(screen.getByRole('tab', { name: /Minhas Anotações/ }));
    const textarea = screen.getByLabelText('Suas anotações pessoais desta aula');
    await user.clear(textarea);
    await user.type(textarea, 'Nota atualizada');
    await user.click(screen.getByRole('button', { name: 'Salvar Anotação' }));

    expect(api.saveNote).toHaveBeenCalledWith('js-m1-01', {
      trackSlug: 'javascript',
      content: 'Nota atualizada',
    });
    expect(await screen.findByText('Anotação salva!')).toBeInTheDocument();
  });

  it('PlaygroundPage lista snippets salvos e alterna entre modos JS/TS/Node/PHP', async () => {
    vi.mocked(api.getSnippets).mockResolvedValue({
      snippets: [
        {
          id: 'snip-1',
          trackSlug: 'nodejs',
          lessonId: null,
          title: 'HTTP Nativo',
          mode: 'local-node',
          htmlCode: '',
          cssCode: '',
          mainCode: "console.log('node');",
          isFavorite: true,
          createdAt: '2026-12-15T20:00:00.000Z',
          updatedAt: '2026-12-15T20:00:00.000Z',
        },
      ],
    });

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <PlaygroundPage />
      </MemoryRouter>
    );

    expect(await screen.findByText('HTTP Nativo')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'PHP (Lab PC)' }));
    expect(screen.getByLabelText('Editor experimento.php')).toBeInTheDocument();
  });

  it('SearchPage busca na API e exibe resultados tipados', async () => {
    vi.mocked(api.search).mockResolvedValueOnce({
      query: 'event',
      results: [
        {
          type: 'lesson',
          trackSlug: 'javascript',
          trackName: 'JavaScript',
          title: 'Event Loop e Assincronismo',
          excerpt: 'Entenda microtasks e macrotasks.',
          lessonId: 'js-m4-01',
        },
      ],
    });

    render(
      <MemoryRouter initialEntries={['/busca?q=event']}>
        <Routes>
          <Route path="/busca" element={<SearchPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText('Event Loop e Assincronismo')).toBeInTheDocument();
    expect(screen.getByText('1 resultado(s) para "event"')).toBeInTheDocument();
  });
});
