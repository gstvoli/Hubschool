import { LessonExercise, TrackData, TrackProject } from '../../src/schemas/trackSchema.js';

function makeExercises(
  slug: TrackData['slug'],
  lessonId: string,
  practiceMode: TrackData['modules'][0]['lessons'][0]['practice']['mode'],
  isStaticOnly: boolean
): LessonExercise[] {
  const starterCode =
    practiceMode === 'local-php'
      ? "<?php\ndeclare(strict_types=1);\n"
      : practiceMode === 'local-python'
        ? '# Python\n'
        : practiceMode === 'web-html-css'
          ? ''
          : practiceMode === 'arch-case'
            ? '# ADR\n## Contexto\n'
            : 'console.log("init");\n';

  const solCode =
    practiceMode === 'local-php'
      ? "<?php\ndeclare(strict_types=1);\nfunction solveEx(): string { return 'ok'; }\necho solveEx();\n"
      : practiceMode === 'local-python'
        ? "def solveEx() -> str:\n    return 'ok'\nprint(solveEx())\n"
        : practiceMode === 'web-html-css'
          ? ''
          : practiceMode === 'arch-case'
            ? '# ADR 01\n## Decisão\nsolveEx: Adotar Ports & Adapters.\n## Consequências\nTrade-off documentado.\n'
            : 'const solveEx = () => "ok";\nconsole.log(solveEx());\n';

  const codeExercises: LessonExercise[] = [1, 2, 3].map((n) => ({
    id: `${lessonId}-ex0${n}`,
    number: n,
    title: `Prática ${n} de ${slug}`,
    difficulty: n === 1 ? 'iniciante' : n === 2 ? 'intermediario' : 'avancado',
    kind: 'code',
    prompt: `Resolva o exercício prático ${n} usando ${slug}.`,
    hint: 'Revise a seção teórica da aula.',
    starterFiles: {
      ...(isStaticOnly
        ? {}
        : {
            html: '<section class="card"><p>Base</p></section>',
            css: '.card { padding: 1rem; }',
          }),
      code: starterCode,
    },
    ...(practiceMode === 'web-html-css'
      ? {
          solutionHtml: '<section class="card"><h2>Resolvido</h2></section>',
          solutionCss: '.card { display: grid; gap: 1rem; }',
          solutionCode: '',
        }
      : {
          solutionCode: solCode,
        }),
    checks: [
      {
        id: `ex-chk-${n}-1`,
        description:
          practiceMode === 'web-html-css'
            ? 'Usa display: grid no CSS'
            : 'Contém solveEx',
        type: 'code-includes',
        target: practiceMode === 'web-html-css' ? 'display: grid' : 'solveEx',
      },
    ],
  }));

  const quizExercises: LessonExercise[] = [4, 5, 6].map((n) => ({
    id: `${lessonId}-ex0${n}`,
    number: n,
    title: `Quiz ${n} de ${slug}`,
    difficulty: n === 4 ? 'iniciante' : n === 5 ? 'intermediario' : 'avancado',
    kind: 'quiz',
    prompt: `Pergunta conceitual ${n} sobre ${slug}?`,
    hint: 'Considere as boas práticas oficiais.',
    options: ['Opção A', 'Opção B (correta)', 'Opção C', 'Opção D'],
    correctOptionIndex: 1,
    explanation: `Explicação detalhada da questão ${n} em ${slug}.`,
  }));

  return [...codeExercises, ...quizExercises];
}

