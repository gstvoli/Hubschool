# Arquitetura de Software — Hubschool

**Versão:** 2.1  
**Autor:** Arquiteto de Software (`@arquiteto`)  
**Status:** Contrato oficial v2.1 para `content/`, `backend/` e `frontend/`

---

## 1. Premissas do Ambiente e Restrições Técnicas

O Hubschool roda 100% localmente em Windows (PowerShell 5.1+), Linux e macOS sem dependências externas (sem Docker, sem servidor de banco separado e sem compiladores C/C++).

1. **Runtime:** Node.js `26.x` (com `node:sqlite` `DatabaseSync` nativo).
2. **PowerShell (Windows):** invocar sempre `npm.cmd` e `npx.cmd` (`ExecutionPolicy` bloqueia `npm.ps1`) e separar comandos com `;` (nunca `&&`).
3. **Zero `node-gyp`:** proibido adicionar pacotes nativos C/C++ em `backend/` ou `frontend/`. Persistência usa `node:sqlite` com `PRAGMA journal_mode = WAL;` e `PRAGMA foreign_keys = ON;`.
4. **Separação Estrita de Pacotes:** `backend/`, `frontend/` e `content/` possuem independência total, acoplados exclusivamente por `docs/api-contract.md` e pelo schema `TrackData` v2.1.

---

## 2. Stack Tecnológica

### 2.1 Backend (`backend/`, `127.0.0.1:3001`)
- **Runtime e Linguagem:** Node.js `26.x` + TypeScript `5.x`
- **HTTP:** Express + `cors` + `helmet`
- **Validação:** Zod (payloads REST, query params, env e validação completa dos 6 arquivos `content/*.json`)
- **Banco de Dados:** SQLite nativo via `node:sqlite` (`DatabaseSync`), arquivo padrão `backend/data/hubschool.db` (e `:memory:` nos testes) com migrations `001`..`003`
- **Testes:** Vitest + Supertest

### 2.2 Frontend (`frontend/`, `localhost:5173`)
- **UI e Build:** React 19 + TypeScript `5.x` + Vite 6 (proxy `/api` -> `http://127.0.0.1:3001`)
- **Estilos e Ícones:** Tailwind CSS v3 + CSS custom properties para **7 temas** (`light`, `dark`, `monokai`, `onedark`, `dracula`, `nord`, `solarized-dark`) + `--hs-surface-hover` + `PageLoader`/`PageContentGate` + Lucide React
- **Roteamento:** React Router v7
- **Compilador Client-Side:** pacote `typescript` em `dependencies` executando `ts.transpileModule` no navegador (modo `web-ts`)
- **Estúdios de Prática:** `WebPlaygroundStudio` (`web-html-css`, `web-js`, `web-ts`), `LocalLabStudio` (`local-node`, `local-php`) e `ArchitectureCaseStudio` (`arch-case`, focado em `quiz` + Estudo de Caso/ADR)
- **Testes:** Vitest + `@testing-library/react` + `happy-dom`

### 2.3 Currículo (`content/*.json` — 6 Trilhas em 2 Categorias)
1. `content/html-css.json` (`slug: "html-css"`, `category: "desenvolvimento"`, `executionMode: "web-playground"`, `recommendedOrder: 1`)
2. `content/javascript.json` (`slug: "javascript"`, `category: "desenvolvimento"`, `executionMode: "web-playground"`, `recommendedOrder: 2`)
3. `content/typescript.json` (`slug: "typescript"`, `category: "desenvolvimento"`, `executionMode: "web-playground"`, `recommendedOrder: 3`)
4. `content/nodejs.json` (`slug: "nodejs"`, `category: "desenvolvimento"`, `executionMode: "local-lab"`, `recommendedOrder: 4`)
5. `content/php.json` (`slug: "php"`, `category: "desenvolvimento"`, `executionMode: "local-lab"`, `recommendedOrder: 5`)
6. `content/arquitetura-software.json` (`slug: "arquitetura-software"`, `category: "arquitetura"`, `executionMode: "architecture-studio"`, `recommendedOrder: 6`)

---

## 3. Visão Geral da Arquitetura

