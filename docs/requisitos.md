# Requisitos do Projeto — Hubschool

**Versão:** 2.0  
**Autor:** Analista de Requisitos (`@requisitos`)  
**Status:** Especificação oficial v2.0 para arquitetura, currículos, implementação e QA

---

## 1. Visão Geral e Escopo

O **Hubschool** é uma plataforma educacional **100% local e offline** para estudo estruturado, resolução de exercícios e construção de projetos práticos de programação, com **5 trilhas tecnológicas** ordenadas pedagogicamente:
1. **HTML5 & CSS3** (`HTML5 Semântico & CSS3 Moderno`, `executionMode: "web-playground"`, `recommendedOrder: 1`)
2. **JavaScript** (`ES2024+ & Web APIs`, `executionMode: "web-playground"`, `recommendedOrder: 2`)
3. **TypeScript** (`TypeScript 5.x`, `executionMode: "web-playground"`, `recommendedOrder: 3`)
4. **Node.js** (`Node.js 22–26`, `executionMode: "local-lab"`, `recommendedOrder: 4`)
5. **PHP** (`PHP 8.3–8.5`, `executionMode: "local-lab"`, `recommendedOrder: 5`)

### 1.1 Objetivos do MVP e da Evolução v2.0
- Oferecer um **Raio-X técnico completo** de cada tecnologia: funcionamento interno ("por baixo dos panos"), ecossistema, referências oficiais verificadas (`officialReferences`), quando usar e quando evitar, guia de instalação no PC (Windows, Linux e macOS), armadilhas comuns, cheatsheet e glossário.
- Estruturar **módulos progressivos** por trilha (mínimo de 4 módulos e 8+ aulas por trilha), com conteúdo didático aprofundado em Markdown rico, referências por aula (`references`), objetivos claros, *key takeaways* e prática integrada em estúdio *split-pane*.
- Disponibilizar **bateria de exercícios por aula** (`6` a `12` exercícios por aula, sendo >= 60% das aulas com `12` exercícios), combinando desafios práticos de código (`kind: "code"`) e quizzes comentados (`kind: "quiz"`).
- Disponibilizar **4 projetos práticos multilinguagem por trilha** (`20` projetos no total), com marcos passo a passo, catálogo filtrável (`/projetos`) e estúdio interativo dedicado.
- Executar exercícios e projetos de **HTML5 & CSS3**, **JavaScript** e **TypeScript** diretamente no navegador com **isolamento estrito de sandbox** e **compilação real de TypeScript** no cliente.
- Viabilizar prática segura de **Node.js** e **PHP** por meio de **Laboratório Guiado para PC**, combinando verificação estática de código no cliente, download de arquivo e geração dinâmica de scripts 1-clique (PowerShell e Bash) com o código atual do aluno.
- Persistir localmente em **SQLite nativo (`node:sqlite`)** o progresso de aulas, desafios, exercícios (`exercise_progress`) e projetos (`project_progress`), anotações por aula, favoritos e **Caderno de Snippets**, além de oferecer **busca global** unificada e **Modo Escuro com 7 temas**.

### 1.2 Fora de Escopo
- Execução remota ou local de código arbitrário de usuário pelo servidor backend (proibido por segurança — zero RCE).
- Contas multiusuário, autenticação remota, deploy em nuvem ou sincronização externa.
- Execução de linguagens que dependam de containers Docker, VMs pesadas ou compiladores C/C++ (`node-gyp`).
- Correção automática por execução de binários `node` ou `php` dentro do processo do portal web.

---

## 2. Atores e Ambientes de Execução

