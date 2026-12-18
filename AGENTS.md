---
description: Contexto oficial do projeto Hubschool (v2.1), regras técnicas e estrutura padrão de equipe /swarm (13 membros) carregados automaticamente pelo Antigravity em qualquer máquina.
---

# Hubschool — Regras do Workspace e Esquema Swarm (v2.1)

## 1. Visão Geral e Stack
Portal local de estudos práticos de programação e engenharia de software em PT-BR com **7 trilhas** separadas em duas categorias na barra de navegação:
- **Desenvolvimento** (`category: "desenvolvimento"`): `HTML5 & CSS3`, `JavaScript`, `TypeScript`, `Node.js`, `PHP` e `Python`
- **Arquitetura** (`category: "arquitetura"`): `Arquitetura de Software` (`C4`, `SOLID`, `GoF`, `Clean/Hexagonal`, `DDD`, `EDA/Sagas/Outbox`, `Resiliência`, `Observabilidade & Segurança`)

Inclui Raio-X por tecnologia/disciplina, Estúdio Split-Pane com Playground Web Ao Vivo (`<iframe sandbox="allow-scripts">` + compilador TypeScript client-side), Laboratório Guiado para PC (`Node.js`, `PHP` e `Python`), **Estúdio de Arquitetura (`ArchitectureCaseStudio`)** com questões de múltipla escolha (`quiz`) e Estudos de Caso / ADR (`arch-case`), **6 a 12 exercícios por aula**, **28 projetos práticos (4 por trilha)**, **Modo Escuro com 7 temas** (`light`, `dark`, `monokai`, `onedark`, `dracula`, `nord`, `solarized-dark`), Caderno de Snippets, Busca Global e persistência local.

- **Backend (`backend/`, `127.0.0.1:3001`)**: Node.js `26.x` + TypeScript + Express + Zod + SQLite nativo (`node:sqlite`, `WAL`, `PRAGMA foreign_keys = ON`) + Vitest/Supertest.
- **Frontend (`frontend/`, `localhost:5173`)**: React 19 + TypeScript + Vite 6 + Tailwind CSS v3 + React Router v7 + Lucide React + compilador `typescript` client-side (`ts.transpileModule`) + `ThemeContext` (7 temas) + `PageLoader`/`PageContentGate` + Vitest/Testing Library/`happy-dom` (proxy `/api` -> `http://127.0.0.1:3001`).
- **Currículo (`content/*.json`)**: `content/html-css.json`, `content/javascript.json`, `content/typescript.json`, `content/nodejs.json`, `content/php.json`, `content/python.json`, `content/arquitetura-software.json` seguindo o schema `TrackData` v2.1.
- **Banco local**: `backend/data/hubschool.db` (migrations automáticas `001`..`004` no boot; zero Docker, zero banco externo, zero compilador C++).

## 2. Documentos-Fonte (Ler Antes de Alterar)
- `README.md` — visão geral, início rápido e status atual.
- `docs/requisitos.md` — requisitos funcionais e não funcionais (v1, v2.0 e v2.1).
- `docs/analise-critica-e-seguranca.md` — auditoria de riscos arquiteturais, isolamento XSS/iframe, zero RCE e decisões pedagógicas.
- `docs/arquitetura.md` — arquitetura, schema `TrackData` v2.1, modelo SQLite e migrations (`v1->v2->v3`), temas e segurança.
- `docs/api-contract.md` — contrato REST `/api/v1/*` v2.1 entre `backend/` e `frontend/`.
- `docs/setup.md` — setup completo no Windows/Linux/macOS, variáveis `.env`, scripts e testes.
- `docs/guia-uso.md` — guia operacional das telas do portal (Dashboard, Raio-X, Estúdio Split-Pane, Exercícios, Arquitetura/ADR, Projetos, Playground, Busca, Temas).
- `docs/proximos-passos.md` — checklist rápido para rodar, validar e evoluir em outro PC.
- `docs/guia-antigravity-swarm.md` — como retomar este projeto e o `/swarm` em outro PC.
- `docs/changelog.md` — histórico cronológico de decisões e entregas.
- **Memória Persistente (Obsidian):** pasta isolada `Projetos/Hubschool/` no vault `obsidian-anotacoes` (`https://github.com/gstvoli/obsidian-anotacoes`), acessível via servidor MCP `obsidian-hubschool` e governada pela skill `.agents/skills/obsidian-memory/SKILL.md` (ler `index.md` primeiro; registrar logs de sessão em `agent-logs/`).

