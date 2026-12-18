# Changelog — Hubschool

Registro cronológico das principais decisões técnicas, marcos e entregas do projeto **Hubschool**.

---

## [2.2.1] — 2026-12-18 — Memória Persistente no Obsidian (`obsidian-anotacoes`) & MCP

### Adicionado
- **Skill `.agents/skills/obsidian-memory/SKILL.md`:** protocolo de leitura seletiva (`index.md` primeiro) e escrita segura (`agent-logs/YYYY-MM-DD-<slug>.md`, `adrs.md`, `sessoes-e-erros.md`) para a memória persistente do Hubschool no vault `obsidian-anotacoes` (`Projetos/Hubschool/`), além de instruções de setup em outro PC.
- **Integração MCP local (`obsidian-hubschool`):** configurado `@modelcontextprotocol/server-filesystem` apontando exclusivamente para `Projetos/Hubschool/` (menor privilégio, execução offline via `node`).

### Alterado
- `AGENTS.md`: adicionada referência à memória persistente no Obsidian (`Projetos/Hubschool/`), ao servidor MCP `obsidian-hubschool` e à skill `obsidian-memory`.
- `README.md`: atualizado para `v2.2.1`, incluindo `.agents/skills/` na estrutura do projeto e versões `2.2.0`/`2.2.1` na tabela de documentação.

### Validado
- MCP `obsidian-hubschool`: handshake `initialize` + `list_directory` OK (`secure-filesystem-server 2.5.0`, listando `index.md`, `visao-geral.md`, `adrs.md`, `sessoes-e-erros.md`, `reutilizavel.md` e `agent-logs/`).
- `backend/`: `npm.cmd run validate:content` OK (`7` trilhas, `66` aulas, `754` exercícios, `28` projetos); `npm.cmd run build` OK; `npm.cmd test` **4/4 arquivos, 19/19 testes** passando.
- `frontend/`: `npm.cmd run build` OK; `npm.cmd test` **11/11 arquivos, 23/23 testes** passando.

---

## [2.2.0] — 2026-12-18 — Nova Trilha Python (3.12–3.13) & Skills do Workspace

### Adicionado
- **Skills reutilizáveis em `.agents/skills/`:**
  - `.agents/skills/add-track/SKILL.md`: checklist completo para adicionar novas matérias/trilhas (`content/*.json`, Zod schema, migration SQLite, UI/studios, testes e docs).
  - `.agents/skills/hubschool-release/SKILL.md`: workflow padrão de validação (`validate:content`, `build`, `test`), SemVer, changelog, auditoria de staging e commit/push.
- **Trilha Python (`content/python.json`, `slug: "python"`, `category: "desenvolvimento"`, `executionMode: "local-lab"`, `recommendedOrder: 6`):**
  - 4 módulos, 8 aulas (CPython/`venv`/type hints, coleções/comprehensions, funções/`@wraps`, `@dataclass`/`Protocol`, `pathlib`/`with`/exceções, `asyncio`/`secrets`/`hmac`, `sqlite3` ACID e `logging`/`pytest`), 88 exercícios (`code` + `quiz`) e 4 projetos práticos.
- **Backend (`backend/`):**
  - `backend/src/schemas/trackSchema.ts`: suporte a `python` e `local-python` em `TRACK_SLUGS`, `PracticeModeSchema` e `validatePracticeBlock`.
  - `backend/src/db/migrations.ts`: migration `004` (`v4_python_track`) atualizando `CHECK` constraints em todas as 6 tabelas mantendo compatibilidade com bancos existentes.
  - `backend/tests/`: atualizados `fixtures/sampleTracks.ts`, `schema.test.ts`, `api.test.ts`, `realContent.test.ts` e `db.test.ts`.
- **Frontend (`frontend/`):**
  - `frontend/src/types/hubschool.ts`, `components/Layout.tsx`, `components/LocalLabStudio.tsx`, `pages/DashboardPage.tsx`, `pages/PlaygroundPage.tsx`, `pages/LessonStudioPage.tsx`, `pages/ProjectStudioPage.tsx`, `pages/ProjectsCatalogPage.tsx`, `pages/SearchPage.tsx` e `src/__tests__/architectureSection.test.tsx`.

