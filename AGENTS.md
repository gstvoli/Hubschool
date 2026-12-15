---
description: Contexto oficial do projeto Hubschool, regras técnicas e estrutura padrão de equipe /swarm carregados automaticamente pelo Antigravity em qualquer máquina.
---

# Hubschool — Regras do Workspace e Esquema Swarm

## 1. Visão Geral e Stack
Portal local de estudos práticos de programação em PT-BR com 4 trilhas (`JavaScript`, `TypeScript`, `Node.js` e `PHP`), Raio-X por tecnologia, Estúdio Split-Pane com Playground Web Ao Vivo (`<iframe sandbox="allow-scripts">` + compilador TypeScript client-side) e Laboratório Guiado para PC (`Node.js` e `PHP`), Caderno de Snippets, Busca Global e persistência local.

- **Backend (`backend/`, `127.0.0.1:3001`)**: Node.js `26.x` + TypeScript + Express + Zod + SQLite nativo (`node:sqlite`, `WAL`, `PRAGMA foreign_keys = ON`) + Vitest/Supertest.
- **Frontend (`frontend/`, `localhost:5173`)**: React 19 + TypeScript + Vite 6 + Tailwind CSS v3 + React Router v7 + Lucide React + compilador `typescript` client-side (`ts.transpileModule`) + Vitest/Testing Library/`happy-dom` (proxy `/api` -> `http://127.0.0.1:3001`).
- **Currículo (`content/*.json`)**: `content/javascript.json`, `content/typescript.json`, `content/nodejs.json`, `content/php.json` seguindo o schema `TrackData`.
- **Banco local**: `backend/data/hubschool.db` (migrations automáticas no boot; zero Docker, zero banco externo, zero compilador C++).

## 2. Documentos-Fonte (Ler Antes de Alterar)
- `README.md` — visão geral, início rápido e status atual.
- `docs/requisitos.md` — requisitos funcionais (`RF-01..RF-24`) e não funcionais (`RNF`).
- `docs/analise-critica-e-seguranca.md` — auditoria de riscos arquiteturais, isolamento XSS/iframe, zero RCE e decisões pedagógicas.
- `docs/arquitetura.md` — arquitetura, schema `TrackData`, modelo de dados SQLite, segurança e estrutura de pastas.
- `docs/api-contract.md` — contrato REST `/api/v1/*` entre `backend/` e `frontend/`.
- `docs/setup.md` — setup completo no Windows/Linux/macOS, variáveis `.env`, scripts e testes.
- `docs/guia-uso.md` — guia operacional das telas do portal (Dashboard, Raio-X, Estúdio Split-Pane, Playground, Busca).
- `docs/proximos-passos.md` — checklist rápido para rodar, validar e evoluir em outro PC.
- `docs/guia-antigravity-swarm.md` — como retomar este projeto e o `/swarm` em outro PC.
- `docs/changelog.md` — histórico cronológico de decisões e entregas.

## 3. Regras Técnicas e Segurança Obrigatórias
1. **Windows PowerShell**: usar sempre `npm.cmd` e `npx.cmd` (`ExecutionPolicy` pode bloquear `npm.ps1`), e encadear comandos com `;` em vez de `&&`. Em macOS/Linux usar `npm`/`npx`.
2. **Zero `node-gyp`**: não adicionar dependências nativas C/C++ em `backend/` ou `frontend/`. Manter SQLite nativo (`node:sqlite` com `DatabaseSync`, `WAL` e `PRAGMA foreign_keys = ON`).
3. **Zero RCE no Backend**: é **proibido** executar código de usuário no backend (`child_process`, `vm`, `eval`, `Function` são proibidos para execução de snippets ou lições). Trilhas `Node.js` e `PHP` operam via Laboratório Guiado para PC com validação estática e scripts locais PowerShell/Bash gerados no navegador.
4. **Isolamento do Playground Web & Anti-XSS**:
   - Preview web deve usar `<iframe sandbox="allow-scripts">` **SEM** `allow-same-origin`, com `srcDoc` e comunicação controlada via `postMessage` (limite de logs e reset recriando `key` do iframe).
   - Renderizador Markdown no frontend deve **sempre escapar HTML bruto** antes de formatar, impedindo XSS.
   - Transpilação TypeScript ocorre 100% client-side com `ts.transpileModule` (`reportDiagnostics: true`).
5. **Segurança e Versionamento**: nunca versionar `.env`, `node_modules/`, `dist/`, `backend/data/*.db*`, `*.log` ou `coverage/`. Validar `git diff --cached --name-only` antes de qualquer commit.
6. **Validação antes de aprovar mudanças**:
   - `backend/`: `npm.cmd run validate:content`, `npm.cmd run build` e `npm.cmd test`
   - `frontend/`: `npm.cmd run build` e `npm.cmd test`

## 4. Esquema Padrão da Equipe (`/swarm`)
Quando uma sessão `/swarm` operar neste projeto, usar esta divisão de papéis com **posse exclusiva de arquivos** (nunca colocar dois workers editando o mesmo arquivo):

| Membro | Papel | Posse Exclusiva |
| :--- | :--- | :--- |
| `requisitos` | Analista de Requisitos e Segurança Pedagógica (`RF-01..RF-24`, RNFs, análise crítica) | `docs/requisitos.md`, `docs/analise-critica-e-seguranca.md` |
| `arquiteto` | Arquiteto de Software (`.git` init, regras do workspace, stack, schema `TrackData`, SQLite, contrato REST) | `AGENTS.md`, `docs/arquitetura.md`, `docs/api-contract.md` (e `git init -b main`) |
| `curriculo-web` | Autor de Currículo Web (`JavaScript` e `TypeScript`) | `content/javascript.json`, `content/typescript.json` |
| `curriculo-backend` | Autor de Currículo Backend/PC (`Node.js` e `PHP`) | `content/nodejs.json`, `content/php.json` |
| `dev-backend` | Desenvolvedor Backend (`.gitignore`, loader/validador Zod, SQLite `node:sqlite`, API REST `/api/v1/*`, testes) | `.gitignore`, `backend/**` |
| `dev-frontend` | Desenvolvedor Frontend (portal React, Playground Web JS/TS sandboxed, Lab PC Node/PHP, testes) | `frontend/**` |
| `revisor` | Revisor / QA e Auditor de Segurança (audita specs, conteúdo, segurança, roda builds/testes/E2E) | **Somente leitura** |
| `documentador` | Documentador Técnico e Git Local (README, guias, changelog, `git add` seletivo e `git commit` em `main`) | `README.md`, `docs/setup.md`, `docs/guia-uso.md`, `docs/proximos-passos.md`, `docs/guia-antigravity-swarm.md`, `docs/changelog.md` |
| `monitor` | Monitor de stall (carrega skill `swarm_monitor`) | Nenhum arquivo |

Regras de operação do swarm:
- Somente `@coordinator` fala com o usuário.
- Mudanças de contrato passam por `@requisitos` / `@arquiteto` antes de alterar `content/`, `backend/` ou `frontend/`.
- Somente `@documentador` executa `git add` e `git commit` locais em `main`; `git push` somente quando o usuário solicitar explicitamente.
