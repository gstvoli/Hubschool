# Requisitos do Projeto — Hubschool

**Versão:** 2.1  
**Autor:** Analista de Requisitos (`@requisitos`)  
**Status:** Especificação oficial v2.1 para arquitetura, currículos, implementação e QA

---

## 1. Visão Geral e Escopo

O **Hubschool** é uma plataforma educacional **100% local e offline** para estudo estruturado, resolução de exercícios, estudos de caso arquiteturais e construção de projetos práticos, organizada em **duas categorias** e **6 trilhas**:

### Categoria `desenvolvimento` (Desenvolvimento Web & Backend)
1. **HTML5 & CSS3** (`HTML5 Semântico & CSS3 Moderno`, `executionMode: "web-playground"`, `recommendedOrder: 1`)
2. **JavaScript** (`ES2024+ & Web APIs`, `executionMode: "web-playground"`, `recommendedOrder: 2`)
3. **TypeScript** (`TypeScript 5.x`, `executionMode: "web-playground"`, `recommendedOrder: 3`)
4. **Node.js** (`Node.js 22–26`, `executionMode: "local-lab"`, `recommendedOrder: 4`)
5. **PHP** (`PHP 8.3–8.5`, `executionMode: "local-lab"`, `recommendedOrder: 5`)

### Categoria `arquitetura` (Arquitetura & Engenharia de Software)
6. **Arquitetura de Software** (`C4, SOLID, Clean/Hexagonal, DDD & Sistemas Distribuídos`, `executionMode: "architecture-studio"`, `practice.mode: "arch-case"`, `recommendedOrder: 6`)

### 1.1 Objetivos do MVP e da Evolução v2.1
- Oferecer um **Raio-X técnico completo** de cada trilha: funcionamento interno ("por baixo dos panos"), ecossistema, referências oficiais verificadas (`officialReferences`), quando usar e quando evitar, guia de ferramentas/setup no PC (Windows, Linux e macOS), armadilhas comuns/anti-patterns, cheatsheet e glossário.
- Estruturar **módulos progressivos** por trilha (mínimo de 4 módulos e 8+ aulas por trilha; 10 aulas profundas em Arquitetura de Software), com Markdown rico, referências (`references`), objetivos, *key takeaways* e prática integrada em estúdio *split-pane*.
- Disponibilizar **baterias de exercícios por aula** (`6` a `12` exercícios por aula em Desenvolvimento; `10` a `12` em Arquitetura com foco predominante em questões de múltipla escolha `quiz` sobre trade-offs reais e cenários de produção).
- Disponibilizar **4 projetos práticos por trilha** (`24` projetos ao todo), com marcos passo a passo, catálogo filtrável (`/projetos`) e estúdio interativo dedicado.
- Executar exercícios e projetos de **HTML5 & CSS3**, **JavaScript** e **TypeScript** no navegador com **isolamento estrito de sandbox** e **compilação real de TypeScript** no cliente.
- Viabilizar prática segura de **Node.js** e **PHP** por meio de **Laboratório Guiado para PC** (`local-lab`), e prática de **Arquitetura de Software** via **Estúdio de Quizzes & Estudo de Caso/ADR (`architecture-studio` / `arch-case`)**.
- Persistir localmente em **SQLite nativo (`node:sqlite`)** todo o progresso (aulas, desafios, exercícios e projetos), anotações, favoritos e **Caderno de Snippets**, além de **busca global**, **transições sem contração brusca (`PageLoader`/`PageContentGate`)** e **Modo Escuro com 7 temas**.

### 1.2 Fora de Escopo
- Execução remota ou local de código arbitrário de usuário pelo servidor backend (proibido por segurança — zero RCE).
- Contas multiusuário, autenticação remota, deploy em nuvem ou sincronização externa.
- Execução de linguagens que dependam de containers Docker, VMs pesadas ou compiladores C/C++ (`node-gyp`).

---

## 2. Atores e Ambientes de Execução

