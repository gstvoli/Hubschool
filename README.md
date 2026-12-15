# Hubschool

Portal local de estudos práticos de programação em PT-BR com 4 trilhas (`JavaScript`, `TypeScript`, `Node.js` e `PHP`), **Raio-X técnico por tecnologia**, **Estúdio Split-Pane** com **Playground Web Ao Vivo** (sandboxed + compilador TypeScript client-side) e **Laboratório Guiado para PC** (`Node.js` e `PHP`), **Caderno de Snippets**, **Busca Global** e persistência local em `node:sqlite`.

## Visão Geral

O **Hubschool** reúne teoria estruturada e prática interativa 100% local/offline sem Docker, sem bancos externos e sem compiladores C/C++ (`node-gyp`):

- **4 Trilhas Completas (16 módulos, 40 aulas)**:
  - **JavaScript** (`ES2024+ & Web APIs`, 4 módulos, **12 aulas**) — execução no navegador via **Playground Web Ao Vivo** (`web-js`).
  - **TypeScript** (`TypeScript 5.x`, 4 módulos, **12 aulas**) — transpilação real client-side (`ts.transpileModule` ES2022 + `strict: true`) com aba `JS Transpilado`, diagnósticos em tempo real e preview sandboxed (`web-ts`).
  - **Node.js** (`Node.js 22–26`, 4 módulos, **8 aulas**) — **Laboratório Guiado para PC** (`local-node`) com verificador estático de código, download `.mjs` e scripts 1-clique dinâmicos em PowerShell e Bash.
  - **PHP** (`PHP 8.3–8.5`, 4 módulos, **8 aulas**) — **Laboratório Guiado para PC** (`local-php`) com verificador estático de código, download `.php` e scripts 1-clique dinâmicos em PowerShell e Bash.
- **Raio-X por Tecnologia**: visão aprofundada ("por baixo dos panos"), casos de uso, quando evitar, roadmap em 3 níveis, guia de instalação local (Windows/Linux/macOS), armadilhas comuns (`badExample` vs `goodExample`), cheatsheet e glossário filtráveis.
- **Estúdio Split-Pane & Segurança**:
  - Preview web em `<iframe sandbox="allow-scripts">` **sem** `allow-same-origin` (`srcDoc` + `postMessage`, limite de 200 logs e botão **Resetar Sandbox** que recria o iframe para encerrar timers/loops).
  - Renderizador Markdown XSS-safe (escapa HTML bruto e sanitiza URLs, sem `dangerouslySetInnerHTML`).
  - **Zero RCE no backend**: nenhum endpoint executa código do usuário ou comandos de shell (`child_process`, `vm`, `eval`, `Function` proibidos em `backend/src/`).
- **Persistência Local e Produtividade**: progresso por aula, aprovação automática em desafios, anotações pessoais (`study_notes`), favoritos (`bookmarks`), **Playground Livre & Caderno de Snippets** (`/playground`) e **Busca Global** (`/busca`) em SQLite nativo (`backend/data/hubschool.db`).

## Início Rápido (Windows PowerShell)

> Utilize `npm.cmd` e `;` no PowerShell caso a `ExecutionPolicy` bloqueie `npm.ps1`. Guia detalhado em [docs/setup.md](docs/setup.md).

```powershell
# Terminal 1 — Backend (http://127.0.0.1:3001)
cd backend
Copy-Item .env.example .env
npm.cmd install
npm.cmd run validate:content   # valida as 4 trilhas (16 módulos, 40 aulas)
npm.cmd run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend
npm.cmd install
npm.cmd run dev
```

Depois de subir ambos os serviços, acesse `http://localhost:5173` e siga o passo a passo em [docs/guia-uso.md](docs/guia-uso.md).

## Stack Tecnológica

Definida em [docs/arquitetura.md](docs/arquitetura.md) (zero Docker, zero `node-gyp`):

- **Backend (`backend/`, `127.0.0.1:3001`)**: Node.js `26.x` + TypeScript + Express + Zod + SQLite nativo (`node:sqlite` em modo `WAL` com `PRAGMA foreign_keys = ON`) + `helmet` + `cors` + Vitest/Supertest.
- **Frontend (`frontend/`, `localhost:5173`)**: React 19 + TypeScript (`ts.transpileModule` client-side) + Vite 6 + Tailwind CSS v3 + React Router v7 + Lucide React + Vitest/Testing Library/`happy-dom` (proxy `/api` -> `http://127.0.0.1:3001`).
- **Currículo (`content/*.json`)**: `javascript.json`, `typescript.json`, `nodejs.json` e `php.json` validados pelo schema `TrackData` (Zod).

## Status Atual