| Ator / Componente | Papel no Sistema |
| :--- | :--- |
| **Estudante / Desenvolvedor Local** | Navega pelas 5 trilhas, estuda aulas aprofundadas, resolve exercícios (`code` e `quiz`), constrói os 20 projetos práticos, gera scripts para rodar Node/PHP no próprio terminal e personaliza tema visual, notas, favoritos e snippets. |
| **Frontend Portal (`localhost:5173`)** | Interface React em PT-BR com 7 temas visuais, renderização segura de Markdown, compilação client-side de TypeScript (`ts.transpileModule`), sandbox `<iframe>` isolada (`web-html-css`, `web-js`, `web-ts`), verificadores estáticos e gerador dinâmico de scripts PowerShell/Bash. |
| **Backend API (`127.0.0.1:3001`)** | Servidor Express + Zod responsável por servir e validar o catálogo estático (`content/*.json`), executar buscas textuais (aulas, cheatsheets, armadilhas, glossário, exercícios e projetos) e persistir estado do estudante no banco `node:sqlite`. |
| **Runtime Local do PC (Node.js / PHP)** | Interpretador instalado na própria máquina do estudante, acionado manualmente pelo usuário fora do portal usando os arquivos baixados ou os scripts 1-clique do Laboratório Guiado. |

---

## 3. Requisitos Funcionais (RF-01 a RF-24)

### 3.1 Catálogo, Dashboard e Progressão Pedagógica

- **RF-01 — Catálogo das 5 Trilhas**  
  O sistema deve carregar de arquivos JSON estruturados (`content/<slug>.json`) as 5 trilhas ordenadas por `recommendedOrder`:
  1. `html-css` (`HTML5 & CSS3`, `HTML5 Semântico & CSS3 Moderno`, `executionMode: "web-playground"`, `recommendedOrder: 1`)
  2. `javascript` (`JavaScript`, `ES2024+ & Web APIs`, `executionMode: "web-playground"`, `recommendedOrder: 2`)
  3. `typescript` (`TypeScript`, `TypeScript 5.x`, `executionMode: "web-playground"`, `recommendedOrder: 3`)
  4. `nodejs` (`Node.js`, `Node.js 22–26`, `executionMode: "local-lab"`, `recommendedOrder: 4`)
  5. `php` (`PHP`, `PHP 8.3–8.5`, `executionMode: "local-lab"`, `recommendedOrder: 5`)

- **RF-02 — Dashboard Geral (`/`)**  
  Exibir visão consolidada contendo:
  - Cards de métricas totais: trilhas disponíveis, total de aulas, aulas concluídas, desafios aprovados, exercícios concluídos, projetos concluídos, snippets salvos e favoritos.
  - Cards das 5 trilhas com versão alvo (`versionFocus`), percentual de progresso, contagem de exercícios/projetos e badge clara diferenciando `Playground Web Ao Vivo` (`web-playground`) de `Laboratório Guiado PC` (`local-lab`).
  - Seções de acesso rápido para aulas em progresso/recentes e aulas favoritadas.

- **RF-03 — Grafo Visual de Pré-requisitos Pedagógicos**  
  O Dashboard e a visão de trilha devem apresentar a ordem pedagógica recomendada entre tecnologias (`HTML5 & CSS3 -> JavaScript -> TypeScript & Node.js` e `HTML5 & CSS3 -> PHP`), permitindo acesso livre a qualquer trilha enquanto orienta quem está iniciando a sequência ideal.

- **RF-04 — Healthcheck e Validação Estrita de Conteúdo**  
  - Expor `GET /api/v1/health` retornando estado operacional, `tracksCount`, `lessonsCount`, `exercisesCount`, `projectsCount` e `timestamp`.
  - Disponibilizar comando `validate:content` que audita os 5 arquivos `content/*.json` contra schema Zod rigoroso, garante unicidade global de `lesson.id`, `exercise.id` e `project.id`, verifica exatamente 4 projetos por trilha e comprova que todos os checks `code-includes` e `code-regex` (em aulas, exercícios `code` e projetos) passam contra a combinação `[solutionHtml ?? files.html ?? "", solutionCss ?? files.css ?? "", solutionCode ?? ""].join("\n")`.

### 3.2 Raio-X Tecnológico e Guias de Setup