```mermaid
flowchart LR
    UI["Portal Web\nReact 19 + Vite (:5173)\nNavbar: Desenvolvimento | Arquitetura\n7 Temas + Projetos + Exercicios"] -->|REST JSON /api/v1| API["Backend API\nExpress + Zod (:3001)"]

    subgraph Browser["Estudios Client-Side Seguros"]
        UI --> TS["ts.transpileModule\n(Diagnosticos + JS Transpilado)"]
        UI --> Iframe["iframe sandbox='allow-scripts'\n(web-html-css / web-js / web-ts)"]
        UI --> LabGen["Gerador Lab PC\n(local-node / local-php)"]
        UI --> ArchStudio["ArchitectureCaseStudio\n(Quizzes + ADR arch-case)"]
    end

    subgraph Backend["backend/ (Node 26 + Zero RCE)"]
        API --> Loader["ContentLoader + Zod\n(validate:content 6 trilhas)"]
        API --> Services["Tracks, Exercises, Projects,\nProgress, Notes, Bookmarks,\nSnippets, Search"]
        Services --> Repo["SQLite Repositories\n(node:sqlite WAL + FK ON\n+ Migrations 001..003)"]
    end

    Loader --> Content[("content/*.json\nHTML/CSS, JS, TS, Node.js, PHP, Arquitetura")]
    Repo --> DB[("SQLite Local\nbackend/data/hubschool.db")]
```

---

## 4. Schema Oficial do Currículo (`TrackData` v2.1)

Cada arquivo `content/<slug>.json` deve validar integralmente contra as interfaces abaixo e o schema Zod equivalente em `backend/src/schemas/trackSchema.ts`:

```ts
export type TrackSlug =
  | "html-css"
  | "javascript"
  | "typescript"
  | "nodejs"
  | "php"
  | "arquitetura-software";

export type TrackCategory = "desenvolvimento" | "arquitetura";
export type ExecutionMode = "web-playground" | "local-lab" | "architecture-studio";
export type PracticeMode =
  | "web-html-css"
  | "web-js"
  | "web-ts"
  | "local-node"
  | "local-php"
  | "arch-case";
export type SkillLevel = "iniciante" | "intermediario" | "avancado";
export type CheckType = "output-includes" | "code-includes" | "code-regex" | "dom-selector";

export interface ReferenceLink {
  title: string;
  url: string;
}

export interface PracticeCheck {
  id: string;
  description: string;
  type: CheckType;
  target: string;
}

export interface LessonPractice {
  mode: PracticeMode;
  title: string;
  instructions: string;
  files: {
    filename: string;
    html?: string;
    css?: string;
    code: string;
  };
  solutionHtml?: string;
  solutionCss?: string;
  solutionCode: string;
  expectedConsoleOutput: string[];
  checks: PracticeCheck[];
  localLab?: {
    prerequisites: string[];
    quickCreatePowerShell: string;
    quickCreateBash: string;
    runCommand: string;
    howToVerifyLocally: string[];
    troubleshooting: string[];
  };
}

export interface LessonExercise {
  id: string; // Único globalmente, ex: "arch-m1-01-ex01"
  number: number; // 1..N
  title: string;
  difficulty: SkillLevel;
  kind: "code" | "quiz";
  prompt: string;
  hint: string;
  // Obrigatórios quando kind === "code"
  starterFiles?: {
    html?: string;
    css?: string;
    code: string;
  };
  solutionHtml?: string;
  solutionCss?: string;
  solutionCode?: string;
  checks?: PracticeCheck[];
  // Obrigatórios quando kind === "quiz"
  options?: string[]; // exatamente 4 opções
  correctOptionIndex?: number; // 0..3
  explanation?: string;
}

export interface TrackProject {
  id: string; // Único globalmente, ex: "proj-arch-01-monolito-modular-ports-adapters"
  slug: string;
  title: string;
  tagline: string;
  difficulty: SkillLevel;
  estimatedHours: number;
  technologies: string[];
  overviewMarkdown: string;
  learningOutcomes: string[];
  steps: {
    id: string;
    title: string;
    descriptionMarkdown: string;
    deliverable: string;
  }[]; // 4 a 6 marcos
  practice: LessonPractice;
  references: ReferenceLink[]; // >= 2 URLs verificadas
}

export interface TrackData {
  slug: TrackSlug;
  name: string;
  category?: TrackCategory; // Default "desenvolvimento" no Zod; "arquitetura" em arquitetura-software
  tagline: string;
  versionFocus: string;
  executionMode: ExecutionMode;
  recommendedOrder: number;
  overview: {
    summary: string;
    howItWorks: string;
    useCases: string[];
    whenNotToUse: string[];
    prerequisites: string[];
    ecosystem: {
      packageManager: string;
      officialDocsUrl: string;
      keyTools: { name: string; category: string; description: string }[];
    };
    officialReferences?: ReferenceLink[];
  };
  roadmap: {
    level: SkillLevel;
    title: string;
    milestones: string[];
  }[];
  localSetupGuide: {
    windows: string[];
    linuxMac: string[];
    verifyCommand: string;
    ideRecommendations: string[];
    commonSetupErrors: { problem: string; fix: string }[];
  };
  cheatsheet: {
    category: string;
    items: { label: string; snippet: string; note: string }[];
  }[];
  commonPitfalls: {
    title: string;
    badExample: string;
    goodExample: string;
    explanation: string;
  }[];
  glossary: {
    term: string;
    definition: string;
  }[];
  modules: {
    id: string;
    title: string;
    level: SkillLevel;
    description: string;
    lessons: {
      id: string; // Único globalmente entre todas as trilhas
      title: string;
      level: SkillLevel;
      estimatedMinutes: number;
      objectives: string[];
      contentMarkdown: string;
      keyTakeaways: string[];
      references: ReferenceLink[]; // >= 2 URLs verificadas
      practice: LessonPractice;
      exercises: LessonExercise[]; // 6 a 12 por aula
    }[];
  }[];
  projects: TrackProject[]; // Exatamente 4 projetos por trilha (24 no total)
}
```

