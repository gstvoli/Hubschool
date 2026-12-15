import { TrackData } from '../../src/schemas/trackSchema.js';

function makeBaseTrack(
  slug: TrackData['slug'],
  name: string,
  executionMode: TrackData['executionMode'],
  recommendedOrder: number,
  practiceMode: TrackData['modules'][0]['lessons'][0]['practice']['mode']
): TrackData {
  const isLocal = executionMode === 'local-lab';
  const ext =
    practiceMode === 'web-js'
      ? 'app.js'
      : practiceMode === 'web-ts'
        ? 'main.ts'
        : practiceMode === 'local-node'
          ? 'index.mjs'
          : 'index.php';

  const sampleCode =
    practiceMode === 'local-php'
      ? "<?php\ndeclare(strict_types=1);\necho 'Hello Hubschool';\n"
      : "const msg = 'Hello Hubschool';\nconsole.log(msg);\n";

  const solutionCode =
    practiceMode === 'local-php'
      ? "<?php\ndeclare(strict_types=1);\nfunction greet(string $name): string { return 'Olá ' . $name; }\necho greet('Dev');\n"
      : practiceMode === 'web-ts'
        ? "const greet = (name: string): string => `Olá ${name}`;\nconsole.log(greet('Dev'));\n"
        : "const greet = (name) => `Olá ${name}`;\nconsole.log(greet('Dev'));\n";

  return {
    slug,
    name,
    tagline: `Trilha de ${name}`,
    versionFocus: '2026',
    executionMode,
    recommendedOrder,
    overview: {
      summary: `Resumo técnico de ${name}`,
      howItWorks: `Como ${name} funciona internamente (Event Loop / Engine)`,
      useCases: ['Aplicações modernas'],
      whenNotToUse: ['Casos inadequados'],
      prerequisites: ['Lógica básica'],
      ecosystem: {
        packageManager: slug === 'php' ? 'Composer' : 'npm',
        officialDocsUrl: 'https://developer.mozilla.org/',
        keyTools: [
          {
            name: 'VS Code',
            category: 'Editor',
            description: 'IDE recomendada',
          },
        ],
      },
    },
    roadmap: [
      {
        level: 'iniciante',
        title: 'Base',
        milestones: ['Sintaxe essencial'],
      },
    ],
    localSetupGuide: {
      windows: ['Instalar via winget'],
      linuxMac: ['Instalar via gerenciador'],
      verifyCommand: slug === 'php' ? 'php -v' : 'node -v',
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
        lessons: [
          {
            id: `${slug}-m1-01`,
            title: `Introdução a ${name}`,
            level: 'iniciante',
            estimatedMinutes: 15,
            objectives: ['Entender fundamentos'],
            contentMarkdown: `# Introdução a ${name}\n\nConceitos base e Event Loop.`,
            keyTakeaways: ['Dominar sintaxe inicial'],
            practice: {
              mode: practiceMode,
              title: `Prática 1 de ${name}`,
              instructions: 'Implemente a função greet.',
              files: {
                filename: ext,
                ...(isLocal ? {} : { html: '<div id="app"></div>', css: 'body { margin: 0; }' }),
                code: sampleCode,
              },
              solutionCode,
              expectedConsoleOutput: ['Olá Dev'],
              checks: [
                {
                  id: 'chk-1',
                  description: 'Define função greet',
                  type: 'code-includes',
                  target: 'greet',
                },
                {
                  id: 'chk-2',
                  description: 'Contém saudação Olá',
                  type: 'code-regex',
                  target: 'Olá',
                },
                ...(isLocal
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
                      runCommand: slug === 'php' ? `php ${ext}` : `node ${ext}`,
                      howToVerifyLocally: ['Conferir saída Olá Dev'],
                      troubleshooting: ['Verificar PATH'],
                    },
                  }
                : {}),
            },
          },
          {
            id: `${slug}-m1-02`,
            title: `Prática Avançada em ${name}`,
            level: 'intermediario',
            estimatedMinutes: 20,
            objectives: ['Praticar lógica'],
            contentMarkdown: `# Prática 2\n\nConteúdo intermediário.`,
            keyTakeaways: ['Boas práticas'],
            practice: {
              mode: practiceMode,
              title: `Prática 2 de ${name}`,
              instructions: 'Implemente greet.',
              files: {
                filename: ext,
                code: sampleCode,
              },
              solutionCode,
              expectedConsoleOutput: ['Olá Dev'],
              checks: [
                {
                  id: 'chk-1',
                  description: 'Define greet',
                  type: 'code-includes',
                  target: 'greet',
                },
              ],
              ...(isLocal
                ? {
                    localLab: {
                      prerequisites: [`${name} instalado`],
                      quickCreatePowerShell: `Set-Content ${ext} "..."`,
                      quickCreateBash: `echo "..." > ${ext}`,
                      runCommand: slug === 'php' ? `php ${ext}` : `node ${ext}`,
                      howToVerifyLocally: ['Verificar terminal'],
                      troubleshooting: ['Verificar versão'],
                    },
                  }
                : {}),
            },
          },
        ],
      },
    ],
  };
}

export function createSampleTracks(): TrackData[] {
  return [
    makeBaseTrack('javascript', 'JavaScript', 'web-playground', 1, 'web-js'),
    makeBaseTrack('typescript', 'TypeScript', 'web-playground', 2, 'web-ts'),
    makeBaseTrack('nodejs', 'Node.js', 'local-lab', 3, 'local-node'),
    makeBaseTrack('php', 'PHP', 'local-lab', 4, 'local-php'),
  ];
}