function makeProjects(
  slug: TrackData['slug'],
  name: string,
  executionMode: TrackData['executionMode'],
  practiceMode: TrackData['modules'][0]['lessons'][0]['practice']['mode']
): TrackProject[] {
  const isLocal = executionMode === 'local-lab';
  const isStaticOnly = isLocal || executionMode === 'architecture-studio';
  const ext =
    practiceMode === 'web-html-css'
      ? 'index.html'
      : practiceMode === 'web-js'
        ? 'app.js'
        : practiceMode === 'web-ts'
          ? 'main.ts'
          : practiceMode === 'local-node'
            ? 'server.mjs'
            : practiceMode === 'local-python'
              ? 'app.py'
              : practiceMode === 'arch-case'
                ? 'adr-projeto.md'
                : 'app.php';

  const starterCode =
    practiceMode === 'local-php'
      ? "<?php\ndeclare(strict_types=1);\necho 'Projeto';\n"
      : practiceMode === 'local-python'
        ? "print('Projeto')\n"
        : practiceMode === 'web-html-css'
          ? ''
          : practiceMode === 'arch-case'
            ? '# Projeto Arquitetural\n'
            : 'console.log("Projeto");\n';

  const solutionCode =
    practiceMode === 'local-php'
      ? "<?php\ndeclare(strict_types=1);\nfunction buildProject(): string { return 'Projeto ok'; }\necho buildProject();\n"
      : practiceMode === 'local-python'
        ? "def buildProject() -> str:\n    return 'Projeto ok'\nprint(buildProject())\n"
        : practiceMode === 'web-html-css'
          ? ''
          : practiceMode === 'web-ts'
            ? "const buildProject = (): string => 'Projeto ok';\nconsole.log(buildProject());\n"
            : practiceMode === 'arch-case'
              ? '# Projeto Arquitetural\n## Decisão buildProject\nC4 + Outbox + Circuit Breaker.\n'
              : "const buildProject = () => 'Projeto ok';\nconsole.log(buildProject());\n";

  return [1, 2, 3, 4].map((idx) => ({
    id: `proj-${slug}-0${idx}`,
    slug: `projeto-${slug}-0${idx}`,
    title: `Projeto ${idx} — ${name} Aplicado`,
    tagline: `Aplicação prática ${idx} com ${name}`,
    difficulty: idx === 1 ? 'iniciante' : idx <= 3 ? 'intermediario' : 'avancado',
    estimatedHours: idx + 1,
    technologies:
      practiceMode === 'web-html-css'
        ? ['HTML5', 'CSS3', 'Grid']
        : practiceMode === 'arch-case'
          ? ['C4 Model', 'ADR', 'OpenTelemetry']
          : [name, 'HTML5', 'CSS3'],
    overviewMarkdown: `# Projeto ${idx}\n\nConstrução completa integrando ${name} e arquitetura moderna.`,
    learningOutcomes: [`Dominar projeto ${idx} em ${name}`],
    steps: [1, 2, 3, 4].map((s) => ({
      id: `step-${s}`,
      title: `Passo ${s}`,
      descriptionMarkdown: `Implementar etapa ${s} do projeto ${idx}.`,
      deliverable: `Entrega da etapa ${s}`,
    })),
    practice: {
      mode: practiceMode,
      title: `Implementação do Projeto ${idx}`,
      instructions: 'Complete todos os requisitos do projeto.',
      files: {
        filename: ext,
        ...(isStaticOnly
          ? {}
          : {
              html: '<main class="project-root"></main>',
              css: '.project-root { display: grid; }',
            }),
        code: starterCode,
      },
      ...(practiceMode === 'web-html-css'
        ? {
            solutionHtml: '<main class="project-root"><h1>Projeto Final</h1></main>',
            solutionCss: '.project-root { display: grid; grid-template-columns: 1fr; }',
          }
        : {}),
      solutionCode,
      expectedConsoleOutput:
        practiceMode === 'web-html-css' || practiceMode === 'arch-case' ? [] : ['Projeto ok'],
      checks: [
        {
          id: `proj-chk-${idx}-1`,
          description:
            practiceMode === 'web-html-css'
              ? 'Contém grid-template-columns no CSS'
              : 'Contém buildProject',
          type: 'code-includes',
          target: practiceMode === 'web-html-css' ? 'grid-template-columns' : 'buildProject',
        },
      ],
      ...(isLocal
        ? {
            localLab: {
              prerequisites: [`${name} instalado`],
              quickCreatePowerShell: `Set-Content ${ext} "..."`,
              quickCreateBash: `echo "..." > ${ext}`,
              runCommand: slug === 'php' ? `php ${ext}` : slug === 'python' ? `python ${ext}` : `node ${ext}`,
              howToVerifyLocally: ['Conferir saída Projeto ok'],
              troubleshooting: ['Verificar versão instalada'],
            },
          }
        : {}),
    },
    references: [
      { title: `Documentação Oficial ${name}`, url: 'https://developer.mozilla.org/' },
      { title: `Guia Prático ${name}`, url: 'https://web.dev/' },
    ],
  }));
}