- **RF-05 — Raio-X da Tecnologia (`/trilhas/:slug` — Aba *Como Funciona & Ecossistema*)**  
  Cada trilha deve apresentar:
  - Resumo objetivo (`summary`), links oficiais verificados (`overview.officialReferences`, mínimo 4 URLs reais) e explicação técnica profunda de como funciona por baixo dos panos (`howItWorks`):
    - **HTML5 & CSS3**: Parsing HTML -> DOM, CSSOM, Render Tree, Layout/Reflow, Paint, Compositing, Cascade/Specificity/`@layer` e Árvore de Acessibilidade (ARIA).
    - **JavaScript**: Call Stack, Memory Heap, Event Loop (Microtasks vs Macrotasks), engine V8/JIT, Web APIs/DOM, ESNext.
    - **TypeScript**: Structural Typing, pipeline do compilador (Scanner, Parser, Binder, Checker, Emitter), Type Erasure e flags `strict`.
    - **Node.js**: V8 + `libuv`, fases do Event Loop, I/O não-bloqueante vs Worker Threads, ESM vs CommonJS, APIs nativas (`node:sqlite`, `node:test`, `fetch`).
    - **PHP**: Zend Engine, OPcache/JIT, SAPI (CLI, servidor embutido `php -S`, PHP-FPM), modelo *shared-nothing* por requisição, tipagem moderna PHP 8.3–8.5 e Composer/PSR-4.
  - Lista de casos de uso ideais (`useCases`), cenários onde evitar (`whenNotToUse`), pré-requisitos (`prerequisites`) e mapa do ecossistema (`packageManager`, `officialDocsUrl`, `keyTools`).

- **RF-06 — Roadmap em 3 Níveis e Guia de Instalação Local (`localSetupGuide`)**  
  Exibir roadmap (`iniciante`, `intermediario`, `avancado`) e aba *Guia de Setup no PC* com:
  - Passo a passo específico para **Windows** (PowerShell, `winget`, configuração de PATH, uso de `npm.cmd`, VS Code + Live Server/DevTools) e **Linux/macOS**.
  - Comando de verificação (`verifyCommand`), recomendações de IDE/extensões e tabela de resolução de erros comuns de ambiente (`commonSetupErrors`).
  - Botão de cópia rápida para comandos de instalação e verificação.

- **RF-07 — Armadilhas Comuns (`commonPitfalls`)**  
  Aba dedicada exibindo por trilha os erros e antipadrões mais frequentes com comparação lado a lado `badExample` vs `goodExample` e explicação técnica do risco/solução.

- **RF-08 — Cheatsheet e Glossário Filtráveis**  
  Aba *Cheatsheet & Glossário* contendo comandos/sintaxes agrupados por categoria, definições técnicas no glossário, filtro rápido instantâneo na tela e botão para copiar qualquer snippet.

### 3.3 Módulos Progressivos, Estúdio da Aula e Exercícios

- **RF-09 — Módulos Progressivos e Metadados de Aula**  
  A aba *Módulos & Aulas* de `/trilhas/:slug` deve listar os módulos em ordem progressiva com nível (`iniciante`, `intermediario`, `avancado`), descrição, tempo estimado (`estimatedMinutes`), objetivos da aula, status atual (`nao_iniciado`, `em_andamento`, `concluido`), contagem de exercícios concluídos (`completedExercisesCount` / `exercisesCount`) e badge de desafio aprovado (`challengePassed`).

- **RF-10 — Estúdio Split-Pane da Aula (`/trilhas/:slug/aulas/:lessonId`)**  
  Interface dividida em dois painéis principais (lado a lado em desktop, empilhados em mobile):
  - **Painel Esquerdo (Conteúdo, Exercícios & Notas)**: título, nível, tempo estimado, objetivos de aprendizagem, renderização em Markdown rico (títulos, listas, tabelas, código inline, blocos de código com botão copiar, blockquotes), referências oficiais da aula (`lesson.references`), *key takeaways*, controles de favorito, conclusão manual, navegação para aula anterior/próxima, aba **`Exercícios (concluídos/total)`** e aba **`Minhas Anotações`**.
  - **Painel Direito (Prática Integrada)**: alterna automaticamente entre **Playground Web** (`web-html-css` / `web-js` / `web-ts`) e **Laboratório Guiado PC** (`local-node` / `local-php`) conforme `practice.mode` (ou conforme o exercício `kind: "code"` selecionado).