- **Fase**: MVP concluído e **aprovado na revisão independente de QA** (`@revisor`).
- **Concluído e aprovado**:
  - Requisitos (`RF-01..RF-24`) e Análise Crítica/Segurança ([docs/requisitos.md](docs/requisitos.md), [docs/analise-critica-e-seguranca.md](docs/analise-critica-e-seguranca.md)) — **aprovados**.
  - Arquitetura e Contrato REST (`/api/v1/*`) ([docs/arquitetura.md](docs/arquitetura.md), [docs/api-contract.md](docs/api-contract.md)) — **aprovados**.
  - Currículo (`content/*.json`): **4 trilhas, 16 módulos e 40 aulas** (`javascript`: 12, `typescript`: 12, `nodejs`: 8, `php`: 8) validadas por `validate:content` — **aprovado**.
  - Backend (`backend/`): `validate:content` OK, build `tsc` limpo, **17/17 testes passando** (4 arquivos Vitest/Supertest) e E2E ao vivo verificado — **aprovado**.
  - Frontend (`frontend/`): build `tsc --noEmit && vite build` limpo, **14/14 testes passando** (6 arquivos Vitest/Testing Library) — **aprovado**.
  - Documentação operacional ([docs/setup.md](docs/setup.md), [docs/guia-uso.md](docs/guia-uso.md), [docs/proximos-passos.md](docs/proximos-passos.md), [docs/guia-antigravity-swarm.md](docs/guia-antigravity-swarm.md), [docs/changelog.md](docs/changelog.md)) — **finalizada**.

## Estrutura do Projeto

```text
Hubschool/
├── AGENTS.md          # Regras do workspace e esquema /swarm carregados automaticamente pelo Antigravity
├── README.md          # Visão geral, início rápido, stack e índice de documentação
├── .gitignore         # Protege .env, node_modules/, dist/ e bancos SQLite locais (*.db*)
├── content/           # Currículos JSON (javascript.json, typescript.json, nodejs.json, php.json)
├── docs/              # Documentação funcional, segurança, arquitetura, API, setup e guias
├── backend/           # API REST (/api/v1/*), validador Zod, SQLite (node:sqlite) e testes
└── frontend/          # Portal React, Playground Web JS/TS sandboxed, Lab PC Node/PHP e testes
```

## Documentação

| Documento | Descrição | Status |
| :--- | :--- | :--- |
| [docs/requisitos.md](docs/requisitos.md) | Requisitos funcionais (`RF-01..RF-24`), RNF e casos de borda | Aprovado |
| [docs/analise-critica-e-seguranca.md](docs/analise-critica-e-seguranca.md) | Análise de riscos: isolamento iframe, TS client-side, Zero RCE, SQLite e `/swarm` | Aprovado |
| [docs/arquitetura.md](docs/arquitetura.md) | Stack, schema `TrackData`, modelo SQLite, segurança e estrutura de pastas | Aprovado |
| [docs/api-contract.md](docs/api-contract.md) | Contrato REST `/api/v1/*` entre `backend/` e `frontend/` | Aprovado |
| [docs/setup.md](docs/setup.md) | Pré-requisitos, `.env`, scripts (`npm.cmd`), validação de conteúdo e testes | Aprovado |
| [docs/guia-uso.md](docs/guia-uso.md) | Guia prático das telas: Dashboard, Raio-X, Estúdio Split-Pane, Lab PC, Caderno e Busca | Aprovado |
| [docs/proximos-passos.md](docs/proximos-passos.md) | Checklist rápido para clonar, subir, testar e validar o Hubschool em outro PC | Ativo |
| [docs/guia-antigravity-swarm.md](docs/guia-antigravity-swarm.md) | Guia para retomar o projeto e a equipe `/swarm` no Antigravity em outro PC | Ativo |
| [docs/changelog.md](docs/changelog.md) | Registro cronológico de decisões, entregas e aprovação de QA | Ativo |
| [AGENTS.md](AGENTS.md) | Contexto automático para Antigravity (stack, segurança e papéis `/swarm`) | Ativo |

## Estrutura da Equipe (`/swarm`)

| Papel | Responsabilidade Principal | Escopo de Arquivos |
| :--- | :--- | :--- |
| **Requisitos (`requisitos`)** | Levantamento funcional (`RF-01..RF-24`), RNFs e análise crítica/segurança | `docs/requisitos.md`, `docs/analise-critica-e-seguranca.md` |
| **Arquiteto (`arquiteto`)** | Regras do workspace, stack, schema `TrackData`, SQLite e contrato REST | `AGENTS.md`, `docs/arquitetura.md`, `docs/api-contract.md` |
| **Currículo Web (`curriculo-web`)** | Conteúdo didático, Raio-X e desafios das trilhas JavaScript e TypeScript | `content/javascript.json`, `content/typescript.json` |
| **Currículo Backend (`curriculo-backend`)** | Conteúdo didático, Raio-X e desafios Lab PC das trilhas Node.js e PHP | `content/nodejs.json`, `content/php.json` |
| **Dev Backend (`dev-backend`)** | Validador Zod `validate:content`, API REST `/api/v1/*`, `node:sqlite` e testes | `.gitignore`, `backend/**` |
| **Dev Frontend (`dev-frontend`)** | Portal React, Playground Web JS/TS sandboxed, Lab PC Node/PHP e testes | `frontend/**` |
| **Revisor / QA (`revisor`)** | Auditoria de segurança, conteúdo, specs, builds, testes e E2E | Somente leitura |
| **Documentador (`documentador`)** | README, guias operacionais, changelog e commits locais em `main` | `README.md`, `docs/setup.md`, `docs/guia-uso.md`, `docs/proximos-passos.md`, `docs/guia-antigravity-swarm.md`, `docs/changelog.md` |
| **Monitor (`monitor`)** | Monitoramento anti-stall do swarm (`swarm_monitor`) | Nenhum arquivo |