### Alterado
- `content/arquitetura-software.json`: `recommendedOrder` ajustado de `6` para `7`.
- `README.md` e `AGENTS.md`: atualizados para `v2.2.0` (7 trilhas, 28 módulos, 66 aulas, 754 exercícios, 28 projetos, migrations `001`..`004`).

### Validado
- `backend/`: `npm.cmd run validate:content` OK (`7` trilhas, `66` aulas, `754` exercícios, `28` projetos); `npm.cmd run build` OK; `npm.cmd test` **4/4 arquivos, 19/19 testes** passando.
- `frontend/`: `npm.cmd run build` OK; `npm.cmd test` **11/11 arquivos, 23/23 testes** passando.

---

## [2.1.6] — 2026-12-17 — Favicon Personalizado do Portal

### Adicionado
- **`frontend/public/favicon.png` e `frontend/index.html`:**
  - Adicionado ícone oficial do Hubschool otimizado para `256x256` PNG (`36,7 KB`) em `frontend/public/favicon.png` e configurado em `frontend/index.html` (`<link rel="icon">` e `<link rel="apple-touch-icon">`).

### Validado
- `frontend/`: `npm.cmd run build` OK (com `dist/favicon.png` emitido pelo Vite); `npm.cmd test` **11/11 arquivos, 23/23 testes** passando.

---

## [2.1.5] — 2026-12-17 — Destrinchamento Completo de Todas as 58 Aulas com Subtópicos (Benchmark MDN, web.dev e roadmap.sh)