- **RF-11 — Exercícios por Aula (`code` e `quiz`) e Controle de Progresso**  
  - Cada aula deve possuir entre **6 e 12 exercícios** (`LessonExercise`), sendo **>= 60% das aulas com 12 exercícios**, distribuídos entre `kind: "code"` (com `starterFiles`, `solutionHtml?`, `solutionCss?`, `solutionCode`, `checks`) e `kind: "quiz"` (4 opções, `correctOptionIndex`, `explanation`).
  - Na aba *Exercícios*, o aluno pode responder quizzes com feedback imediato e explicação, ou clicar em **Praticar no Playground/Lab** em exercícios `code` para carregar o exercício no painel direito (com banner para retornar à prática principal da aula).
  - O progresso é salvo via `PUT /api/v1/progress/:lessonId` (aulas/desafios) e `PUT /api/v1/exercises/:exerciseId/progress` (exercícios concluídos e opção selecionada em quizzes).

### 3.4 Playground Web Split-Pane (HTML5/CSS3, JavaScript & TypeScript)

- **RF-12 — Editor Multi-abas Web (`web-html-css`, `web-js` e `web-ts`)**  
  Disponibilizar edição interativa de:
  - Código principal (`index.html`/`HTML`, `CSS` e `JS` no modo `web-html-css`; `app.js` ou `main.ts`, `HTML` e `CSS` nos modos `web-js`/`web-ts`).
  - Controles de produtividade: **Executar**, **Resetar Sandbox**, **Verificar Desafio**, **Restaurar Exemplo**, **Ver Solução** (preenchendo `solutionHtml`, `solutionCss` e `solutionCode` quando definidos) e **Salvar no Caderno**.

- **RF-13 — Execução Isolada em `<iframe sandbox="allow-scripts">` sem `allow-same-origin`**  
  - O preview deve renderizar via atributo `srcDoc` em `<iframe sandbox="allow-scripts">`, sendo **terminantemente proibido** incluir `allow-same-origin`.
  - Um script ponte interno ao `srcDoc` deve interceptar `console.log`, `console.info`, `console.warn`, `console.error`, `window.onerror` e `unhandledrejection`, enviando eventos serializados à janela pai via `window.postMessage`.
  - O console do playground deve limitar o histórico capturado a **no máximo 200 mensagens** por execução.
  - O mecanismo de verificação (`Verificar Desafio`) deve avaliar checks `output-includes`, `code-includes`, `code-regex` (sobre a concatenação de HTML, CSS e código principal) e `dom-selector` (consultado dentro do próprio iframe via `postMessage`).

- **RF-14 — Botão Resetar Sandbox (Kill-Switch de Loops e Timers)**  
  O botão **Resetar Sandbox** deve forçar a recriação completa do elemento `<iframe>` (por meio da alteração da `key` React do iframe), limpando console/preview e encerrando imediatamente timers ativos (`setInterval`, `setTimeout`), listeners ou laços travados na instância anterior.

- **RF-15 — Compilação TypeScript Real Client-Side (`web-ts`)**  
  Para aulas, exercícios e projetos no modo `web-ts`:
  - Executar `ts.transpileModule(code, { reportDiagnostics: true, compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None, strict: true } })` diretamente no navegador.
  - Exibir aba somente leitura **`JS Transpilado`** e painel de **Diagnósticos TS** com os erros/avisos reportados.

### 3.5 Laboratório Guiado para PC (Node.js & PHP)

- **RF-16 — Editor e Verificador Estático de Código (`local-node` e `local-php`)**  
  Disponibilizar editor para o arquivo da prática (`.mjs` ou `.php`) e botão **Verificar Código do Desafio** avaliando `code-includes` e `code-regex` no navegador. Ao passar em todos os checks, persistir `challengePassed: true` (ou exercício concluído) via API.

- **RF-17 — Saída Esperada no Terminal e Guia de Verificação**  
  Exibir bloco de **Saída Esperada no Terminal** (`expectedConsoleOutput`), lista de pré-requisitos (`localLab.prerequisites`), passos de verificação local (`howToVerifyLocally`) e resolução de problemas (`troubleshooting`).

