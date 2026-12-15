# Arquitetura de Software — Hubschool

**Versão:** 1.0  
**Autor:** Arquiteto de Software (`@arquiteto`)  
**Status:** Contrato oficial para `content/`, `backend/` e `frontend/`

---

## 1. Premissas do Ambiente e Restrições Técnicas

O Hubschool foi projetado para rodar 100% localmente em Windows (PowerShell 5.1+), Linux e macOS sem dependências externas (sem Docker, sem servidor de banco separado e sem compiladores C/C++).

1. **Runtime:** Node.js `26.x` (com `node:sqlite` `DatabaseSync` nativo).
2. **PowerShell (Windows):** invocar sempre `npm.cmd` e `npx.cmd` (`ExecutionPolicy` bloqueia `npm.ps1`) e separar comandos com `;` (nunca `&&`).
3. **Zero `node-gyp`:** é proibido adicionar pacotes nativos C/C++ em `backend/` ou `frontend/`. Toda persistência usa `node:sqlite` com `PRAGMA journal_mode = WAL;` e `PRAGMA foreign_keys = ON;`.
4. **Separação Estrita de Pacotes:** `backend/`, `frontend/` e `content/` são diretórios independentes. `backend/` e `frontend/` possuem `package.json`, `tsconfig.json` e `node_modules/` próprios, acoplados exclusivamente por `docs/api-contract.md` e pelo schema `TrackData`.

---

## 2. Stack Tecnológica

### 2.1 Backend (`backend/`, `127.0.0.1:3001`)
- **Runtime e Linguagem:** Node.js `26.x` + TypeScript `5.x`
- **HTTP:** Express + `cors` + `helmet`
- **Validação:** Zod (payloads REST, query params, env e validação completa dos arquivos `content/*.json`)
- **Banco de Dados:** SQLite nativo via `node:sqlite` (`DatabaseSync`), arquivo padrão `backend/data/hubschool.db` (e `:memory:` nos testes)
- **Testes:** Vitest + Supertest

### 2.2 Frontend (`frontend/`, `localhost:5173`)
- **UI e Build:** React 19 + TypeScript `5.x` + Vite 6 (proxy `/api` -> `http://127.0.0.1:3001`)
- **Estilos e Ícones:** Tailwind CSS v3 + Lucide React
- **Roteamento:** React Router v7
- **Compilador Client-Side:** pacote `typescript` em `dependencies` executando `ts.transpileModule` no navegador (modo `web-ts`)
- **Testes:** Vitest + `@testing-library/react` + `happy-dom`

### 2.3 Currículo (`content/*.json`)
- 4 arquivos estáticos UTF-8 versionados no repositório:
  - `content/javascript.json` (`executionMode: "web-playground"`, `recommendedOrder: 1`)
  - `content/typescript.json` (`executionMode: "web-playground"`, `recommendedOrder: 2`)
  - `content/nodejs.json` (`executionMode: "local-lab"`, `recommendedOrder: 3`)
  - `content/php.json` (`executionMode: "local-lab"`, `recommendedOrder: 4`)

---

## 3. Visão Geral da Arquitetura

```mermaid
flowchart LR
    UI["Portal Web\nReact 19 + Vite (:5173)"] -->|REST JSON /api/v1| API["Backend API\nExpress + Zod (:3001)"]

    subgraph Browser["Execucao Client-Side Segura"]
        UI --> TS["ts.transpileModule\n(Diagnosticos + JS Transpilado)"]
        UI --> Iframe["iframe sandbox='allow-scripts'\n(srcDoc + postMessage)"]
        UI --> LabGen["Gerador Lab PC\n(Download + PowerShell/Bash)"]
    end

    subgraph Backend["backend/ (Node 26 + Zero RCE)"]
        API --> Loader["ContentLoader + Zod\n(validate:content)"]
        API --> Services["Tracks, Progress, Notes,\nBookmarks, Snippets, Search"]
        Services --> Repo["SQLite Repositories\n(node:sqlite WAL + FK ON)"]
    end

    Loader --> Content[("content/*.json\nJS, TS, Node.js, PHP")]
    Repo --> DB[("SQLite Local\nbackend/data/hubschool.db")]
```