| Ator / Componente | Papel no Sistema |
| :--- | :--- |
| **Estudante / Engenheiro de Software** | Navega pelas categorias **Desenvolvimento** e **Arquitetura**, lê aulas aprofundadas, responde decks de múltipla escolha, escreve ADRs/estudos de caso, executa práticas Web na sandbox, gera scripts para rodar Node/PHP no terminal local e acompanha projetos. |
| **Frontend Portal (`localhost:5173`)** | Interface React em PT-BR com 7 temas visuais, navbar separada por categoria, `PageLoader`/`PageContentGate`, Markdown XSS-safe, compilação TS client-side (`ts.transpileModule`), sandbox `<iframe>` isolada, `LocalLabStudio` e `ArchitectureCaseStudio`. |
| **Backend API (`127.0.0.1:3001`)** | Servidor Express + Zod responsável por servir e validar as 6 trilhas (`content/*.json`), expor `category`, executar buscas textuais e persistir estado no banco `node:sqlite` (migrations 001..003). |
| **Runtime Local do PC (Node.js / PHP)** | Interpretador instalado na própria máquina do estudante, acionado manualmente pelo usuário fora do portal usando os arquivos baixados ou os scripts 1-clique do Laboratório Guiado. |

---

## 3. Requisitos Funcionais (RF-01 a RF-24)

### 3.1 Catálogo, Categorias, Dashboard e Progressão Pedagógica

- **RF-01 — Catálogo das 6 Trilhas em 2 Categorias**  
  O sistema deve carregar de `content/<slug>.json` as 6 trilhas ordenadas por `recommendedOrder`, classificadas pelo campo `category: "desenvolvimento" | "arquitetura"` (default `"desenvolvimento"`):
  1. `html-css` (`category: "desenvolvimento"`, `executionMode: "web-playground"`, ordem `1`)
  2. `javascript` (`category: "desenvolvimento"`, `executionMode: "web-playground"`, ordem `2`)
  3. `typescript` (`category: "desenvolvimento"`, `executionMode: "web-playground"`, ordem `3`)
  4. `nodejs` (`category: "desenvolvimento"`, `executionMode: "local-lab"`, ordem `4`)
  5. `php` (`category: "desenvolvimento"`, `executionMode: "local-lab"`, ordem `5`)
  6. `arquitetura-software` (`category: "arquitetura"`, `executionMode: "architecture-studio"`, ordem `6`)

- **RF-02 — Navegação Categorizada e Dashboard Geral (`/`)**  
  - A barra de navegação (`Layout.tsx`) deve manter a linha principal limpa (`Hubschool`, `Dashboard`, `Projetos`, `Playground`, `Busca`, busca rápida, alternador Claro/Escuro, seletor de 7 temas) e apresentar uma segunda faixa fina separando as trilhas em **`Desenvolvimento`** (`HTML & CSS`, `JS`, `TS`, `Node.js`, `PHP`) e **`Arquitetura`** (`Arquitetura de Software`), espelhando esses dois grupos rotulados no menu mobile.
  - O Dashboard (`/`) deve exibir cards de métricas totais (trilhas, aulas, aulas concluídas, desafios aprovados, exercícios, projetos, snippets e favoritos), separar os cards de trilha nas seções **Desenvolvimento Web & Backend** e **Arquitetura & Engenharia de Software**, diferenciar badges de modo (`Playground Web Ao Vivo`, `Laboratório Guiado PC` e `Estudo de Caso & Quiz`) e mostrar aulas recentes/favoritadas.

- **RF-03 — Grafo Visual de Pré-requisitos e Consolidação**  
  O Dashboard deve apresentar a progressão recomendada (`HTML5 & CSS3 -> JavaScript -> TypeScript & Node.js`, `HTML5 & CSS3 -> PHP` e consolidação em `Arquitetura de Software`), orientando o estudante sem bloquear acesso livre.

- **RF-04 — Healthcheck e Validação Estrita de Conteúdo (`validate:content`)**  
  - `GET /api/v1/health` retorna status operacional, `tracksCount`, `lessonsCount`, `exercisesCount`, `projectsCount` e `timestamp`.
  - `validate:content` audita os 6 arquivos `content/*.json` via Zod, garante unicidade global de `lesson.id`, `exercise.id` e `project.id`, verifica exatamente 4 projetos por trilha e valida checks estáticos (`code-includes`/`code-regex`) contra `[solutionHtml ?? files.html ?? "", solutionCss ?? files.css ?? "", solutionCode ?? ""].join("\n")` em aulas, exercícios `code` e projetos (incluindo `architecture-studio` com `practice.mode === "arch-case"` sem exigir `localLab`).

### 3.2 Raio-X Tecnológico e Guias de Setup

- **RF-05 — Raio-X da Trilha (`/trilhas/:slug` — Aba *Como Funciona & Ecossistema*)**  
  Cada trilha deve apresentar resumo (`summary`), referências oficiais verificadas (`overview.officialReferences`), explicação técnica de como funciona por baixo dos panos (`howItWorks` — cobrindo Browser Rendering/CSSOM/ARIA em HTML/CSS; Call Stack/Event Loop/V8 em JS; Structural Typing/Compiler Pipeline/Type Erasure em TS; V8+`libuv` em Node.js; Zend Engine/OPcache/SAPI/shared-nothing em PHP; Trade-offs, ISO 25010, C4, ADRs, Lei de Conway, Bounded Contexts, Escalabilidade & Resiliência em Arquitetura de Software), `useCases`, `whenNotToUse`, `prerequisites` e `ecosystem`.