- **RF-18 — Download do Arquivo de Prática**  
  Disponibilizar botão **Baixar Arquivo** que gera um download via `Blob` no navegador utilizando o `filename` configurado e o conteúdo atual do editor.

- **RF-19 — Scripts 1-Clique Dinâmicos em PowerShell e Bash**  
  Na aba **Guia Prático para Rodar no PC**, além dos comandos base de referência (`quickCreatePowerShell`, `quickCreateBash`, `runCommand`), gerar **dinamicamente** scripts 1-clique para **PowerShell** e **Bash** embutindo o **código atual editado pelo estudante**, permitindo criar o arquivo localmente e executá-lo com `node` ou `php` em um único comando copiado.

### 3.6 Projetos Práticos, Persistência SQLite, Busca Global e Temas

- **RF-20 — Anotações por Aula e Favoritos (`study_notes`, `bookmarks`)**  
  Permitir criar, editar e salvar anotações livres por aula (`PUT /api/v1/notes/:lessonId`, `GET /api/v1/notes`) e favoritar/desfavoritar aulas (`POST/DELETE /api/v1/bookmarks/:lessonId`), persistindo após reinicializações.

- **RF-21 — Projetos Práticos Multilinguagem (`/projetos` e `/trilhas/:slug/projetos/:projectId`)**  
  - Cada uma das 5 trilhas deve possuir **exatamente 4 projetos práticos** (20 projetos no total), combinando múltiplas tecnologias (`technologies`).
  - A aba *Projetos Práticos (4)* em `/trilhas/:slug` e a página unificada `/projetos` (com filtros por trilha, dificuldade e tecnologia) listam os projetos com status e progresso.
  - O estúdio `/trilhas/:slug/projetos/:projectId` apresenta roteiro (`overviewMarkdown`), resultados esperados (`learningOutcomes`), passos marcáveis (`steps`), referências e área prática integrada (`WebPlaygroundStudio` ou `LocalLabStudio`), salvando marcos e conclusão via `PUT /api/v1/projects/:projectId/progress`.

- **RF-22 — Caderno de Snippets, Playground Livre (`/playground`) e Temas Visuais**  
  - Rota `/playground` suportando os 4 modos (`web-html-css`, `web-js`, `web-ts`, `local-node`, `local-php` — cobrindo prática web e lab PC) e CRUD completo de snippets (`GET/POST/PUT/DELETE /api/v1/snippets`), além do botão *Salvar no Caderno* nas aulas.
  - **Modo Escuro e 7 Temas**: suportar `light`, `dark`, `monokai`, `onedark`, `dracula`, `nord` e `solarized-dark`, com alternador rápido Claro/Escuro e seletor visual no cabeçalho, persistindo em `localStorage` (`hubschool:theme`, `hubschool:last-dark-theme`) e aplicando `data-theme` em `<html>`.

- **RF-23 — Busca Global (`/busca`)**  
  Expor `GET /api/v1/search?q=<termo>&track=<slug_opcional>` e página `/busca` pesquisando em **aulas**, **cheatsheets**, **armadilhas comuns**, **glossário**, **exercícios** (`type: "exercise"`, com `lessonId`) e **projetos** (`type: "project"`, com `projectId`).

- **RF-24 — Persistência Local e Migração SQLite (`node:sqlite`)**  
  Armazenar todas as interações em `backend/data/hubschool.db` via `node:sqlite` (`PRAGMA journal_mode = WAL`, `PRAGMA foreign_keys = ON`). No boot, executar migração automática segura v1 -> v2 (preservando dados existentes de `lesson_progress`, `study_notes`, `bookmarks` e `saved_snippets` ao atualizar constraints para `'html-css'`/`'web-html-css'`) e criar `exercise_progress` e `project_progress`.

---

## 4. Requisitos Não Funcionais (RNF)