---

## 4. Schema Oficial do Currículo (`TrackData`)

Cada arquivo `content/<slug>.json` deve validar integralmente contra a interface abaixo (e seu respectivo schema Zod no backend):

```ts
export interface TrackData {
  slug: "javascript" | "typescript" | "nodejs" | "php";
  name: string;
  tagline: string;
  versionFocus: string;
  executionMode: "web-playground" | "local-lab";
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
      keyTools: {
        name: string;
        category: string;
        description: string;
      }[];
    };
  };
  roadmap: {
    level: "iniciante" | "intermediario" | "avancado";
    title: string;
    milestones: string[];
  }[];
  localSetupGuide: {
    windows: string[];
    linuxMac: string[];
    verifyCommand: string;
    ideRecommendations: string[];
    commonSetupErrors: {
      problem: string;
      fix: string;
    }[];
  };
  cheatsheet: {
    category: string;
    items: {
      label: string;
      snippet: string;
      note: string;
    }[];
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
    level: "iniciante" | "intermediario" | "avancado";
    description: string;
    lessons: {
      id: string; // Único globalmente entre todas as trilhas
      title: string;
      level: "iniciante" | "intermediario" | "avancado";
      estimatedMinutes: number;
      objectives: string[];
      contentMarkdown: string;
      keyTakeaways: string[];
      practice: {
        mode: "web-js" | "web-ts" | "local-node" | "local-php";
        title: string;
        instructions: string;
        files: {
          filename: string;
          html?: string;
          css?: string;
          code: string;
        };
        solutionCode: string;
        expectedConsoleOutput: string[];
        checks: {
          id: string;
          description: string;
          type: "output-includes" | "code-includes" | "code-regex" | "dom-selector";
          target: string;
        }[];
        localLab?: {
          prerequisites: string[];
          quickCreatePowerShell: string;
          quickCreateBash: string;
          runCommand: string;
          howToVerifyLocally: string[];
          troubleshooting: string[];
        };
      };
    }[];
  }[];
}
```

### Invariantes do Validador (`npm.cmd run validate:content`)
1. Todos os 4 arquivos (`javascript.json`, `typescript.json`, `nodejs.json`, `php.json`) existem em `CONTENT_DIR` e respeitam o schema Zod `TrackData`.
2. `lesson.id` é único globalmente entre todas as 4 trilhas; `module.id` é único dentro de cada trilha.
3. Coerência de modo:
   - Trilhas `web-playground` (`javascript`, `typescript`) usam `practice.mode` `"web-js"` ou `"web-ts"`.
   - Trilhas `local-lab` (`nodejs`, `php`) usam `practice.mode` `"local-node"` ou `"local-php"`, possuem `localLab` preenchido e utilizam apenas `checks` estáticos (`"code-includes"` ou `"code-regex"`).
4. Para toda aula, todo check de tipo `"code-includes"` (substring presente em `solutionCode`) e `"code-regex"` (`new RegExp(target, 'm').test(solutionCode)`) **deve passar** contra `practice.solutionCode`.

---

## 5. Modelo de Dados SQLite (`node:sqlite`)

Localização padrão: `backend/data/hubschool.db` (criado automaticamente na inicialização se o diretório existir ou após `fs.mkdirSync(..., { recursive: true })`).

Pragmas obrigatórios na abertura de conexão:
```sql
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
```

### 5.1 Tabelas