function makeBaseTrack(
  slug: TrackData['slug'],
  name: string,
  category: TrackData['category'],
  executionMode: TrackData['executionMode'],
  recommendedOrder: number,
  practiceMode: TrackData['modules'][0]['lessons'][0]['practice']['mode']
): TrackData {
  const isLocal = executionMode === 'local-lab';
  const isStaticOnly = isLocal || executionMode === 'architecture-studio';
  const ext =
    practiceMode === 'web-html-css'
      ? 'index.html'
      : practiceMode === 'web-js'
        ? 'app.js'
        : practiceMode === 'web-ts'
          ? 'main.ts'
          : practiceMode === 'local-node'
            ? 'index.mjs'
            : practiceMode === 'local-python'
              ? 'index.py'
              : practiceMode === 'arch-case'
                ? 'adr-estudo-caso.md'
                : 'index.php';

  const sampleCode =
    practiceMode === 'local-php'
      ? "<?php\ndeclare(strict_types=1);\necho 'Hello Hubschool';\n"
      : practiceMode === 'local-python'
        ? "print('Hello Hubschool')\n"
        : practiceMode === 'web-html-css'
          ? ''
          : practiceMode === 'arch-case'
            ? '# ADR Estudo de Caso\n## Contexto\n'
            : "const msg = 'Hello Hubschool';\nconsole.log(msg);\n";

  const solutionCode =
    practiceMode === 'local-php'
      ? "<?php\ndeclare(strict_types=1);\nfunction greet(string $name): string { return 'Olá ' . $name; }\necho greet('Dev');\n"
      : practiceMode === 'local-python'
        ? "def greet(name: str) -> str:\n    return f'Olá {name}'\nprint(greet('Dev'))\n"
        : practiceMode === 'web-html-css'
        ? ''
        : practiceMode === 'web-ts'
          ? "const greet = (name: string): string => `Olá ${name}`;\nconsole.log(greet('Dev'));\n"
          : practiceMode === 'arch-case'
            ? '# ADR Estudo de Caso\n## Decisão greet\nAplicar Olá Arquitetura Limpa.\n'
            : "const greet = (name) => `Olá ${name}`;\nconsole.log(greet('Dev'));\n";

  const lessonIds = [`${slug}-m1-01`, `${slug}-m1-02`];

  return {
    slug,
    name,
    category,
    tagline: `Trilha de ${name}`,
    versionFocus: '2026',
    executionMode,
    recommendedOrder,
    overview: {
      summary: `Resumo técnico de ${name}`,
      howItWorks: `Como ${name} funciona internamente (Event Loop / Render Tree / Trade-offs)`,
      useCases: ['Aplicações modernas'],
      whenNotToUse: ['Casos inadequados'],
      prerequisites: ['Lógica básica'],
      ecosystem: {
        packageManager: slug === 'php' ? 'Composer' : slug === 'arquitetura-software' ? 'ADR / C4' : 'npm',
        officialDocsUrl: 'https://developer.mozilla.org/',
        keyTools: [
          {
            name: 'VS Code',
            category: 'Editor',
            description: 'IDE recomendada',
          },
        ],
      },
      officialReferences: [
        { title: 'MDN Web Docs', url: 'https://developer.mozilla.org/' },
        { title: 'web.dev', url: 'https://web.dev/' },
        { title: 'W3C', url: 'https://www.w3.org/' },
        { title: 'Martin Fowler', url: 'https://martinfowler.com/' },
      ],
    },
    roadmap: [
      {
        level: 'iniciante',
        title: 'Base',
        milestones: ['Sintaxe e fundamentos essenciais'],
      },
    ],
    localSetupGuide: {
      windows: ['Instalar via winget'],
      linuxMac: ['Instalar via gerenciador'],
      verifyCommand: slug === 'php' ? 'php -v' : slug === 'python' ? 'python --version' : 'node -v',
      ideRecommendations: ['VS Code'],
      commonSetupErrors: [
        {
          problem: 'Comando não encontrado',
          fix: 'Adicionar ao PATH',
        },
      ],
    },
    cheatsheet: [
      {
        category: 'Essenciais',
        items: [
          {
            label: 'Saída padrão',
            snippet: 'console.log("ok")',
            note: `Imprime saída em ${name}`,
          },
        ],
      },
    ],
    commonPitfalls: [
      {
        title: `Armadilha comum em ${name}`,
        badExample: 'var x = 1;',
        goodExample: 'const x = 1;',
        explanation: 'Evite escopo vazado e mutações acidentais.',
      },
    ],
    glossary: [
      {
        term: `Runtime ${name}`,
        definition: `Ambiente de execução para ${name} com Event Loop ou SAPI.`,
      },
    ],
    modules: [
      {
        id: `${slug}-m1`,
        title: `Módulo 1 de ${name}`,
        level: 'iniciante',
        description: 'Fundamentos',
        lessons: lessonIds.map((lessonId, idx) => ({
          id: lessonId,
          title: idx === 0 ? `Introdução a ${name}` : `Prática Avançada em ${name}`,
          level: idx === 0 ? 'iniciante' : 'intermediario',
          estimatedMinutes: idx === 0 ? 15 : 20,
          objectives: ['Entender fundamentos'],
          contentMarkdown: `# ${lessonId}\n\nConceitos base e Event Loop em ${name}.`,
          keyTakeaways: ['Dominar sintaxe inicial'],
          references: [
            { title: `Ref 1 ${name}`, url: 'https://developer.mozilla.org/' },
            { title: `Ref 2 ${name}`, url: 'https://web.dev/' },
          ],
          practice: {
            mode: practiceMode,
            title: `Prática ${idx + 1} de ${name}`,
            instructions: 'Implemente a solução.',
            files: {
              filename: ext,
              ...(isStaticOnly
                ? {}
                : { html: '<main id="app"></main>', css: 'body { margin: 0; }' }),
              code: sampleCode,
            },
            ...(practiceMode === 'web-html-css'
              ? {
                  solutionHtml: '<main id="app"><h1>Olá</h1></main>',
                  solutionCss: '#app { display: flex; }',
                }
              : {}),
            solutionCode,
            expectedConsoleOutput:
              practiceMode === 'web-html-css' || practiceMode === 'arch-case' ? [] : ['Olá Dev'],
            checks:
              practiceMode === 'web-html-css'
                ? [
                    {
                      id: 'chk-1',
                      description: 'Contém <main',
                      type: 'code-includes',
                      target: '<main',
                    },
                    {
                      id: 'chk-2',
                      description: 'Usa display: flex',
                      type: 'code-regex',
                      target: 'display:\\s*flex',
                    },
                  ]
                : [
                    {
                      id: 'chk-1',
                      description: 'Define função/decisão greet',
                      type: 'code-includes',
                      target: 'greet',
                    },
                    {
                      id: 'chk-2',
                      description: 'Contém saudação Olá',
                      type: 'code-regex',
                      target: 'Olá',
                    },
                    ...(isStaticOnly
                      ? []
                      : [
                          {
                            id: 'chk-3',
                            description: 'Exibe Olá Dev no console',
                            type: 'output-includes' as const,
                            target: 'Olá Dev',
                          },
                        ]),
                  ],
            ...(isLocal
              ? {
                  localLab: {
                    prerequisites: [`${name} instalado`],
                    quickCreatePowerShell: `@'\n${sampleCode}'@ | Set-Content ${ext}`,
                    quickCreateBash: `cat <<'EOF' > ${ext}\n${sampleCode}EOF`,
                    runCommand: slug === 'php' ? `php ${ext}` : slug === 'python' ? `python ${ext}` : `node ${ext}`,
                    howToVerifyLocally: ['Conferir saída Olá Dev'],
                    troubleshooting: ['Verificar PATH'],
                  },
                }
              : {}),
          },
          exercises: makeExercises(slug, lessonId, practiceMode, isStaticOnly),
        })),
      },
    ],
    projects: makeProjects(slug, name, executionMode, practiceMode),
  };
}

export function createSampleTracks(): TrackData[] {
  return [
    makeBaseTrack('html-css', 'HTML5 & CSS3', 'desenvolvimento', 'web-playground', 1, 'web-html-css'),
    makeBaseTrack('javascript', 'JavaScript', 'desenvolvimento', 'web-playground', 2, 'web-js'),
    makeBaseTrack('typescript', 'TypeScript', 'desenvolvimento', 'web-playground', 3, 'web-ts'),
    makeBaseTrack('nodejs', 'Node.js', 'desenvolvimento', 'local-lab', 4, 'local-node'),
    makeBaseTrack('php', 'PHP', 'desenvolvimento', 'local-lab', 5, 'local-php'),
    makeBaseTrack('python', 'Python', 'desenvolvimento', 'local-lab', 6, 'local-python'),
    makeBaseTrack(
      'arquitetura-software',
      'Arquitetura de Software',
      'arquitetura',
      'architecture-studio',
      7,
      'arch-case'
    ),
  ];
}