### Alterado
- **Currículo completo (`content/*.json` — 58 aulas nas 6 trilhas, validado com base em MDN Web Docs, web.dev e roadmap.sh):**
  - `content/html-css.json` (8 aulas, ~5.1k–6.8k chars/aula): destrinchamento em `h2`/`h3`/`h4` cobrindo tags semânticas/landmarks individuais (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`), tags de texto/mídia/tabelas, princípios POUR e ARIA, Box Model/Margin Collapse/Positioning/unidades modernas, Cascata/Especificidade/`@layer`/Custom Properties, matemática de Flexbox, CSS Grid/Subgrid/Container Queries, controles de formulários/Constraint Validation/`:has()` e responsividade/pipeline GPU/`prefers-reduced-motion`.
  - `content/javascript.json` (12 aulas, ~5.4k–6.8k chars/aula): subtópicos detalhados para `var`/`let`/`const` + TDZ + 7 primitivos, coerção/Falsy/`??`/`?.`, arrays mutáveis vs imutáveis ES2023 + `structuredClone`, closures/escopo léxico, 4 regras do `this`/arrow/`bind`, HOFs (`map`, `filter`, `reduce`, `flatMap`, `Object.groupBy`), DOM seguro/XSS, Capturing/Bubbling/Event Delegation/`FormData`/`AbortController`, `classList`/`dataset`/Layout Thrashing, Event Loop (Microtasks vs Macrotasks), Promises/4 combinadores/`fetch`+`AbortSignal.timeout` e ES Modules/Live Bindings/`import()`.
  - `content/typescript.json` (12 aulas, ~6.2k–7.2k chars/aula): subtópicos para tipos primitivos/inferência/`strict`, `any`/`unknown`/`void`/`never`, tuplas/`readonly`/`as const`, Structural Typing/`interface` vs `type`, Uniões Discriminadas + exaustividade `never`, Narrowing/Type Guards/Assertion Functions/TS 5.5, Funções/Overloads/Generics, Constraints/`keyof`/Indexed Access/Conditional/Template Literal Types, cada Utility Type (`Partial`, `Required`, `Readonly`, `Pick`, `Omit`, `Record`, `Exclude`, `Extract`, `NonNullable`, `ReturnType`, `Parameters`, `Awaited`), Classes/`#private`/`abstract`/`implements`, DOM/Eventos tipados e `import type`/`satisfies`/Type Erasure.
  - `content/nodejs.json` (8 aulas, ~5.9k–6.9k chars/aula): arquitetura V8+libuv+Thread Pool, ESM/`node:`/`parseArgs`, `--env-file`/`--watch`/6 fases do Event Loop/`Worker Threads`, `node:fs/promises` + `node:path` + defesa completa contra Path Traversal, `Buffer` + 4 tipos de Streams + Backpressure + `pipeline()`, `node:http`/headers de segurança/Graceful Shutdown, leitura segura de body JSON em bytes/`413`/`415`/Slowloris, `node:sqlite` (`WAL`, `foreign_keys`, Prepared Statements, transações) e `node:test`/`node:assert/strict`/mocking nativo.
  - `content/php.json` (8 aulas, ~5.6k–6.6k chars/aula): PHP CLI/`declare(strict_types=1)`/Union & Intersection Types/Named Arguments, `match` vs `switch`/`?->`/pipelines de arrays/arrow functions, Constructor Property Promotion/`readonly`/Property Hooks (PHP 8.4)/Backed Enums, Interfaces/DIP/Namespaces/Composer PSR-4/PHPStan, XSS (`htmlspecialchars`)/`password_hash` Argon2id/CSRF+`hash_equals`, `php -S`/Superglobais/API JSON (`JSON_THROW_ON_ERROR`), PDO SQLite/Prepared Statements/transações e `Throwable`/exceções de domínio/PHPUnit & Pest.
  - `content/arquitetura-software.json` (10 aulas): adicionados subtópicos de níveis de arquitetura (Aplicação, Solução, Enterprise), comunicação real-time/push (SSE, WebSockets, Webhooks) e índices B-Tree compostos + níveis de isolamento ACID.
- **Documentação:** `README.md` atualizado para `v2.1.5`.

### Validado
- Auditoria Markdown nas 58 aulas: `0` cercas abertas, `0` aninhamentos `**\`...\`**`.
- `backend/`: `npm.cmd run validate:content` OK (`6` trilhas, `58` aulas, `666` exercícios, `24` projetos); `build` OK; `npm.cmd test` **4/4 arquivos, 19/19 testes** passando.
- `frontend/`: `npm.cmd run build` OK; `npm.cmd test` **11/11 arquivos, 23/23 testes** passando.

---

## [2.1.4] — 2026-12-17 — Animações de Movimento e Microinterações na Interface

### Alterado
- **`frontend/src/index.css`:**
  - Adicionadas transições suaves e microinterações em `.btn` (elevação sutil no hover e escala no clique), `.card` e `.hs-nav-link`.
  - Adicionados keyframes e classes utilitárias (`hs-animate-dropdown-in`, `hs-animate-submenu-in`, `hs-animate-slide-down`, `hs-animate-slide-in-right`, `hs-animate-fade-slide-up`, `hs-animate-expand-in`, `hs-animate-fade-in`, `hs-animate-pop-in`) com suporte a `@media (prefers-reduced-motion: reduce)`.
- **`frontend/src/components/Layout.tsx`:**
  - Animados o dropdown `Trilhas`, o submenu lateral de categorias, o seletor de 7 temas, o menu mobile e o accordion `Trilhas` mobile, além de transição nos chevrons e ícone de tema selecionado.
- **`frontend/src/pages/LessonStudioPage.tsx`:**
  - Adicionada transição de largura (`transition-all duration-300 ease-out`) entre os painéis esquerdo e direito ao minimizar/restaurar o painel lateral, animação de entrada no `<aside>` minimizado (`hs-animate-slide-in-right`) e na restauração (`hs-animate-fade-slide-up`), além de animações nas abas, dicas, banner de exercício ativo e feedback de quizzes.
- **`frontend/src/components/` e `frontend/src/pages/`:**
  - Animados formulários de salvar snippet (`ArchitectureCaseStudio`, `WebPlaygroundStudio`, `LocalLabStudio`), dicas e critérios, ícone de confirmação do `CopyButton`, hover dos cards no `DashboardPage` e painel de módulos no `TrackDetailPage`.

---

## [2.1.3] — 2026-12-17 — Regra SemVer (`v2.1.x`) no `AGENTS.md` e Sincronização do `README.md`

### Alterado
- **`AGENTS.md`:**
  - Regra 7 atualizada para adotar explicitamente **SemVer** (`v2.1.x` incrementando `PATCH` a cada pequena alteração/melhoria/correção, mantendo `MINOR` para novas funcionalidades maiores) e exigir sincronização do `README.md` além de `docs/changelog.md`, commit e `git push`.
- **`README.md`:**
  - Atualizado para a versão `2.1.3` (mantendo totais reais: `6` trilhas, `24` módulos, `58` aulas, `666` exercícios e `24` projetos) e alinhado com dropdown aninhado `Trilhas` e painel lateral minimizável no estúdio.

---

## [2.1.2] — 2026-12-17 — Conteúdo Expandido de Arquitetura de Software e Menu Lateral Minimizável no Estúdio

### Alterado
- **`content/arquitetura-software.json`:**
  - Revisadas e detalhadas todas as **10 aulas** dos 4 módulos com exemplos práticos e referências conceituadas (C4 Model nos 4 níveis com diagramas Mermaid, ADRs com ciclo de vida completo e exemplo MADR, Fitness Functions, Connascence, SOLID, GoF/PoEAA, Hexagonal/Clean/Vertical Slice, DDD Subdomínios/ACL/Agregados, Monólito Modular/Strangler Fig, REST/GraphQL/gRPC/Keyset/`Idempotency-Key`/RFC 9457, EDA/Transactional Outbox/Sagas/CQRS, Singleflight/CAP/PACELC, Full Jitter/Golden Signals/OpenTelemetry/SLI-SLO-Error Budget e Zero Trust/STRIDE).
- **`frontend/src/pages/LessonStudioPage.tsx` e `frontend/src/components/ArchitectureCaseStudio.tsx`:**
  - Aba de **Exercícios** movida para o painel direito em todos os modos de prática, mantendo o painel esquerdo exclusivo para `Conteúdo da Aula` e `Minhas Anotações`.
  - Adicionado botão **Minimizar** no painel direito, recolhendo-o para um menu lateral compacto com atalhos rápidos (`Prática` / `Estudo de Caso` e `Exercícios`), expandindo a área de leitura sem desmontar componentes nem perder rascunhos inseridos.
- **`AGENTS.md` e `frontend/src/__tests__/architectureSection.test.tsx`:**
  - Adicionada regra obrigatória no `AGENTS.md` para sempre documentar, commitar e subir alterações validadas ao GitHub (`main`).
  - Atualizado teste de integração cobrindo remoção da aba esquerda de exercícios e ciclo minimizar/restaurar com preservação de rascunho ADR.

### Validado
- `backend/`: `npm.cmd run validate:content` OK (`6` trilhas, `58` aulas, `666` exercícios, `24` projetos); `build` OK; `npm.cmd test` **4/4 arquivos, 19/19 testes** passando.
- `frontend/`: `npm.cmd run build` OK; `npm.cmd test` **11/11 arquivos, 23/23 testes** passando.

---

## [2.1.1] — 2026-12-17 — Dropdown Aninhado na Navbar (`Trilhas` -> `Desenvolvimento` / `Arquitetura`)

### Alterado
- **`frontend/src/components/Layout.tsx`:**
  - Removida a segunda faixa abaixo da navbar (`header` em linha única com `hidden lg:flex` e `lg:hidden` no menu mobile).
  - Adicionado menu dropdown **`Trilhas`** na barra principal entre `Dashboard` e `Projetos`, com Nível 1 (**Desenvolvimento** / **Arquitetura**) e Nível 2 lateral (**Desenvolvimento**: `HTML & CSS`, `JS`, `TS`, `Node.js`, `PHP`; **Arquitetura**: `Arquitetura de Software`) estilizados com `.hs-nav-link` / `.hs-nav-link-active`, fechamento em clique externo/`Escape`/mudança de rota/seleção, exclusão mútua com o seletor de temas e accordion `Trilhas` no menu mobile.
- **Documentação e testes:**
  - `docs/guia-uso.md` atualizado para o dropdown aninhado na navbar.
  - `frontend/src/__tests__/architectureSection.test.tsx` e `frontend/src/__tests__/pageLoaderAndDarkHovers.test.tsx` atualizados para o fluxo do dropdown aninhado.

### Validado e Aprovado (`@revisor`)
- `frontend/`: `npm.cmd run build` (`tsc --noEmit && vite build`) OK; `npm.cmd test` **11/11 arquivos, 23/23 testes** passando.

---

## [2.1.0] — 2026-12-16 — Trilha Arquitetura de Software, Navbar por Categoria e Estúdio de Quizzes/ADR

### Adicionado
- **Nova seção e trilha #6 `arquitetura-software` (`Arquitetura de Software`, `category: "arquitetura"`):**
  - `content/arquitetura-software.json` (`executionMode: "architecture-studio"`, `practice.mode: "arch-case"`, `recommendedOrder: 6`): **4 módulos**, **10 aulas** (C4/ADRs/ISO 25010/Conway, SOLID, Design Patterns GoF, Camadas/Hexagonal/Clean, DDD Estratégico e Tático, Monólito Modular vs Microsserviços, APIs REST/GraphQL/gRPC/BFF, EDA/Outbox/Sagas/CQRS, Dados/Cache/CAP/PACELC, Resiliência/OpenTelemetry/Zero Trust-STRIDE), **116 exercícios** (>= 10 quizzes por aula) e **4 projetos arquiteturais** (`proj-arch-01`..`04`).
- **Backend:**
  - `src/schemas/trackSchema.ts`: suporte a `arquitetura-software`, `TrackCategorySchema` (`'desenvolvimento' | 'arquitetura'`, default `'desenvolvimento'`), `architecture-studio` e `arch-case` com validação estática de checks sem exigir `localLab`.
  - `src/db/migrations.ts`: `applyMigration003` (`v3_architecture_track`) migrando as 6 tabelas SQLite preservando dados e liberando `'arquitetura-software'` e `'arch-case'`.
  - `category` exposto nos payloads de `GET /tracks`, `GET /dashboard`, `GET /tracks/:slug`, `GET /tracks/:slug/lessons/:lessonId`, `GET /tracks/:slug/projects/:projectId` e `GET /projects`.
- **Frontend:**
  - `Layout.tsx`: segunda faixa na barra de navegação (e grupos no menu mobile) separando **Desenvolvimento** (`HTML & CSS`, `JS`, `TS`, `Node.js`, `PHP`) e **Arquitetura** (`Arquitetura de Software`).
  - `ArchitectureCaseStudio.tsx`: estúdio com Aba 1 padrão `Questões de Múltipla Escolha` (alternativas A–D, filtros, dica, explicação e persistência via `PUT /api/v1/exercises/:id/progress`) e Aba 2 `Estudo de Caso & ADR Prático` (validação estática `code-includes`/`code-regex`, restaurar modelo, solução recomendada, download Blob e salvar no Caderno), integrado em `LessonStudioPage.tsx` (incluindo exercícios `kind: 'code'`) e `ProjectStudioPage.tsx`.
  - `DashboardPage.tsx`, `StatusBadge.tsx` (`Estudo de Caso & Quiz`), `ProjectsCatalogPage.tsx` e `PlaygroundPage.tsx` (`arch-case`) atualizados com tokens `--hs-*` dos 7 temas.
- **Equipe `/swarm` ampliada para 13 membros:** adicionado `curriculo-arquitetura` (`content/arquitetura-software.json`).

### Validado e Aprovado (`@revisor`)
- `validate:content`: **6 trilhas, 24 módulos, 58 aulas, 666 exercícios, 24 projetos** OK (`html-css`: 8/92/4, `javascript`: 12/136/4, `typescript`: 12/138/4, `nodejs`: 8/92/4, `php`: 8/92/4, `arquitetura-software`: 10/116/4).
- `backend/`: `build` OK; `npm.cmd test` **4/4 arquivos, 19/19 testes** OK (inclui migração `002 -> 003`).
- `frontend/`: `build` (`tsc --noEmit && vite build`) OK; `npm.cmd test` **11/11 arquivos, 23/23 testes** OK (inclui `architectureSection.test.tsx`).
- Segurança e E2E ao vivo em `127.0.0.1:3001`: zero RCE, iframe `sandbox="allow-scripts"` sem `allow-same-origin`, Markdown XSS-safe; `health`, `tracks`, `tracks/arquitetura-software`, `lessons`, `projects` (24), `PUT` de progresso de exercício/projeto e `POST /snippets` (`arch-case`) validados.

---

## [2.0.1] — 2026-12-16 — Correções de UX (PageLoader) e Hovers nos 6 Temas Escuros

### Corrigido
- **Loader em tela cheia e gate pós-commit (`frontend/src/components/PageLoader.tsx`):**
  - Substituídos todos os skeletons `bg-slate-200` / `animate-pulse` em `DashboardPage.tsx`, `TrackDetailPage.tsx`, `LessonStudioPage.tsx`, `ProjectStudioPage.tsx`, `ProjectsCatalogPage.tsx` e `SearchPage.tsx` por `PageLoader` (`min-h-[calc(100vh-9rem)]`, variante `compact`, `role="status"`, spinner com `--hs-border`/`--hs-accent`) e `PageContentGate` (`requestAnimationFrame` + `setTimeout(..., 20)` + transição `opacity-0` -> `opacity-100`).
  - Validação de `isDataMatchingRoute` antes de revelar o conteúdo ao alternar rotas pela navbar (ex.: `JS` <-> `TS`), evitando contração brusca de altura e flash de dados da rota anterior.
- **Hovers, bordas e badges nos 6 temas escuros (`dark`, `monokai`, `onedark`, `dracula`, `nord`, `solarized-dark`):**
  - Adicionado token `--hs-surface-hover` para todos os 7 temas em `frontend/src/index.css`, classes `.hs-nav-link` / `.hs-nav-link-active` em `Layout.tsx` e `LocalLabStudio.tsx`, e `.hs-preview-iframe` (`#ffffff`) no `<iframe>` de preview em `WebPlaygroundStudio.tsx` mantendo `sandbox="allow-scripts"` sem `allow-same-origin`.
  - Adicionados overrides escuros de `:hover`, bordas e badges (`bg-sky-50`, `bg-purple-50`, `bg-slate-200`) em `frontend/src/index.css`.

### Validado e Aprovado (`@revisor`)
- `frontend/`: `npm.cmd run build` (`tsc --noEmit && vite build`) OK; `npm.cmd test` **10/10 arquivos, 21/21 testes** passando (incluindo `pageLoaderAndDarkHovers.test.tsx`).

---

## [2.0.0] — 2026-12-16 — 5 Trilhas, 550 Exercícios, 20 Projetos e 7 Temas

### Adicionado
- **Nova trilha #1 `html-css` (`HTML5 & CSS3`)**: `content/html-css.json` (`web-html-css`, 4 módulos, 8 aulas, 92 exercícios, 4 projetos); `recommendedOrder` reordenado: `javascript` (2), `typescript` (3), `nodejs` (4), `php` (5).
- **Currículo aprofundado (pesquisa web, IDs de aula preservados)**: `overview.officialReferences`, `references` (>= 2 URLs) em todas as 48 aulas e `contentMarkdown` ampliado (MDN/TC39/V8/web.dev, TypeScript Handbook 5.x, nodejs.org, php.net 8.3–8.5).
- **550 exercícios** (`code` e `quiz`, 6 a 12 por aula): `html-css` 92, `javascript` 136, `typescript` 138, `nodejs` 92, `php` 92; checks estáticos validados contra `[solutionHtml, solutionCss, solutionCode]`.
- **20 projetos multilinguagem** (4 por trilha, HTML5 + CSS3 + JS/TS/Node.js/PHP, com passos, referências e `localLab` em Node/PHP).
- **Backend**: schema Zod v2.0 (`html-css`, `web-html-css`, `exercises`, `projects`), `validate:content` das 5 trilhas, migração SQLite v1 -> v2 automática (preserva dados), tabelas `exercise_progress` e `project_progress`, e endpoints `PUT /api/v1/exercises/:exerciseId/progress`, `GET /api/v1/projects`, `GET /api/v1/tracks/:slug/projects/:projectId`, `PUT /api/v1/projects/:projectId/progress`; `health`, `dashboard`, `tracks`, `lessons` e `search` enriquecidos (`exercise`/`project`).
- **Frontend**: `ThemeContext` com **7 temas** (`light`, `dark`, `monokai`, `onedark`, `dracula`, `nord`, `solarized-dark`) e alternador Claro/Escuro; modo `web-html-css`; aba **Exercícios** (quiz + code) e referências nas aulas; catálogo `/projetos` com filtros e estúdio `/trilhas/:slug/projetos/:projectId`.
- **Equipe `/swarm` ampliada para 12 membros**: `curriculo-html-css`, `curriculo-ts` e `curriculo-php` adicionados; `curriculo-web` (JavaScript) e `curriculo-backend` (Node.js) com posse reduzida.

### Alterado
- `README.md`, `docs/setup.md`, `docs/guia-uso.md`, `docs/proximos-passos.md`, `docs/guia-antigravity-swarm.md`, `AGENTS.md`, `docs/requisitos.md`, `docs/analise-critica-e-seguranca.md`, `docs/arquitetura.md` e `docs/api-contract.md` atualizados para v2.0.
- Contraste do Hero (`.hs-hero`) corrigido nos 6 temas escuros; `testTimeout: 15000` no Vitest do frontend.

### Validado e Aprovado (`@revisor`)
- `validate:content`: 5 trilhas, 20 módulos, 48 aulas, 550 exercícios, 20 projetos OK; `ts.transpileModule` (ES2022/strict) com 0 diagnósticos.
- `backend/`: `build` OK; `npm.cmd test` 4 arquivos, **19/19 testes**.
- `frontend/`: `build` OK; `npm.cmd test` 9 arquivos, **19/19 testes**.
- Segurança: iframe `sandbox="allow-scripts"` sem `allow-same-origin`, Markdown sem `dangerouslySetInnerHTML`, zero `child_process`/`vm`/`eval`/`Function` em `backend/src/`.
- E2E ao vivo em `127.0.0.1:3001`: `health`, `dashboard`, `tracks`, `tracks/html-css`, `projects` (200), `PUT` de progresso de aula, exercício e projeto (200) e `POST /snippets` (201).

---

## [1.0.0] — 2026-12-15 — MVP Completo e Aprovado em QA

### Adicionado
- **Especificação, Segurança e Arquitetura:**
  - `AGENTS.md`: regras técnicas do workspace, invariantes de segurança (Zero RCE, iframe sandbox estrito, XSS-safe, zero `node-gyp`) e esquema de equipe `/swarm` adaptado ao Hubschool (9 papéis com posse exclusiva).
  - `docs/requisitos.md` (v1.0): requisitos funcionais `RF-01..RF-24`, `RNF-01..RNF-08` e 6 casos de borda.
  - `docs/analise-critica-e-seguranca.md` (v1.0): auditoria dos 5 riscos críticos (isolamento iframe, compilação TS real client-side, Zero RCE + Lab Guiado PC, grafo de pré-requisitos + SQLite e substituição de `acessos` por `curriculo-web` e `curriculo-backend`).
  - `docs/arquitetura.md` (v1.0) e `docs/api-contract.md` (v1.0): stack Node 26 + React 19, schema `TrackData`, modelo SQLite (`lesson_progress`, `study_notes`, `bookmarks`, `saved_snippets`) e contrato REST `/api/v1/*`.
- **Currículo das 4 Trilhas (`content/*.json`) — 16 módulos, 40 aulas:**
  - `content/javascript.json`: **4 módulos, 12 aulas** (`ES2024+ & Web APIs`, modo `web-js`), Raio-X, roadmap, setup, armadilhas, cheatsheet e glossário.
  - `content/typescript.json`: **4 módulos, 12 aulas** (`TypeScript 5.x`, modo `web-ts`, todas transpilando com `ts.transpileModule` ES2022/strict sem diagnósticos).
  - `content/nodejs.json`: **4 módulos, 8 aulas** (`Node.js 22–26`, modo `local-node`, `localLab` completo).
  - `content/php.json`: **4 módulos, 8 aulas** (`PHP 8.3–8.5`, modo `local-php`, `localLab` completo).
- **Backend (`backend/`):**
  - `.gitignore`, `.env.example`, loader/validador Zod (`npm.cmd run validate:content`), persistência SQLite nativa (`node:sqlite` `DatabaseSync`, modo `WAL`, `PRAGMA foreign_keys = ON`, migrations automáticas), API REST `/api/v1/*` (`health`, `dashboard`, `tracks`, `lessons`, `search`, `progress`, `notes`, `bookmarks`, `snippets`).
  - Zero RCE (`child_process`, `vm`, `eval` e `Function` ausentes em `backend/src/`).
  - Suíte Vitest + Supertest (`DB_PATH=:memory:`): **4 arquivos, 17/17 testes passando** e build TypeScript limpo.
- **Frontend (`frontend/`):**
  - Portal web em PT-BR (React 19 + TypeScript + Vite 6 + Tailwind CSS v3 + React Router v7 + Lucide React, proxy `/api` -> `http://127.0.0.1:3001`).
  - 5 telas principais: Dashboard (`/`), Raio-X da Trilha (`/trilhas/:slug`), Estúdio Split-Pane da Aula (`/trilhas/:slug/aulas/:lessonId`), Playground Livre & Caderno (`/playground`) e Busca Global (`/busca`).
  - **Playground Web (`WebPlaygroundStudio.tsx`)**: `<iframe sandbox="allow-scripts">` **sem** `allow-same-origin` (`srcDoc` + `postMessage`, limite de 200 logs, kill-switch *Resetar Sandbox*), compilação TypeScript real no navegador (`ts.transpileModule`) com aba `JS Transpilado` e painel de diagnósticos.
  - **Laboratório Guiado PC (`LocalLabStudio.tsx`)**: verificador estático de código, download `Blob` (`.mjs`/`.php`) e geração dinâmica de scripts 1-clique PowerShell e Bash com o código atual do editor.
  - **Renderizador Markdown XSS-safe (`MarkdownRenderer.tsx`)**: sem `dangerouslySetInnerHTML`, com escape de HTML bruto e sanitização de URLs.
  - Suíte Vitest + Testing Library + `happy-dom`: **6 arquivos, 14/14 testes passando** e build (`tsc --noEmit && vite build`) limpo.
- **Documentação Operacional e Guias:**
  - `README.md`, `docs/setup.md`, `docs/guia-uso.md`, `docs/proximos-passos.md`, `docs/guia-antigravity-swarm.md` e `docs/changelog.md`.

### Validado e Aprovado (`@revisor`)
- Auditoria integral somente leitura aprovada:
  - `npm.cmd run validate:content` -> 4 trilhas, 16 módulos, 40 aulas OK.
  - `backend/` -> `npm.cmd run build` OK; `npm.cmd test` -> 4/4 arquivos, 17/17 testes OK.
  - `frontend/` -> `npm.cmd run build` OK; `npm.cmd test` -> 6/6 arquivos, 14/14 testes OK.
  - E2E ao vivo em `http://127.0.0.1:3001`: `GET /api/v1/health` (200), `GET /api/v1/tracks` (200), `GET /api/v1/tracks/javascript` (200), `GET /api/v1/search?q=event` (200), `PUT /api/v1/progress/js-m1-01-variaveis-tipos` (200) e `POST /api/v1/snippets` (201).