### Invariantes do Validador (`npm.cmd run validate:content`)
1. Todos os **6 arquivos** (`html-css.json`, `javascript.json`, `typescript.json`, `nodejs.json`, `php.json`, `arquitetura-software.json`) existem em `CONTENT_DIR` e respeitam o schema Zod `TrackData` v2.1 (`category` assume `"desenvolvimento"` por padrão quando omitido nos JSONs de desenvolvimento).
2. Unicidade global de `lesson.id`, `exercise.id` e `project.id` entre todas as 6 trilhas; unicidade de `module.id` e `project.slug` por trilha.
3. Cada trilha possui **exatamente 4 projetos** em `projects` (24 projetos no total), e cada aula possui **6 a 12 exercícios** em `exercises`.
4. Coerência de modo:
   - `html-css` -> `web-playground` / `web-html-css`
   - `javascript` -> `web-playground` / `web-js`
   - `typescript` -> `web-playground` / `web-ts`
   - `nodejs` -> `local-lab` / `local-node` (exige `localLab` completo e apenas `checks` estáticos `code-includes` ou `code-regex`)
   - `php` -> `local-lab` / `local-php` (exige `localLab` completo e apenas `checks` estáticos `code-includes` ou `code-regex`)
   - `arquitetura-software` -> `architecture-studio` / `arch-case` (**não** exige `localLab`, e exige apenas `checks` estáticos `code-includes` ou `code-regex`)
5. Regra combinada para checks estáticos (`code-includes` e `code-regex`):
   - Em aulas, exercícios `kind: "code"` e projetos, o avaliador monta:
     ```ts
     const combinedSource = [
       solutionHtml ?? files.html ?? "",
       solutionCss ?? files.css ?? "",
       solutionCode ?? ""
     ].join("\n");
     ```
   - Todo check `code-includes` deve estar contido em `combinedSource`, e todo `code-regex` deve casar via `new RegExp(target, "m").test(combinedSource)`.

---

## 5. Modelo de Dados SQLite v3 (`node:sqlite`) e Migrations `001`..`003`

Localização padrão: `backend/data/hubschool.db` (ou `:memory:` nos testes).

Pragmas obrigatórios na abertura de conexão:
```sql
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
```

