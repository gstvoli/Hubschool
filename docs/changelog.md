# Changelog — Hubschool

Registro cronológico das principais decisões técnicas, marcos e entregas do projeto **Hubschool**.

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