- **RF-06 — Roadmap em 3 Níveis e Guia de Setup/Ferramentas (`localSetupGuide`)**  
  Exibir roadmap (`iniciante`, `intermediario`, `avancado`) e aba *Guia de Setup no PC* com instruções para **Windows** (PowerShell, `winget`, `npm.cmd`) e **Linux/macOS**, ferramentas recomendadas (ex.: VS Code/DevTools, Mermaid/Structurizr/ADR tools/k6), comando de verificação e resolução de erros comuns (`commonSetupErrors`).

- **RF-07 — Armadilhas Comuns e Anti-Patterns (`commonPitfalls`)**  
  Comparação lado a lado `badExample` vs `goodExample` e explicação técnica de antipadrões e vulnerabilidades clássicas (incluindo anti-patterns arquiteturais como God Service, Big Ball of Mud, Distributed Monolith, falta de idempotência/Outbox).

- **RF-08 — Cheatsheet e Glossário Filtráveis**  
  Aba *Cheatsheet & Glossário* com itens categorizados, filtro rápido instantâneo e botão de cópia.

### 3.3 Módulos Progressivos, Estúdio da Aula e Exercícios

- **RF-09 — Módulos Progressivos e Metadados de Aula**  
  A aba *Módulos & Aulas* lista módulos ordenados com nível, tempo estimado, objetivos, status (`nao_iniciado`, `em_andamento`, `concluido`), contagem `completedExercisesCount / exercisesCount` e badge de desafio aprovado.

- **RF-10 — Estúdio Split-Pane da Aula (`/trilhas/:slug/aulas/:lessonId`)**  
  - **Painel Esquerdo**: título, metadados, objetivos, Markdown rico XSS-safe (com blocos de código e diagramas ASCII/Mermaid em blocos formatados), `lesson.references`, *key takeaways*, favorito, conclusão manual, navegação anterior/próxima, aba **`Exercícios`** e aba **`Minhas Anotações`**.
  - **Painel Direito**: seleciona dinamicamente **Playground Web** (`web-html-css` / `web-js` / `web-ts`), **Laboratório Guiado PC** (`local-node` / `local-php`) ou **Estúdio de Arquitetura (`ArchitectureCaseStudio`)** (`arch-case`).

- **RF-11 — Exercícios (`code` e `quiz`) e Estúdio Dedicado de Múltipla Escolha (`ArchitectureCaseStudio`)**  
  - Aulas de Desenvolvimento possuem 6–12 exercícios (`>= 60%` com 12) misturando `code` e `quiz`; aulas de Arquitetura de Software possuem 10–12 exercícios (`>= 7` das 10 aulas com 12), sendo pelo menos 10 `kind: "quiz"` por aula focados em cenários e trade-offs.
  - Em trilhas `arch-case`, o painel direito exibe **`ArchitectureCaseStudio`** com:
    - **Aba 1 padrão — `Questões de Múltipla Escolha (concluídos/total)`**: deck interativo para marcar alternativas (`A`, `B`, `C`, `D`), filtros (*Todas*, *Pendentes*, *Concluídas*), *Ver Dica*, *Confirmar Resposta* e feedback detalhado (`explanation`), pré-carregado de `userState.quizAnswers`/`completedExerciseIds` e persistido via `PUT /api/v1/exercises/:id/progress`.
    - **Aba 2 — `Estudo de Caso & ADR Prático`**: editor do documento `practice.files.code` (template ADR/cenário), *Validar Estudo de Caso* (`code-includes`/`code-regex` -> `challengePassed`), *Restaurar Modelo*, *Ver Solução Recomendada*, *Baixar Arquivo* e *Salvar no Caderno*.

### 3.4 Playground Web Split-Pane (HTML5/CSS3, JavaScript & TypeScript)

- **RF-12 — Editor Multi-abas Web (`web-html-css`, `web-js`, `web-ts`)**  
  Edição de código principal (`index.html`/`app.js`/`main.ts`), `HTML` e `CSS`, com ações **Executar**, **Resetar Sandbox**, **Verificar Desafio**, **Restaurar Exemplo**, **Ver Solução** (suportando `solutionHtml`, `solutionCss`, `solutionCode`) e **Salvar no Caderno**.

