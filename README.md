# Hubschool

Estúdio local de programação em PT-BR com **5 trilhas** (`HTML5 & CSS3`, `JavaScript`, `TypeScript`, `Node.js` e `PHP`), **550 exercícios** (`code` + `quiz`), **20 projetos práticos multilinguagem**, **Raio-X por tecnologia**, **Estúdio Split-Pane** com **Playground Web Ao Vivo** (sandboxed + compilador TypeScript client-side), **Laboratório Guiado para PC** (`Node.js` e `PHP`), **7 temas** (modo escuro incluso), **Caderno de Snippets**, **Busca Global** e persistência local em `node:sqlite`.

Repositório público: [github.com/gstvoli/Hubschool](https://github.com/gstvoli/Hubschool)

## Visão Geral

O **Hubschool** reúne teoria estruturada e prática interativa 100% local/offline, sem Docker, sem bancos externos e sem compiladores C/C++ (`node-gyp`):

| # | Trilha | Foco | Módulos | Aulas | Exercícios | Projetos | Modo |
| :-: | :--- | :--- | :-: | :-: | :-: | :-: | :--- |
| 1 | **HTML5 & CSS3** (`html-css`) | HTML5 Semântico & CSS3 Moderno | 4 | 8 | 92 | 4 | Playground Web (`web-html-css`) |
| 2 | **JavaScript** (`javascript`) | ES2024+ & Web APIs | 4 | 12 | 136 | 4 | Playground Web (`web-js`) |
| 3 | **TypeScript** (`typescript`) | TypeScript 5.x (5.0 – 5.9) | 4 | 12 | 138 | 4 | Playground Web (`web-ts`) |
| 4 | **Node.js** (`nodejs`) | Node.js 22–26 | 4 | 8 | 92 | 4 | Laboratório Guiado PC (`local-node`) |
| 5 | **PHP** (`php`) | PHP 8.3–8.5 | 4 | 8 | 92 | 4 | Laboratório Guiado PC (`local-php`) |
| | **Total** | | **20** | **48** | **550** | **20** | |

- **Aulas aprofundadas**: cada aula traz `contentMarkdown` com specs reais, `references` oficiais (MDN, TC39, TypeScript Handbook, nodejs.org, php.net etc.), objetivos, *key takeaways* e desafio prático verificável.
- **Exercícios (6 a 12 por aula)**: `quiz` (4 opções + explicação) e `code` (carregam `starterFiles` e `checks` no Playground/Laboratório); progresso salvo em SQLite.
- **Projetos práticos (4 por trilha)**: HTML5 + CSS3 + JS/TS/Node/PHP (ex.: Landing Page com Grid & Container Queries, Taskboard com `node:sqlite`, Cofre de Autenticação PHP com CSRF), com passos marcáveis, referências e estúdio dedicado (`/projetos`).
- **Raio-X por Tecnologia**: "por baixo dos panos", casos de uso, quando evitar, roadmap em 3 níveis, guia de instalação local (Windows/Linux/macOS), armadilhas comuns, cheatsheet e glossário filtráveis.
- **7 Temas**: `light`, `dark`, `monokai`, `onedark`, `dracula`, `nord` e `solarized-dark`, com alternador rápido Claro/Escuro e seletor visual no cabeçalho (persistidos em `localStorage`).
- **Segurança**:
  - Preview web em `<iframe sandbox="allow-scripts">` **sem** `allow-same-origin` (`srcDoc` + `postMessage`, limite de 200 logs e **Resetar Sandbox** que recria o iframe).
  - Renderizador Markdown XSS-safe (escapa HTML bruto, sem `dangerouslySetInnerHTML`).
  - **Zero RCE no backend**: `child_process`, `vm`, `eval` e `Function` proibidos em `backend/src/`.

## Início Rápido (Windows PowerShell)

> Utilize `npm.cmd` e `;` no PowerShell caso a `ExecutionPolicy` bloqueie `npm.ps1`. Guia detalhado em [docs/setup.md](docs/setup.md).

```powershell
# Terminal 1 — Backend (http://127.0.0.1:3001)
cd backend
Copy-Item .env.example .env
npm.cmd install
npm.cmd run validate:content   # valida 5 trilhas, 48 aulas, 550 exercícios e 20 projetos
npm.cmd run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend
npm.cmd install
npm.cmd run dev
```

Depois de subir ambos os serviços, acesse `http://localhost:5173` e siga [docs/guia-uso.md](docs/guia-uso.md).

## Stack Tecnológica

Definida em [docs/arquitetura.md](docs/arquitetura.md) (zero Docker, zero `node-gyp`):

- **Backend (`backend/`, `127.0.0.1:3001`)**: Node.js `26.x` + TypeScript + Express + Zod + SQLite nativo (`node:sqlite` em modo `WAL`, `PRAGMA foreign_keys = ON`, migração automática v1 -> v2) + `helmet` + `cors` + Vitest/Supertest.
- **Frontend (`frontend/`, `localhost:5173`)**: React 19 + TypeScript (`ts.transpileModule` client-side) + Vite 6 + Tailwind CSS v3 + React Router v7 + Lucide React + `ThemeContext` (7 temas) + Vitest/Testing Library/`happy-dom` (proxy `/api` -> `http://127.0.0.1:3001`).
- **Currículo (`content/*.json`)**: `html-css.json`, `javascript.json`, `typescript.json`, `nodejs.json` e `php.json` validados pelo schema `TrackData` v2.0 (Zod).

## Status Atual

- **Versão**: `2.0.0` — **aprovada na revisão independente de QA** (`@revisor`).
- **Validação**:
  - Currículo: `validate:content` OK — 5 trilhas, 20 módulos, 48 aulas, 550 exercícios, 20 projetos; `ts.transpileModule` (ES2022/strict) com 0 diagnósticos nos códigos TS.
  - Backend: `validate:content` OK, `build` OK, **19/19 testes** (4 arquivos, Vitest/Supertest, inclui migração v1 -> v2 e conteúdo real) e E2E ao vivo.
  - Frontend: `build` (`tsc --noEmit && vite build`) OK, **19/19 testes** (9 arquivos, Vitest/Testing Library), incluindo 7 temas, `web-html-css`, exercícios e projetos.
  - Segurança: iframe sem `allow-same-origin`, Markdown sem `dangerouslySetInnerHTML`, zero `child_process`/`vm`/`eval`/`Function` em `backend/src/`, `.gitignore` cobrindo `.env`, `node_modules/`, `dist/` e `*.db*`.

## Estrutura do Projeto

```text
Hubschool/
├── AGENTS.md          # Regras do workspace e esquema /swarm (12 membros) carregados automaticamente pelo Antigravity
├── README.md          # Visão geral, início rápido, stack e índice de documentação
├── .gitignore         # Protege .env, node_modules/, dist/ e bancos SQLite locais (*.db*)
├── content/           # Currículos JSON (html-css, javascript, typescript, nodejs, php)
├── docs/              # Requisitos, segurança, arquitetura, API, setup e guias
├── backend/           # API REST (/api/v1/*), validador Zod, SQLite (node:sqlite) e testes
└── frontend/          # Portal React, 7 temas, Playground Web, Lab PC, Exercícios, Projetos e testes
```

## Documentação

| Documento | Descrição | Status |
| :--- | :--- | :--- |
| [docs/requisitos.md](docs/requisitos.md) | Requisitos funcionais (v1 + v2.0), RNF e casos de borda | Aprovado |
| [docs/analise-critica-e-seguranca.md](docs/analise-critica-e-seguranca.md) | Riscos: isolamento iframe, TS client-side, Zero RCE, SQLite e `/swarm` | Aprovado |
| [docs/arquitetura.md](docs/arquitetura.md) | Stack, schema `TrackData` v2.0, modelo SQLite v2, migração, temas e segurança | Aprovado |
| [docs/api-contract.md](docs/api-contract.md) | Contrato REST `/api/v1/*` v2.0 (exercícios e projetos) | Aprovado |
| [docs/setup.md](docs/setup.md) | Pré-requisitos, `.env`, scripts (`npm.cmd`), validação de conteúdo e testes | Aprovado |
| [docs/guia-uso.md](docs/guia-uso.md) | Guia das telas: Dashboard, Raio-X, Estúdio, Exercícios, Projetos, Caderno, Busca e Temas | Aprovado |
| [docs/proximos-passos.md](docs/proximos-passos.md) | Checklist rápido para clonar, subir, testar e validar em outro PC | Ativo |
| [docs/guia-antigravity-swarm.md](docs/guia-antigravity-swarm.md) | Como retomar o projeto e o `/swarm` (12 membros) no Antigravity | Ativo |
| [docs/changelog.md](docs/changelog.md) | Registro cronológico de decisões e entregas (`1.0.0`, `2.0.0`) | Ativo |
| [AGENTS.md](AGENTS.md) | Contexto automático para Antigravity (stack, segurança e papéis `/swarm`) | Ativo |

## Estrutura da Equipe (`/swarm` — 12 Membros)

| Papel | Responsabilidade Principal | Escopo de Arquivos |
| :--- | :--- | :--- |
| **`requisitos`** | Requisitos funcionais/não funcionais e análise crítica de segurança | `docs/requisitos.md`, `docs/analise-critica-e-seguranca.md` |
| **`arquiteto`** | Regras do workspace, stack, schema `TrackData`, SQLite e contrato REST | `AGENTS.md`, `docs/arquitetura.md`, `docs/api-contract.md` |
| **`curriculo-html-css`** | Trilha HTML5 & CSS3 (aulas, exercícios, 4 projetos) | `content/html-css.json` |
| **`curriculo-web`** | Trilha JavaScript | `content/javascript.json` |
| **`curriculo-ts`** | Trilha TypeScript | `content/typescript.json` |
| **`curriculo-backend`** | Trilha Node.js | `content/nodejs.json` |
| **`curriculo-php`** | Trilha PHP | `content/php.json` |
| **`dev-backend`** | Validador Zod, API REST, `node:sqlite`, migração v1 -> v2 e testes | `.gitignore`, `backend/**` |
| **`dev-frontend`** | Portal React, 7 temas, Playground Web, Lab PC, Exercícios, Projetos e testes | `frontend/**` |
| **`revisor`** | Auditoria de segurança, conteúdo, specs, builds, testes e E2E | Somente leitura |
| **`documentador`** | README, guias, changelog, Conventional Commits e publicação no GitHub | `README.md`, `docs/setup.md`, `docs/guia-uso.md`, `docs/proximos-passos.md`, `docs/guia-antigravity-swarm.md`, `docs/changelog.md` |
| **`monitor`** | Monitoramento anti-stall do swarm (`swarm_monitor`) | Nenhum arquivo |
