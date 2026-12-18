import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '../context/ThemeContext';
import { Layout } from '../components/Layout';
import { DashboardPage } from '../pages/DashboardPage';
import { LessonStudioPage } from '../pages/LessonStudioPage';
import { api } from '../api/client';
import type { DashboardResponse, LessonDetailResponse } from '../types/hubschool';

vi.mock('../api/client', () => ({
  api: {
    getDashboard: vi.fn(),
    getLesson: vi.fn(),
    updateExerciseProgress: vi.fn(),
    updateProgress: vi.fn(),
    saveNote: vi.fn(),
    addBookmark: vi.fn(),
    removeBookmark: vi.fn(),
    createSnippet: vi.fn(),
  },
}));

const mockArchLesson: LessonDetailResponse = {
  track: {
    slug: 'arquitetura-software',
    name: 'Arquitetura de Software',
    category: 'arquitetura',
    executionMode: 'architecture-studio',
  },
  module: {
    id: 'arch-m1',
    title: 'Fundamentos, Qualidade, SOLID e C4',
  },
  lesson: {
    id: 'arch-m1-01-fundamentos-qualidade-c4-adr',
    title: 'Fundamentos, ISO 25010, C4 Model & ADRs',
    level: 'iniciante',
    estimatedMinutes: 30,
    objectives: ['Avaliar trade-offs arquiteturais e registrar ADRs'],
    contentMarkdown: '## Trade-offs\n\nToda decisão arquitetural troca um atributo por outro.',
    keyTakeaways: ['ADRs documentam contexto, decisão e consequências'],
    references: [{ title: 'C4 Model', url: 'https://c4model.com/' }],
    exercises: [
      {
        id: 'arch-m1-01-ex01',
        number: 1,
        title: 'Propósito de um ADR',
        difficulty: 'iniciante',
        kind: 'quiz',
        prompt: 'Qual é o objetivo principal de um Architecture Decision Record (ADR)?',
        hint: 'Pense em histórico e contexto da decisão.',
        options: [
          'Substituir o código-fonte do sistema',
          'Registrar contexto, decisão e trade-offs de uma escolha arquitetural',
          'Configurar variáveis de ambiente no servidor',
          'Gerar diagramas UML automaticamente a partir do banco',
        ],
        correctOptionIndex: 1,
        explanation: 'ADRs capturam o porquê da decisão, alternativas avaliadas e consequências.',
      },
      {
        id: 'arch-m1-01-ex02',
        number: 2,
        title: 'Nível 1 do C4 Model',
        difficulty: 'iniciante',
        kind: 'quiz',
        prompt: 'O diagrama de Contexto do Sistema (C4 Nível 1) mostra:',
        options: [
          'Classes e métodos internos',
          'O sistema como caixa preta, seus usuários e sistemas externos',
          'Tabelas e índices SQL detalhados',
          'Containers Docker e pods Kubernetes apenas',
        ],
        correctOptionIndex: 1,
        explanation: 'O Nível 1 (Contexto) foca em pessoas e integrações externas ao redor do sistema.',
      },
      {
        id: 'arch-m1-01-ex03',
        number: 3,
        title: 'Escrever Trade-off C4',
        difficulty: 'intermediario',
        kind: 'code',
        prompt: 'Documente o container API Gateway no ADR.',
        starterFiles: { filename: 'ex03-c4.md', code: '# C4\n' },
        solutionCode: '# C4\nContainer: API Gateway com Rate Limiting.',
        checks: [
          {
            id: 'chk-ex3',
            description: 'Cita API Gateway',
            type: 'code-includes',
            target: 'API Gateway',
          },
        ],
      },
    ],
    practice: {
      mode: 'arch-case',
      title: 'ADR-001: Monólito Modular',
      instructions: 'Preencha as seções Contexto, Decisão e Consequências do ADR.',
      files: {
        filename: 'adr-001.md',
        code: '# ADR-001\n\n## Contexto\nTODO\n',
      },
      solutionCode:
        '# ADR-001\n\n## Contexto\nTime enxuto.\n\n## Decisão\nMonólito Modular.\n\n## Consequências\nDeploy simples.',
      expectedConsoleOutput: [],
      checks: [
        {
          id: 'chk-decisao',
          description: 'Inclui seção Decisão',
          type: 'code-includes',
          target: '## Decisão',
        },
        {
          id: 'chk-conseq',
          description: 'Inclui seção Consequências',
          type: 'code-regex',
          target: '^##\\s+Consequências',
        },
      ],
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

const mockArchDashboard: DashboardResponse = {
  totals: {
    tracks: 2,
    lessons: 20,
    completedLessons: 1,
    challengesPassed: 1,
    savedSnippets: 0,
    bookmarks: 0,
    exercises: 120,
    completedExercises: 5,
    projects: 8,
    completedProjects: 0,
  },
  tracks: [
    {
      slug: 'javascript',
      name: 'JavaScript',
      tagline: 'Linguagem da Web',
      versionFocus: 'ES2024+',
      category: 'desenvolvimento',
      executionMode: 'web-playground',
      recommendedOrder: 2,
      modulesCount: 4,
      lessonsCount: 12,
      completedLessons: 1,
      challengesPassed: 1,
      progressPercent: 8,
    },
    {
      slug: 'arquitetura-software',
      name: 'Arquitetura de Software',
      tagline: 'C4, SOLID, Clean/Hexagonal, DDD e Sistemas Distribuídos',
      versionFocus: 'C4, SOLID, DDD',
      category: 'arquitetura',
      executionMode: 'architecture-studio',
      recommendedOrder: 6,
      modulesCount: 4,
      lessonsCount: 10,
      completedLessons: 0,
      challengesPassed: 0,
      progressPercent: 0,
      exercisesCount: 110,
      completedExercises: 0,
      projectsCount: 4,
      completedProjects: 0,
    },
  ],
  recentProgress: [],
  bookmarkedLessons: [],
};

describe('Seção Arquitetura de Software, Navbar por Categoria e Estúdio Quiz/ADR', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('usa dropdown aninhado Trilhas -> Desenvolvimento/Arquitetura (sem segunda barra) e separa seções no Dashboard', async () => {
    vi.mocked(api.getDashboard).mockResolvedValueOnce(mockArchDashboard);
    const user = userEvent.setup();

    render(
      <ThemeProvider>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<DashboardPage />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </ThemeProvider>
    );

    // Segunda barra antiga foi removida
    expect(screen.queryByLabelText('Trilhas por categoria')).not.toBeInTheDocument();

    // Abre dropdown Trilhas (Nível 1: Desenvolvimento e Arquitetura)
    await user.click(screen.getByRole('button', { name: 'Trilhas' }));
    const devItem = screen.getByRole('menuitem', { name: 'Desenvolvimento' });
    const archItem = screen.getByRole('menuitem', { name: 'Arquitetura' });
    expect(devItem).toBeInTheDocument();
    expect(archItem).toBeInTheDocument();

    // Abre Nível 2 de Desenvolvimento
    await user.click(devItem);
    const devMenu = screen.getByRole('menu', { name: 'Ferramentas de Desenvolvimento' });
    expect(within(devMenu).getByRole('link', { name: 'HTML & CSS' })).toHaveAttribute(
      'href',
      '/trilhas/html-css'
    );
    expect(within(devMenu).getByRole('link', { name: 'JS' })).toHaveAttribute(
      'href',
      '/trilhas/javascript'
    );
    expect(within(devMenu).getByRole('link', { name: 'TS' })).toHaveAttribute(
      'href',
      '/trilhas/typescript'
    );
    expect(within(devMenu).getByRole('link', { name: 'Node.js' })).toHaveAttribute(
      'href',
      '/trilhas/nodejs'
    );
    expect(within(devMenu).getByRole('link', { name: 'PHP' })).toHaveAttribute(
      'href',
      '/trilhas/php'
    );
    expect(within(devMenu).getByRole('link', { name: 'Python' })).toHaveAttribute(
      'href',
      '/trilhas/python'
    );

    // Abre Nível 2 de Arquitetura
    await user.click(archItem);
    const archMenu = screen.getByRole('menu', { name: 'Ferramentas de Arquitetura' });
    expect(
      within(archMenu).getByRole('link', { name: 'Arquitetura de Software' })
    ).toHaveAttribute('href', '/trilhas/arquitetura-software');

    expect(
      await screen.findByRole('heading', { name: 'Desenvolvimento Web & Backend' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Arquitetura & Engenharia de Software' })
    ).toBeInTheDocument();
    expect(screen.getByText('Estudo de Caso & Quiz')).toBeInTheDocument();
  });

  it('executa fluxo de múltipla escolha e validação de ADR no ArchitectureCaseStudio', async () => {
    vi.mocked(api.getLesson).mockResolvedValueOnce(mockArchLesson);
    vi.mocked(api.updateExerciseProgress).mockResolvedValueOnce({
      exerciseId: 'arch-m1-01-ex01',
      lessonId: 'arch-m1-01-fundamentos-qualidade-c4-adr',
      trackSlug: 'arquitetura-software',
      completed: true,
      selectedOption: 1,
      updatedAt: '2026-12-16T18:10:00.000Z',
    });
    vi.mocked(api.updateProgress).mockResolvedValueOnce({
      lessonId: 'arch-m1-01-fundamentos-qualidade-c4-adr',
      trackSlug: 'arquitetura-software',
      status: 'em_andamento',
      challengePassed: true,
      updatedAt: '2026-12-16T18:11:00.000Z',
    });

    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <MemoryRouter
          initialEntries={['/trilhas/arquitetura-software/aulas/arch-m1-01-fundamentos-qualidade-c4-adr']}
        >
          <Routes>
            <Route path="/trilhas/:slug/aulas/:lessonId" element={<LessonStudioPage />} />
          </Routes>
        </MemoryRouter>
      </ThemeProvider>
    );

    // Aba 1 padrão: Questões de Múltipla Escolha
    expect(
      await screen.findByRole('tab', { name: /Questões de Múltipla Escolha \(0\/3\)/ })
    ).toHaveAttribute('aria-selected', 'true');

    // Responde Questão 1
    await user.click(
      screen.getByLabelText(/Registrar contexto, decisão e trade-offs de uma escolha arquitetural/)
    );
    const confirmButtons = screen.getAllByRole('button', { name: 'Confirmar Resposta' });
    await user.click(confirmButtons[0]);

    expect(
      await screen.findByText(
        'ADRs capturam o porquê da decisão, alternativas avaliadas e consequências.'
      )
    ).toBeInTheDocument();
    expect(api.updateExerciseProgress).toHaveBeenCalledWith('arch-m1-01-ex01', {
      trackSlug: 'arquitetura-software',
      lessonId: 'arch-m1-01-fundamentos-qualidade-c4-adr',
      completed: true,
      selectedOption: 1,
    });

    // Alterna para Aba 2: Estudo de Caso & ADR Prático e valida ADR
    await user.click(screen.getByRole('tab', { name: /Estudo de Caso & ADR Prático/ }));
    await user.click(screen.getByRole('button', { name: 'Ver Solução Recomendada' }));
    await user.click(screen.getByRole('button', { name: 'Validar Estudo de Caso' }));

    expect(
      await screen.findByText('Estudo de caso validado e progresso salvo!')
    ).toBeInTheDocument();
    expect(api.updateProgress).toHaveBeenCalledWith(
      'arch-m1-01-fundamentos-qualidade-c4-adr',
      {
        trackSlug: 'arquitetura-software',
        status: 'em_andamento',
        challengePassed: true,
      }
    );

    // Verifica que a aba Exercícios não fica no painel esquerdo junto com Conteúdo e Anotações
    expect(screen.queryByRole('tab', { name: /^Exercícios/ })).not.toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Conteúdo da Aula/ })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Minhas Anotações/ })).toBeInTheDocument();

    // Minimiza painel direito após digitar no ADR e restaura sem perder dados
    const adrInput = screen.getByRole('textbox');
    await user.clear(adrInput);
    await user.type(adrInput, 'ADR-0001 rascunho preservado');

    await user.click(screen.getByRole('button', { name: 'Minimizar painel lateral' }));
    expect(
      screen.getByRole('complementary', { name: 'Menu lateral do painel de prática' })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Restaurar painel lateral' }));
    expect(screen.getByRole('textbox')).toHaveValue('ADR-0001 rascunho preservado');

    // Abre exercício kind="code" pela aba Questões de Múltipla Escolha no painel lateral
    await user.click(screen.getByRole('tab', { name: /Questões de Múltipla Escolha/ }));
    await user.click(screen.getByRole('button', { name: 'Praticar no Estudo de Caso' }));
    expect(
      screen.getByText('Praticando Exercício #3: Escrever Trade-off C4')
    ).toBeInTheDocument();
    expect(
      screen.getByRole('tab', { name: /Estudo de Caso & ADR Prático/ })
    ).toHaveAttribute('aria-selected', 'true');

    await user.click(screen.getByRole('button', { name: 'Ver Solução Recomendada' }));
    await user.click(screen.getByRole('button', { name: 'Validar Estudo de Caso' }));
    expect(api.updateExerciseProgress).toHaveBeenCalledWith('arch-m1-01-ex03', {
      trackSlug: 'arquitetura-software',
      lessonId: 'arch-m1-01-fundamentos-qualidade-c4-adr',
      completed: true,
    });
  });
});
