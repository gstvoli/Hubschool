# Hubschool

Estúdio local de programação e engenharia de software em PT-BR com **7 trilhas** em duas categorias (**Desenvolvimento** e **Arquitetura**), **754 exercícios** (`code` + `quiz`), **28 projetos práticos multilinguagem**, **Raio-X por tecnologia/disciplina**, **Estúdio Split-Pane** com **Playground Web Ao Vivo** (sandboxed + compilador TypeScript client-side), **Laboratório Guiado para PC** (`Node.js`, `PHP` e `Python`), **Estúdio de Arquitetura (`ArchitectureCaseStudio`)** com questões de múltipla escolha e Estudos de Caso / ADR, **7 temas** (modo escuro incluso), **Caderno de Snippets**, **Busca Global** e persistência local em `node:sqlite`.

Repositório público: [github.com/gstvoli/Hubschool](https://github.com/gstvoli/Hubschool)

## Visão Geral

O **Hubschool** reúne teoria estruturada e prática interativa 100% local/offline, sem Docker, sem bancos externos e sem compiladores C/C++ (`node-gyp`):

| # | Categoria | Trilha | Foco | Módulos | Aulas | Exercícios | Projetos | Modo |
| :-: | :--- | :--- | :--- | :-: | :-: | :-: | :-: | :--- |
| 1 | Desenvolvimento | **HTML5 & CSS3** (`html-css`) | HTML5 Semântico & CSS3 Moderno | 4 | 8 | 92 | 4 | Playground Web (`web-html-css`) |
| 2 | Desenvolvimento | **JavaScript** (`javascript`) | ES2024+ & Web APIs | 4 | 12 | 136 | 4 | Playground Web (`web-js`) |
| 3 | Desenvolvimento | **TypeScript** (`typescript`) | TypeScript 5.x (5.0 – 5.9) | 4 | 12 | 138 | 4 | Playground Web (`web-ts`) |
| 4 | Desenvolvimento | **Node.js** (`nodejs`) | Node.js 22–26 | 4 | 8 | 92 | 4 | Laboratório Guiado PC (`local-node`) |
| 5 | Desenvolvimento | **PHP** (`php`) | PHP 8.3–8.5 | 4 | 8 | 92 | 4 | Laboratório Guiado PC (`local-php`) |
| 6 | Desenvolvimento | **Python** (`python`) | Python 3.12–3.13 | 4 | 8 | 88 | 4 | Laboratório Guiado PC (`local-python`) |
| 7 | Arquitetura | **Arquitetura de Software** (`arquitetura-software`) | C4, SOLID, Clean/Hexagonal, DDD & Sistemas Distribuídos | 4 | 10 | 116 | 4 | Estúdio de Arquitetura (`arch-case`) |
| | **Total** | | | **28** | **66** | **754** | **28** | |

- **Navegação por categoria**: dropdown aninhado **`Trilhas`** no cabeçalho separando **Desenvolvimento** (`HTML & CSS`, `JS`, `TS`, `Node.js`, `PHP`, `Python`) e **Arquitetura** (`Arquitetura de Software`).
- **Aulas aprofundadas**: cada aula traz `contentMarkdown` com specs reais, `references` oficiais (MDN, TC39, TypeScript Handbook, nodejs.org, php.net, Martin Fowler, c4model, adr.github.io, 12factor, OpenTelemetry etc.), objetivos, *key takeaways* e desafio prático verificável.
- **Exercícios (6 a 12 por aula)**: `quiz` (4 opções + explicação) e `code` (carregam `starterFiles` e `checks` no Playground/Laboratório/ADR); na trilha de Arquitetura, >= 10 quizzes por aula focados em trade-offs reais.
- **Projetos práticos (4 por trilha, 24 no total)**: projetos multilinguagem e arquiteturais com passos marcáveis, referências e estúdio dedicado (`/projetos`).
- **Raio-X por Tecnologia/Disciplina**: "por baixo dos panos", casos de uso, quando evitar, roadmap em 3 níveis, guia de instalação/ferramentas locais, armadilhas comuns, cheatsheet e glossário filtráveis.
- **7 Temas**: `light`, `dark`, `monokai`, `onedark`, `dracula`, `nord` e `solarized-dark`, com alternador rápido Claro/Escuro e seletor visual no cabeçalho (`localStorage`).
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
npm.cmd run validate:content   # valida 7 trilhas, 66 aulas, 754 exercícios e 28 projetos
npm.cmd run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend
npm.cmd install
npm.cmd run dev
```

Depois de subir ambos os serviços, acesse `http://localhost:5173` e siga [docs/guia-uso.md](docs/guia-uso.md).

## Stack Tecnológica

Definida em [docs/arquitetura.md](docs/arquitetura.md) (zero Docker, zero `node-gyp`):

- **Backend (`backend/`, `127.0.0.1:3001`)**: Node.js `26.x` + TypeScript + Express + Zod + SQLite nativo (`node:sqlite` em modo `WAL`, `PRAGMA foreign_keys = ON`, migrations automáticas `001`..`004`) + `helmet` + `cors` + Vitest/Supertest.
- **Frontend (`frontend/`, `localhost:5173`)**: React 19 + TypeScript (`ts.transpileModule` client-side) + Vite 6 + Tailwind CSS v3 + React Router v7 + Lucide React + `ThemeContext` (7 temas) + `PageLoader`/`PageContentGate` + `ArchitectureCaseStudio` + Vitest/Testing Library/`happy-dom` (proxy `/api` -> `http://127.0.0.1:3001`).
- **Currículo (`content/*.json`)**: `html-css.json`, `javascript.json`, `typescript.json`, `nodejs.json`, `php.json`, `python.json` e `arquitetura-software.json` validados pelo schema `TrackData` v2.1 (Zod).

## Status Atual

- **Versão**: `2.2.1` — **aprovada na revisão independente de QA** (`@revisor`).
- **Validação**:
  - Currículo: `validate:content` OK — 7 trilhas, 28 módulos, 66 aulas, 754 exercícios, 28 projetos; `ts.transpileModule` (ES2022/strict) com 0 diagnósticos nos códigos TS.
  - Backend: `validate:content` OK, `build` OK, **19/19 testes** (4 arquivos, Vitest/Supertest, inclui migração `001 -> 004` e conteúdo real).
  - Frontend: `build` (`tsc --noEmit && vite build`) OK, **23/23 testes** (11 arquivos, Vitest/Testing Library), cobrindo 7 temas, `web-html-css`, `PageLoader`, dropdown aninhado `Trilhas`, painel lateral minimizável no estúdio, `ArchitectureCaseStudio`, exercícios e projetos.
  - Segurança: iframe sem `allow-same-origin`, Markdown sem `dangerouslySetInnerHTML`, zero `child_process`/`vm`/`eval`/`Function` em `backend/src/`, `.gitignore` cobrindo `.env`, `node_modules/`, `dist/` e `*.db*`.

## Estrutura do Projeto

```text
Hubschool/
├── .agents/skills/    # Skills do Antigravity (add-track, hubschool-release, obsidian-memory)
├── AGENTS.md          # Regras do workspace e esquema /swarm (13 membros) carregados automaticamente pelo Antigravity
├── README.md          # Visão geral, início rápido, stack e índice de documentação
├── .gitignore         # Protege .env, node_modules/, dist/ e bancos SQLite locais (*.db*)
├── content/           # Currículos JSON (html-css, javascript, typescript, nodejs, php, python, arquitetura-software)
├── docs/              # Requisitos, segurança, arquitetura, API, setup e guias
├── backend/           # API REST (/api/v1/*), validador Zod, SQLite (node:sqlite) e testes
└── frontend/          # Portal React, 7 temas, ArchitectureCaseStudio, Playground Web, Lab PC e testes
```

## Documentação

| Documento | Descrição | Status |
| :--- | :--- | :--- |
| [docs/requisitos.md](docs/requisitos.md) | Requisitos funcionais (v1, v2.0 e v2.1), RNF e casos de borda | Aprovado |
| [docs/analise-critica-e-seguranca.md](docs/analise-critica-e-seguranca.md) | Riscos: isolamento iframe, TS client-side, Zero RCE, SQLite e `/swarm` | Aprovado |
| [docs/arquitetura.md](docs/arquitetura.md) | Stack, schema `TrackData` v2.1, modelo SQLite e migrations `001..003`, temas e segurança | Aprovado |
| [docs/api-contract.md](docs/api-contract.md) | Contrato REST `/api/v1/*` v2.1 (`category`, `arch-case`, exercícios e projetos) | Aprovado |
| [docs/setup.md](docs/setup.md) | Pré-requisitos, `.env`, scripts (`npm.cmd`), validação de conteúdo e testes | Aprovado |
| [docs/guia-uso.md](docs/guia-uso.md) | Guia das telas: Dashboard, Raio-X, Estúdio, `ArchitectureCaseStudio`, Projetos, Busca e Temas | Aprovado |
| [docs/proximos-passos.md](docs/proximos-passos.md) | Checklist rápido para clonar, subir, testar e validar em outro PC | Ativo |
| [docs/guia-antigravity-swarm.md](docs/guia-antigravity-swarm.md) | Como retomar o projeto e o `/swarm` (13 membros) no Antigravity | Ativo |
| [docs/changelog.md](docs/changelog.md) | Registro cronológico de decisões e entregas (`1.0.0`, `2.0.0`, `2.0.1`, `2.1.0`..`2.1.6`, `2.2.0`, `2.2.1`) | Ativo |
| [AGENTS.md](AGENTS.md) | Contexto automático para Antigravity (stack, segurança e papéis `/swarm`) | Ativo |

## Estrutura da Equipe (`/swarm` — 13 Membros)

| Papel | Responsabilidade Principal | Escopo de Arquivos |
| :--- | :--- | :--- |
| **`requisitos`** | Requisitos funcionais/não funcionais e análise crítica de segurança | `docs/requisitos.md`, `docs/analise-critica-e-seguranca.md` |
| **`arquiteto`** | Regras do workspace, stack, schema `TrackData`, SQLite e contrato REST | `AGENTS.md`, `docs/arquitetura.md`, `docs/api-contract.md` |
| **`curriculo-html-css`** | Trilha HTML5 & CSS3 (aulas, exercícios, 4 projetos) | `content/html-css.json` |
| **`curriculo-web`** | Trilha JavaScript | `content/javascript.json` |
| **`curriculo-ts`** | Trilha TypeScript | `content/typescript.json` |
| **`curriculo-backend`** | Trilha Node.js | `content/nodejs.json` |
| **`curriculo-php`** | Trilha PHP | `content/php.json` |
| **`curriculo-arquitetura`** | Trilha Arquitetura de Software (aulas, quizzes, ADRs, 4 projetos) | `content/arquitetura-software.json` |
| **`dev-backend`** | Validador Zod, API REST, `node:sqlite`, migrations `001..003` e testes | `.gitignore`, `backend/**` |
| **`dev-frontend`** | Portal React, 7 temas, navbar por categoria, `ArchitectureCaseStudio`, Playground Web, Lab PC e testes | `frontend/**` |
| **`revisor`** | Auditoria de segurança, conteúdo, specs, builds, testes e E2E | Somente leitura |
| **`documentador`** | README, guias, changelog, Conventional Commits e publicação no GitHub | `README.md`, `docs/setup.md`, `docs/guia-uso.md`, `docs/proximos-passos.md`, `docs/guia-antigravity-swarm.md`, `docs/changelog.md` |
| **`monitor`** | Monitoramento anti-stall do swarm (`swarm_monitor`) | Nenhum arquivo |