```sql
CREATE TABLE IF NOT EXISTS lesson_progress (
  lesson_id TEXT PRIMARY KEY,
  track_slug TEXT NOT NULL CHECK (track_slug IN ('javascript', 'typescript', 'nodejs', 'php')),
  status TEXT NOT NULL DEFAULT 'nao_iniciado' CHECK (status IN ('nao_iniciado', 'em_andamento', 'concluido')),
  challenge_passed INTEGER NOT NULL DEFAULT 0 CHECK (challenge_passed IN (0, 1)),
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_lesson_progress_track
  ON lesson_progress (track_slug, status);

CREATE TABLE IF NOT EXISTS study_notes (
  lesson_id TEXT PRIMARY KEY,
  track_slug TEXT NOT NULL CHECK (track_slug IN ('javascript', 'typescript', 'nodejs', 'php')),
  content TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_study_notes_track
  ON study_notes (track_slug);

CREATE TABLE IF NOT EXISTS bookmarks (
  lesson_id TEXT PRIMARY KEY,
  track_slug TEXT NOT NULL CHECK (track_slug IN ('javascript', 'typescript', 'nodejs', 'php')),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_bookmarks_track
  ON bookmarks (track_slug, created_at DESC);

CREATE TABLE IF NOT EXISTS saved_snippets (
  id TEXT PRIMARY KEY,
  track_slug TEXT NOT NULL CHECK (track_slug IN ('javascript', 'typescript', 'nodejs', 'php')),
  lesson_id TEXT NULL,
  title TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('web-js', 'web-ts', 'local-node', 'local-php')),
  html_code TEXT NOT NULL DEFAULT '',
  css_code TEXT NOT NULL DEFAULT '',
  main_code TEXT NOT NULL,
  is_favorite INTEGER NOT NULL DEFAULT 0 CHECK (is_favorite IN (0, 1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_saved_snippets_track
  ON saved_snippets (track_slug, updated_at DESC);
```

Observação: todas as consultas SQL devem usar **queries parametrizadas** (`stmt.get(...)`, `stmt.all(...)`, `stmt.run(...)`) e nunca interpolar strings do usuário em SQL.

---

## 6. Segurança Arquitetural e Execução

### 6.1 Zero RCE no Backend
- O backend **nunca** executa código JavaScript, TypeScript, Node.js ou PHP enviado por requisições HTTP ou lido do currículo.
- É proibido importar ou invocar `child_process`, `node:child_process`, `vm`, `node:vm`, `eval` ou `new Function` em `backend/src/`.

### 6.2 Playground Web Sandboxed (`web-js` e `web-ts`)
- O preview é renderizado exclusivamente em `<iframe sandbox="allow-scripts" srcDoc={...} />`.
- **Proibido adicionar `allow-same-origin`** ao atributo `sandbox`: o iframe deve permanecer em origem opaca (`null`), sem acesso a `window.parent` DOM, `localStorage`, cookies ou API do host.
- O script injetado no `srcDoc` intercepta `console.log/info/warn/error`, `window.onerror` e `unhandledrejection`, além de avaliar seletores `dom-selector` solicitados, enviando mensagens estruturadas via `window.parent.postMessage(...)` (com limite de 200 mensagens no painel para conter loops de log).
- O botão **Resetar Sandbox** altera a `key` React do `<iframe>`, destruindo imediatamente qualquer `setInterval`, `setTimeout` ou loop em execução.
- Para `web-ts`, o frontend compila o código com `ts.transpileModule(code, { reportDiagnostics: true, compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None, strict: true } })`, exibindo diagnósticos na UI e populando a aba read-only `JS Transpilado`.

### 6.3 Laboratório Guiado para PC (`local-node` e `local-php`)
- Para Node.js e PHP, o portal fornece editor de código com verificação estática local (`code-includes` e `code-regex`), download do arquivo fonte (`Blob`), saída esperada no terminal e geração dinâmica de comandos PowerShell e Bash de 1-clique contendo o **código atual do editor** para o aluno criar e executar na própria máquina.

### 6.4 Renderização Markdown Segura (Anti-XSS)
- O renderizador de `contentMarkdown` no frontend deve escapar todo HTML bruto (`&`, `<`, `>`, `"`, `'`) antes de aplicar transformações Markdown e nunca inserir HTML arbitrário vindo do usuário ou de snippets sem sanitização estrita.

---

## 7. Variáveis de Ambiente e Estrutura de Pastas

### `backend/.env.example`
```env
HOST=127.0.0.1
PORT=3001
DB_PATH=./data/hubschool.db
CONTENT_DIR=../content
```

### Estrutura Alvo do Repositório
```text
Hubschool/
├── AGENTS.md
├── README.md
├── .gitignore
├── content/
│   ├── javascript.json
│   ├── typescript.json
│   ├── nodejs.json
│   └── php.json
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