- **RF-13 — Execução Isolada em `<iframe sandbox="allow-scripts">` sem `allow-same-origin`**  
  Preview via `srcDoc` em origem opaca (`null`), captura de `console` e erros via `window.postMessage` (limite de 200 mensagens) e verificação combinada de `output-includes`, `code-includes`, `code-regex` e `dom-selector`.

- **RF-14 — Botão Resetar Sandbox (Kill-Switch de Loops e Timers)**  
  Recria o `<iframe>` alterando a `key` React para encerrar imediatamente timers e laços travados.

- **RF-15 — Compilação TypeScript Real Client-Side (`web-ts`)**  
  Executa `ts.transpileModule` (`reportDiagnostics: true`, `target: ES2022`, `module: None`, `strict: true`) no navegador, exibindo aba read-only `JS Transpilado` e painel de **Diagnósticos TS**.

### 3.5 Laboratório Guiado para PC (Node.js & PHP)

- **RF-16 — Editor e Verificador Estático de Código (`local-node` e `local-php`)**  
  Avaliação estática client-side (`code-includes` e `code-regex`) sem executar código no backend, persistindo aprovação via API.

- **RF-17 — Saída Esperada no Terminal e Guia de Verificação**  
  Exibição de `expectedConsoleOutput`, pré-requisitos, `howToVerifyLocally` e `troubleshooting`.

- **RF-18 — Download do Arquivo de Prática**  
  Download direto via `Blob` com o `filename` da aula/projeto e conteúdo atual do editor.

- **RF-19 — Scripts 1-Clique Dinâmicos em PowerShell e Bash**  
  Geração dinâmica de comandos PowerShell e Bash embutindo o código atual do editor para criar e executar o arquivo localmente no PC do estudante.

### 3.6 Projetos Práticos, Persistência SQLite, Busca Global, Loader e Temas

- **RF-20 — Anotações por Aula e Favoritos (`study_notes`, `bookmarks`)**  
  CRUD de anotações por aula (`PUT /api/v1/notes/:lessonId`, `GET /api/v1/notes`) e favoritos (`POST/DELETE /api/v1/bookmarks/:lessonId`).

- **RF-21 — Projetos Práticos Multilinguagem (`/projetos` e `/trilhas/:slug/projetos/:projectId`)**  
  Exatamente **4 projetos práticos por trilha** (24 projetos no total nas 6 trilhas), filtro por trilha (incluindo `arquitetura-software`), dificuldade e tecnologia em `/projetos`, aba *Projetos Práticos (4)* em `/trilhas/:slug` e estúdio split-pane com passos marcáveis persistidos via `PUT /api/v1/projects/:projectId/progress` (suportando `WebPlaygroundStudio`, `LocalLabStudio` e `ArchitectureCaseStudio`).

- **RF-22 — Caderno de Snippets, Playground Livre (`/playground`), Temas e `PageLoader`**  
  - `/playground` suportando os 5 modos (`web-html-css`, `web-js`, `web-ts`, `local-node`, `local-php` e `arch-case` como Estudo de Caso / ADR) e CRUD de snippets (`/api/v1/snippets`).
  - **Modo Escuro e 7 Temas** (`light`, `dark`, `monokai`, `onedark`, `dracula`, `nord`, `solarized-dark`) com botão rápido Claro/Escuro, seletor visual no header, persistência em `localStorage` e `data-theme` em `<html>`.
  - **Transições suaves com `PageLoader` / `PageContentGate`**: substituição integral de skeletons `bg-slate-200` por loader em tela cheia (`min-h-[calc(100vh-9rem)]`, `role="status"`) com gate pós-commit garantindo que troca de trilha/aula/projeto não contraia bruscamente nem exiba flash de dados da rota anterior.

- **RF-23 — Busca Global (`/busca`)**  
  `GET /api/v1/search?q=<termo>&track=<slug_opcional>` pesquisando em aulas, cheatsheets, armadilhas, glossário, exercícios (`type: "exercise"`) e projetos (`type: "project"`), expondo `category` nas respostas de trilha/projeto.

- **RF-24 — Persistência Local e Migrações SQLite (`node:sqlite`, 001..003)**  
  Banco local `backend/data/hubschool.db` (`WAL`, `PRAGMA foreign_keys = ON`) com migrations automáticas no boot: `001` inicial, `002` v2 (`html-css`/`web-html-css`, `exercise_progress`, `project_progress`) e `003` (`v3_architecture_track`: migração transacional expandindo `CHECK` constraints para incluir `'arquitetura-software'` nas 6 tabelas e `'arch-case'` em `saved_snippets.mode`, preservando integralmente os dados existentes).