| ID | Categoria | Requisito |
| :--- | :--- | :--- |
| **RNF-01** | **Segurança (Zero RCE)** | O backend **não pode** conter nenhum endpoint, rota ou serviço que execute código enviado pelo usuário ou comandos arbitrários de shell (`child_process`, `vm`, `eval` e `new Function` são proibidos em `backend/`). |
| **RNF-02** | **Segurança (XSS e Sandbox)** | O renderizador Markdown deve escapar todo HTML bruto antes de formatar elementos suportados (zero XSS, incluindo URLs de `references`). O `<iframe>` do Playground Web deve usar exclusivamente `sandbox="allow-scripts"` **sem** `allow-same-origin`. |
| **RNF-03** | **Operação Local / Offline** | Toda a aplicação (portal web, transpilador TS, verificadores de desafio/exercícios/projetos, API e banco SQLite) deve funcionar 100% localmente em `127.0.0.1:3001` / `localhost:5173` sem necessidade de conexão com internet ou serviços externos. |
| **RNF-04** | **Zero `node-gyp`** | Proibida a inclusão de dependências nativas C/C++ em `backend/` ou `frontend/` (não usar `better-sqlite3`, `sqlite3` ou similares). Utilizar exclusivamente `node:sqlite`. |
| **RNF-05** | **Acessibilidade e Contraste** | Navegação por teclado, foco visível, landmarks semânticos (`main`, `nav`, `header`), rótulos acessíveis e contraste legível em `.card`, `.input`, `.btn-*`, editores e blocos de código em todos os **7 temas**. |
| **RNF-06** | **Responsividade e Idioma** | Interface integralmente em **Português (PT-BR)**, responsiva para desktop (layout split-pane lado a lado) e dispositivos menores (empilhamento fluido sem overflow horizontal). |
| **RNF-07** | **Qualidade e Testabilidade** | Backend validado com Zod, build TypeScript sem erros e testes Vitest + Supertest (`DB_PATH=:memory:`); Frontend validado com build Vite/TSC e testes Vitest + Testing Library + `happy-dom`. |
| **RNF-08** | **Compatibilidade Windows / POSIX** | Comandos e documentação de execução no Windows PowerShell devem instruir o uso de `npm.cmd`/`npx.cmd` e separador `;`, mantendo instruções equivalentes para Bash/Linux/macOS. |

---

## 5. Casos de Borda e Tratamento Esperado

1. **Loop infinito ou timer descontrolado no Playground Web:** a UI mantém o histórico limitado a 200 mensagens de console; ao acionar *Resetar Sandbox*, a `key` React do `<iframe>` é incrementada, destruindo o contexto antigo e interrompendo imediatamente qualquer timer ou execução pendente.
2. **HTML/JS malicioso no conteúdo Markdown, referências ou console do iframe:** qualquer tag HTML literal e esquemas `javascript:` em links são neutralizados; mensagens vindas do `<iframe>` são renderizadas como texto puro.
3. **Erro de sintaxe TypeScript em `web-ts`:** `ts.transpileModule` reporta diagnósticos estruturados no painel *Diagnósticos TS* sem derrubar o aplicativo React.
4. **Migração de banco SQLite v1 -> v2 com dados existentes:** ao detectar que `lesson_progress` ainda não permite `'html-css'`, o backend migra `lesson_progress`, `study_notes`, `bookmarks` e `saved_snippets` dentro de uma transação atômica sem perder progresso, notas, favoritos ou snippets prévios do usuário.
5. **Alternância entre prática principal da aula e exercício `code` no Estúdio:** ao praticar um exercício `code` no painel direito, um banner explícito informa que o aluno está editando o exercício e permite voltar com um clique à prática principal da aula sem confundir os estados.
6. **Código do aluno com aspas, `$` ou múltiplas linhas nos scripts 1-clique (`local-node`/`local-php`):** os geradores dinâmicos PowerShell e Bash preservam o conteúdo literal sem interpolação indesejada do shell.
7. **Verificação combinada em `web-html-css`:** checks `code-includes` e `code-regex` avaliam a união de HTML, CSS e JS, permitindo validar estrutura semântica, regras CSS (`@container`, `:has()`, `grid`) e comportamento DOM no mesmo desafio.