### 5.1 Evolução Automática no Boot (`001` -> `002` -> `003`)
- **Migration `001`:** cria schema inicial (`lesson_progress`, `study_notes`, `bookmarks`, `saved_snippets`).
- **Migration `002` (v2.0):** verifica `lesson_progress` para `'html-css'`, migra as 4 tabelas para incluir `'html-css'` e `'web-html-css'`, e cria `exercise_progress` e `project_progress`.
- **Migration `003` (`v3_architecture_track`, v2.1):** inspeciona `SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'lesson_progress'`. Caso a DDL retornada **não contenha `'arquitetura-software'`**, executa em transação (`BEGIN IMMEDIATE ... COMMIT`) a recriação/migração das **6 tabelas** (`lesson_progress`, `study_notes`, `bookmarks`, `saved_snippets`, `exercise_progress`, `project_progress`) preservando todas as linhas existentes e recriando índices, expandindo `CHECK (track_slug IN (...))` para incluir `'arquitetura-software'` e `saved_snippets.mode CHECK (...)` para incluir `'arch-case'`.

### 5.2 Tabelas Oficiais v3 (após Migration `003`)

```sql
CREATE TABLE IF NOT EXISTS lesson_progress (
  lesson_id TEXT PRIMARY KEY,
  track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php', 'arquitetura-software')),
  status TEXT NOT NULL DEFAULT 'nao_iniciado' CHECK (status IN ('nao_iniciado', 'em_andamento', 'concluido')),
  challenge_passed INTEGER NOT NULL DEFAULT 0 CHECK (challenge_passed IN (0, 1)),
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_lesson_progress_track
  ON lesson_progress (track_slug, status);

CREATE TABLE IF NOT EXISTS study_notes (
  lesson_id TEXT PRIMARY KEY,
  track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php', 'arquitetura-software')),
  content TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_study_notes_track
  ON study_notes (track_slug);

CREATE TABLE IF NOT EXISTS bookmarks (
  lesson_id TEXT PRIMARY KEY,
  track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php', 'arquitetura-software')),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_bookmarks_track
  ON bookmarks (track_slug, created_at DESC);

CREATE TABLE IF NOT EXISTS saved_snippets (
  id TEXT PRIMARY KEY,
  track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php', 'arquitetura-software')),
  lesson_id TEXT NULL,
  title TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('web-html-css', 'web-js', 'web-ts', 'local-node', 'local-php', 'arch-case')),
  html_code TEXT NOT NULL DEFAULT '',
  css_code TEXT NOT NULL DEFAULT '',
  main_code TEXT NOT NULL,
  is_favorite INTEGER NOT NULL DEFAULT 0 CHECK (is_favorite IN (0, 1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_saved_snippets_track
  ON saved_snippets (track_slug, updated_at DESC);

CREATE TABLE IF NOT EXISTS exercise_progress (
  exercise_id TEXT PRIMARY KEY,
  lesson_id TEXT NOT NULL,
  track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php', 'arquitetura-software')),
  completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
  selected_option INTEGER NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_exercise_progress_lesson
  ON exercise_progress (lesson_id, track_slug);

CREATE TABLE IF NOT EXISTS project_progress (
  project_id TEXT PRIMARY KEY,
  track_slug TEXT NOT NULL CHECK (track_slug IN ('html-css', 'javascript', 'typescript', 'nodejs', 'php', 'arquitetura-software')),
  status TEXT NOT NULL DEFAULT 'nao_iniciado' CHECK (status IN ('nao_iniciado', 'em_andamento', 'concluido')),
  completed_steps_json TEXT NOT NULL DEFAULT '[]',
  challenge_passed INTEGER NOT NULL DEFAULT 0 CHECK (challenge_passed IN (0, 1)),
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_project_progress_track
  ON project_progress (track_slug, status);
```

Todas as consultas SQL usam exclusivamente **queries parametrizadas**.

---

## 6. Segurança Arquitetural, Estúdios e Sistema de Temas

### 6.1 Zero RCE no Backend
- O backend **nunca** executa código enviado por requisições HTTP ou lido de `content/*.json`.
- É proibido importar ou invocar `child_process`, `node:child_process`, `vm`, `node:vm`, `eval` ou `new Function` em `backend/src/`.

