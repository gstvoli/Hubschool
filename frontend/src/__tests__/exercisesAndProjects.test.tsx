import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LessonStudioPage } from '../pages/LessonStudioPage';
import { ProjectsCatalogPage } from '../pages/ProjectsCatalogPage';
import { ProjectStudioPage } from '../pages/ProjectStudioPage';
import { api } from '../api/client';
import type { LessonDetailResponse, ProjectDetailResponse } from '../types/hubschool';

vi.mock('../api/client', () => ({
  api: {
    getLesson: vi.fn(),
    updateProgress: vi.fn(),
    updateExerciseProgress: vi.fn(),
    saveNote: vi.fn(),
    addBookmark: vi.fn(),
    removeBookmark: vi.fn(),
    getProjects: vi.fn(),
    getProject: vi.fn(),
    updateProjectProgress: vi.fn(),
  },
}));

const mockLessonWithExercises: LessonDetailResponse = {
  track: {
    slug: 'nodejs',
    name: 'Node.js',
    executionMode: 'local-lab',
  },
  module: {
    id: 'node-m1',
    title: 'Runtime & Módulos',
  },
  lesson: {
    id: 'node-m1-01',
    title: 'ESM e node:fs',
    level: 'iniciante',
    estimatedMinutes: 20,
    objectives: ['Usar imports ESM nativos'],
    contentMarkdown: '## Node ESM\n\nPrefira `node:fs/promises`.',
    keyTakeaways: ['Prefixo node: evita colisão'],
    references: [{ title: 'Node.js ESM Docs', url: 'https://nodejs.org/api/esm.html' }],
    exercises: [
      {
        id: 'node-m1-01-ex01',
        number: 1,
        title: 'Prefixo de módulos built-in',
        difficulty: 'iniciante',
        kind: 'quiz',
        prompt: 'Qual prefixo identifica módulos nativos do Node.js?',
        hint: 'Começa com node:',
        options: ['builtin:', 'node:', 'core:', 'std:'],
        correctOptionIndex: 1,
        explanation: 'O prefixo node: indica explicitamente módulo nativo.',
      },
      {
        id: 'node-m1-01-ex02',
        number: 2,
        title: 'Ler arquivo com promises',
        difficulty: 'iniciante',
        kind: 'code',
        prompt: 'Importe readFile de node:fs/promises.',
        starterFiles: { filename: 'ler.mjs', code: '// escreva o import' },
        solutionCode: "import { readFile } from 'node:fs/promises';",
        checks: [
          {
            id: 'chk-ex2',
            description: 'Usa node:fs/promises',
            type: 'code-includes',
            target: 'node:fs/promises',
          },
        ],
      },
    ],
    practice: {
      mode: 'local-node',
      title: 'Prática da Aula',
      instructions: 'Crie um script ESM.',
      files: { filename: 'app.mjs', code: 'console.log("ok");' },
      solutionCode: 'console.log("ok");',
      expectedConsoleOutput: ['ok'],
      checks: [],
    },
  },
  userState: {
    status: 'nao_iniciado',
    challengePassed: false,
    isBookmarked: false,
    note: '',
    updatedAt: null,
    completedExerciseIds: [],
    quizAnswers: {},
  },
  navigation: { prev: null, next: null },
};

const mockProjectDetail: ProjectDetailResponse = {
  track: {
    slug: 'html-css',
    name: 'HTML5 & CSS3',
    executionMode: 'web-playground',
  },
  project: {
    id: 'proj-html-css-01',
    slug: 'landing-grid',
    title: 'Landing Page com CSS Grid',
    tagline: 'Layout responsivo com Container Queries',
    difficulty: 'intermediario',
    estimatedHours: 4,
    technologies: ['HTML5', 'CSS3', 'CSS Grid'],
    overviewMarkdown: '## Arquitetura\n\nConstrua uma landing page semântica.',
    learningOutcomes: ['Usar Grid e Container Queries'],
    steps: [
      {
        id: 'step-1',
        title: 'Estrutura semântica',
        descriptionMarkdown: 'Crie header, main e footer.',
        deliverable: 'HTML estruturado',
      },
    ],
    practice: {
      mode: 'web-html-css',
      title: 'Workspace do Projeto',
      instructions: 'Monte a landing page.',
      files: { filename: 'index.html', html: '<main></main>', css: '', code: '' },
      solutionCode: '',
      expectedConsoleOutput: [],
      checks: [],
    },
    references: [{ title: 'MDN CSS Grid', url: 'https://developer.mozilla.org' }],
  },
  userState: {
    status: 'nao_iniciado',
    completedStepIds: [],
    challengePassed: false,
    updatedAt: null,
  },
};