---

## 4. Requisitos Não Funcionais (RNF)

| ID | Categoria | Requisito |
| :--- | :--- | :--- |
| **RNF-01** | **Segurança (Zero RCE)** | O backend **não pode** conter nenhum endpoint, rota ou serviço que execute código enviado pelo usuário ou comandos arbitrários de shell (`child_process`, `vm`, `eval` e `new Function` são proibidos em `backend/`). |
| **RNF-02** | **Segurança (XSS e Sandbox)** | O renderizador Markdown deve escapar todo HTML bruto antes de formatar elementos suportados (zero XSS, incluindo URLs de `references`). O `<iframe>` do Playground Web deve usar exclusivamente `sandbox="allow-scripts"` **sem** `allow-same-origin`. |
| **RNF-03** | **Operação Local / Offline** | Toda a aplicação (portal web, transpilador TS, verificadores de desafio/exercícios/projetos/ADR, API e banco SQLite) deve funcionar 100% localmente em `127.0.0.1:3001` / `localhost:5173` sem dependência de internet ou serviços externos. |
| **RNF-04** | **Zero `node-gyp`** | Proibida a inclusão de dependências nativas C/C++ em `backend/` ou `frontend/` (não usar `better-sqlite3`, `sqlite3` ou similares). Utilizar exclusivamente `node:sqlite`. |
| **RNF-05** | **Acessibilidade e Contraste nos 7 Temas** | Navegação por teclado, foco visível, landmarks semânticos, `role="status"` em loaders e contraste legível em `.card`, `.input`, `.btn-*`, `.hs-hero`, `.hs-nav-link`, badges e estados `:hover` (`--hs-surface-hover`) em todos os **7 temas** (zero hovers brancos em temas escuros). |
| **RNF-06** | **Responsividade e Idioma** | Interface integralmente em **Português (PT-BR)**, responsiva para desktop e mobile (navbar e menu mobile separados por categoria **Desenvolvimento** vs **Arquitetura**). |
| **RNF-07** | **Qualidade e Testabilidade** | Backend validado com Zod, build TypeScript sem erros e testes Vitest + Supertest (`DB_PATH=:memory:`, incluindo testes de migração `002 -> 003`); Frontend validado com build Vite/TSC e testes Vitest + Testing Library + `happy-dom`. |
| **RNF-08** | **Compatibilidade Windows / POSIX** | Comandos e documentação no Windows PowerShell devem instruir o uso de `npm.cmd`/`npx.cmd` e separador `;`, mantendo instruções equivalentes para Bash/Linux/macOS. |

---

## 5. Casos de Borda e Tratamento Esperado

1. **Loop infinito ou timer descontrolado no Playground Web:** histórico limitado a 200 mensagens de console; *Resetar Sandbox* recria o `<iframe>` via `key` React e encerra execução anterior.
2. **HTML/JS malicioso no conteúdo Markdown, referências ou console do iframe:** tags HTML literais e URLs `javascript:` são neutralizadas; logs do `<iframe>` são exibidos como texto puro.
3. **Erro de sintaxe TypeScript em `web-ts`:** `ts.transpileModule` reporta diagnósticos estruturados no painel *Diagnósticos TS* sem quebrar a UI.
4. **Migrações SQLite `001 -> 002 -> 003` com dados existentes:** cada migração inspeciona `sqlite_master` e reconstrói tabelas em transação atômica preservando integralmente progresso, notas, favoritos, snippets, exercícios e projetos anteriores.
5. **Troca rápida entre trilhas/aulas pela navbar (`JS` <-> `TS` <-> `Arquitetura de Software`):** `PageContentGate` valida `isDataMatchingRoute` antes de revelar o novo conteúdo, mantendo altura mínima com `PageLoader` (`role="status"`) sem flash da rota anterior nem colapso visual.
6. **Contraste de preview HTML/CSS vs interface escura:** a área do `<iframe>` (`.hs-preview-iframe`) mantém fundo `#ffffff` explícito para renderizar páginas do aluno de forma fiel, enquanto toda a interface hospedeira usa variáveis do tema ativo (`--hs-surface`, `--hs-surface-hover`, `--hs-border`, `--hs-text`).
7. **Estudos de Caso/ADR em `arch-case`:** checks estáticos (`code-includes`/`code-regex`) validam decisões, seções de contexto/consequências e padrões arquiteturais sem executar código no servidor.