### 6.2 Playground Web Sandboxed (`web-html-css`, `web-js` e `web-ts`)
- Preview em `<iframe sandbox="allow-scripts" srcDoc={...} />` **SEM** `allow-same-origin` (mantendo fundo branco `#ffffff` via `.hs-preview-iframe` para fidelidade visual em temas escuros).
- Comunicação de console/erros/`dom-selector` via `window.parent.postMessage(...)` (limite de 200 mensagens) e reset recriando a `key` React do `<iframe>`.
- Para `web-ts`, `ts.transpileModule` (`target: ES2022`, `module: None`, `strict: true`, `reportDiagnostics: true`) roda no navegador.

### 6.3 Laboratório Guiado para PC (`local-node` e `local-php`)
- Validação estática local (`code-includes`/`code-regex`), download via Blob, saída esperada no terminal e geração dinâmica de scripts PowerShell/Bash de 1-clique com o código atual do editor.

### 6.4 Estúdio de Arquitetura (`ArchitectureCaseStudio` — `arch-case`)
- Usado em `LessonStudioPage` e `ProjectStudioPage` quando `practice.mode === 'arch-case'`.
- Nas aulas de Arquitetura, prioriza na **Aba 1 padrão** o deck interativo de **Questões de Múltipla Escolha** (alternativas A/B/C/D, filtros *Todas*/*Pendentes*/*Concluídas*, dica, explicação detalhada de trade-offs e persistência via `PUT /api/v1/exercises/:id/progress`).
- Na **Aba 2 (`Estudo de Caso & ADR Prático`)** e em projetos `arch-case`, fornece editor Markdown/ADR com validação estática (`code-includes`/`code-regex`), solução recomendada, download de arquivo e salvamento no Caderno de Snippets.
- Usa exclusivamente tokens CSS do tema (`--hs-surface`, `--hs-surface-alt`, `--hs-surface-hover`, `--hs-border`, `--hs-text`, `--hs-text-muted`, `--hs-accent`), sem cores fixas claras.

### 6.5 Renderização Markdown Segura (Anti-XSS)
- O renderizador Markdown escapa todo HTML bruto (`&`, `<`, `>`, `"`, `'`) e sanitiza URLs (`http://`, `https://`, `/`) antes de renderizar React nodes, sem `dangerouslySetInnerHTML`.

### 6.6 Navbar por Categoria, Loader Gate & 7 Temas
- **Navbar (`Layout.tsx`)**: faixa superior com links principais (`Dashboard`, `Projetos`, `Playground`, `Busca`, busca rápida, Claro/Escuro, Seletor 7 Temas) + segunda faixa fina separando as trilhas em **Desenvolvimento** (`HTML & CSS`, `JS`, `TS`, `Node.js`, `PHP`) e **Arquitetura** (`Arquitetura de Software`), espelhada no menu mobile.
- **`PageLoader` / `PageContentGate`**: loader em altura cheia com tokens do tema (zero `bg-slate-200`) e gate pós-commit por `routeKey` + `isDataMatchingRoute`, evitando colapso de layout e flash de rota anterior.
- **7 Temas (`ThemeContext.tsx` + `index.css`)**: `light`, `dark`, `monokai`, `onedark`, `dracula`, `nord`, `solarized-dark`, persistidos em `localStorage` (`hubschool:theme`, `hubschool:last-dark-theme`) via `data-theme` no `<html>` com `--hs-surface-hover` e overrides completos para hovers, bordas e badges.

---

## 7. Variáveis de Ambiente e Estrutura de Pastas

### `backend/.env.example`
```env
HOST=127.0.0.1
PORT=3001
DB_PATH=./data/hubschool.db
CONTENT_DIR=../content
```

### Estrutura Alvo do Repositório (v2.1)
```text
Hubschool/
├── AGENTS.md
├── README.md
├── .gitignore
├── content/
│   ├── html-css.json
│   ├── javascript.json
│   ├── typescript.json
│   ├── nodejs.json
│   ├── php.json
│   └── arquitetura-software.json
├── docs/
│   ├── requisitos.md
│   ├── analise-critica-e-seguranca.md
│   ├── arquitetura.md
│   ├── api-contract.md
│   ├── setup.md
│   ├── guia-uso.md
│   ├── proximos-passos.md
│   ├── guia-antigravity-swarm.md
│   └── changelog.md
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── vitest.config.ts
│   ├── .env.example
│   ├── data/                # ignorado no git (*.db*)
│   └── src/
└── frontend/
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── tailwind.config.js
    └── src/
```