describe('Exercícios na Aula & Catálogo/Estúdio de Projetos v2.0', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('LessonStudioPage exibe referências, resolve exercício quiz e alterna exercício code no Lab', async () => {
    vi.mocked(api.getLesson).mockResolvedValueOnce(mockLessonWithExercises);
    vi.mocked(api.updateExerciseProgress).mockResolvedValue({
      exerciseId: 'node-m1-01-ex01',
      lessonId: 'node-m1-01',
      trackSlug: 'nodejs',
      completed: true,
      selectedOption: 1,
      updatedAt: '2026-12-16T10:00:00.000Z',
    });

    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/trilhas/nodejs/aulas/node-m1-01']}>
        <Routes>
          <Route path="/trilhas/:slug/aulas/:lessonId" element={<LessonStudioPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText('Node.js ESM Docs')).toBeInTheDocument();

    // Abre aba de Exercícios
    await user.click(screen.getByRole('tab', { name: /Exercícios \(0\/2\)/ }));
    expect(screen.getByText('Prefixo de módulos built-in')).toBeInTheDocument();

    // Responde Quiz
    await user.click(screen.getByLabelText('node:'));
    await user.click(screen.getByRole('button', { name: 'Responder Quiz' }));
    expect(
      await screen.findByText('O prefixo node: indica explicitamente módulo nativo.')
    ).toBeInTheDocument();
    expect(api.updateExerciseProgress).toHaveBeenCalledWith('node-m1-01-ex01', {
      trackSlug: 'nodejs',
      lessonId: 'node-m1-01',
      completed: true,
      selectedOption: 1,
    });

    // Carrega exercício de código no painel direito e valida
    await user.click(screen.getByRole('button', { name: 'Praticar no Lab' }));
    expect(
      screen.getByText('Praticando Exercício #2: Ler arquivo com promises')
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Ver Solução' }));
    await user.click(screen.getByRole('button', { name: 'Verificar Código do Desafio' }));

    expect(api.updateExerciseProgress).toHaveBeenCalledWith('node-m1-01-ex02', {
      trackSlug: 'nodejs',
      lessonId: 'node-m1-01',
      completed: true,
    });
  });

  it('ProjectsCatalogPage filtra projetos por trilha e tecnologia', async () => {
    vi.mocked(api.getProjects).mockResolvedValueOnce({
      projects: [
        {
          id: 'proj-html-css-01',
          slug: 'landing-grid',
          trackSlug: 'html-css',
          trackName: 'HTML5 & CSS3',
          title: 'Landing Page Semântica',
          tagline: 'Grid moderno',
          difficulty: 'iniciante',
          estimatedHours: 3,
          technologies: ['HTML5', 'CSS3'],
          status: 'nao_iniciado',
        },
        {
          id: 'proj-php-01',
          slug: 'api-pdo',
          trackSlug: 'php',
          trackName: 'PHP',
          title: 'API REST com PDO',
          tagline: 'SQLite seguro',
          difficulty: 'avancado',
          estimatedHours: 6,
          technologies: ['PHP 8.4', 'SQLite'],
          status: 'concluido',
        },
      ],
    });

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ProjectsCatalogPage />
      </MemoryRouter>
    );

    expect(await screen.findByText('Landing Page Semântica')).toBeInTheDocument();
    expect(screen.getByText('API REST com PDO')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Trilha'), 'php');
    expect(screen.queryByText('Landing Page Semântica')).not.toBeInTheDocument();
    expect(screen.getByText('API REST com PDO')).toBeInTheDocument();
  });

  it('ProjectStudioPage marca passos concluídos via PUT /projects/:id/progress', async () => {
    vi.mocked(api.getProject).mockResolvedValueOnce(mockProjectDetail);
    vi.mocked(api.updateProjectProgress).mockResolvedValueOnce({
      projectId: 'proj-html-css-01',
      trackSlug: 'html-css',
      status: 'em_andamento',
      completedStepIds: ['step-1'],
      challengePassed: false,
      updatedAt: '2026-12-16T10:05:00.000Z',
    });

    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/trilhas/html-css/projetos/proj-html-css-01']}>
        <Routes>
          <Route path="/trilhas/:slug/projetos/:projectId" element={<ProjectStudioPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText('Landing Page com CSS Grid')).toBeInTheDocument();

    const checkbox = screen.getByRole('checkbox');
    await user.click(checkbox);

    expect(api.updateProjectProgress).toHaveBeenCalledWith('proj-html-css-01', {
      trackSlug: 'html-css',
      status: 'em_andamento',
      completedStepIds: ['step-1'],
      challengePassed: false,
    });
  });
});