## 3. Regras Técnicas e Segurança Obrigatórias
1. **Windows PowerShell**: usar sempre `npm.cmd` e `npx.cmd` (`ExecutionPolicy` bloqueia `npm.ps1`), e encadear comandos com `;` em vez de `&&`. Em macOS/Linux usar `npm`/`npx`.
2. **Zero `node-gyp`**: não adicionar dependências nativas C/C++ em `backend/` ou `frontend/`. Manter SQLite nativo (`node:sqlite` com `DatabaseSync`, `WAL` e `PRAGMA foreign_keys = ON`).
3. **Zero RCE no Backend**: é **proibido** executar código do usuário no backend (`child_process`, `vm`, `eval`, `Function` são proibidos para execução de snippets, exercícios, lições ou projetos). Trilhas `Node.js`, `PHP` e `Python` operam via Laboratório Guiado para PC; `Arquitetura de Software` (`arch-case`) opera via quizzes interativos e validação estática de ADRs/estudos de caso.
4. **Isolamento do Playground Web & Anti-XSS**:
   - Preview web (`web-html-css`, `web-js`, `web-ts`) deve usar `<iframe sandbox="allow-scripts">` **SEM** `allow-same-origin`, com `srcDoc` e comunicação controlada via `postMessage` (limite de logs e reset recriando `key` do iframe).
   - Renderizador Markdown no frontend deve **sempre escapar HTML bruto** antes de formatar, impedindo XSS.
   - Transpilação TypeScript ocorre 100% client-side com `ts.transpileModule` (`reportDiagnostics: true`).
5. **Segurança e Versionamento**: nunca versionar `.env`, `node_modules/`, `dist/`, `backend/data/*.db*`, `*.log` ou `coverage/`. Validar `git diff --cached --name-only` antes de qualquer commit ou push.
6. **Validação antes de aprovar mudanças**:
   - `backend/`: `npm.cmd run validate:content`, `npm.cmd run build` e `npm.cmd test`
   - `frontend/`: `npm.cmd run build` e `npm.cmd test`
7. **Versionamento SemVer, Documentação, Commit e Push Obrigatórios**:
   - Usar **SemVer** (`MAJOR.MINOR.PATCH`): para pequenas alterações, correções, ajustes de UX ou documentação, incrementar o `PATCH` em `v2.1.x` (ex.: `2.1.2` -> `2.1.3`); usar `MINOR` (`2.2.0`) apenas para novas funcionalidades maiores compatíveis.
   - Ao finalizar qualquer alteração validada (após passar os checks da regra 6 e validar `git diff --cached --name-only` da regra 5), sempre registrar a nova versão `v2.1.x` em `docs/changelog.md`, manter `README.md` atualizado (versão, totais e recursos), criar commit seguindo Conventional Commits em `main` e executar `git push` para o repositório remoto (`https://github.com/gstvoli/Hubschool`).

## 4. Esquema Padrão da Equipe (`/swarm` — 13 Membros)
Quando uma sessão `/swarm` operar neste projeto, usar esta divisão de papéis com **posse exclusiva de arquivos** (nunca colocar dois workers editando o mesmo arquivo):

| Membro | Papel | Posse Exclusiva |
| :--- | :--- | :--- |
| `requisitos` | Analista de Requisitos e Segurança Pedagógica (`RF`s, RNFs, análise crítica) | `docs/requisitos.md`, `docs/analise-critica-e-seguranca.md` |
| `arquiteto` | Arquiteto de Software (`.git` init, regras do workspace, stack, schema `TrackData`, SQLite, contrato REST) | `AGENTS.md`, `docs/arquitetura.md`, `docs/api-contract.md` (e `git init -b main`) |
| `curriculo-html-css` | Autor de Currículo HTML5 & CSS3 | `content/html-css.json` |
| `curriculo-web` | Autor de Currículo JavaScript | `content/javascript.json` |
| `curriculo-ts` | Autor de Currículo TypeScript | `content/typescript.json` |
| `curriculo-backend` | Autor de Currículo Node.js | `content/nodejs.json` |
| `curriculo-php` | Autor de Currículo PHP | `content/php.json` |
| `curriculo-arquitetura` | Autor de Currículo Arquitetura de Software | `content/arquitetura-software.json` |
| `dev-backend` | Desenvolvedor Backend (`.gitignore`, loader/validador Zod, SQLite `node:sqlite`, migrations `001`..`003`, API REST `/api/v1/*`, testes) | `.gitignore`, `backend/**` |
| `dev-frontend` | Desenvolvedor Frontend (portal React, 7 temas, navbar por categoria, `ArchitectureCaseStudio`, Playground Web sandboxed, Lab PC, Exercícios, Projetos, testes) | `frontend/**` |
| `revisor` | Revisor / QA e Auditor de Segurança (audita specs, conteúdo, segurança, roda builds/testes/E2E) | **Somente leitura** |
| `documentador` | Documentador Técnico e Git (README, guias, changelog, Conventional Commits em `main` e push para `https://github.com/gstvoli/Hubschool` quando instruído) | `README.md`, `docs/setup.md`, `docs/guia-uso.md`, `docs/proximos-passos.md`, `docs/guia-antigravity-swarm.md`, `docs/changelog.md` |
| `monitor` | Monitor de stall (carrega skill `swarm_monitor`) | Nenhum arquivo |

Regras de operação do swarm:
- Somente `@coordinator` fala com o usuário.
- Mudanças de contrato passam por `@requisitos` / `@arquiteto` antes de alterar `content/`, `backend/` ou `frontend/`.
- Somente `@documentador` executa `git add`, `git commit` e `git push` (repositório remoto `https://github.com/gstvoli/Hubschool`, obrigatório ao final de cada entrega validada).
