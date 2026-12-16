# Guia de Setup e Execução — Hubschool (v2.1)

Guia completo de instalação, configuração de variáveis de ambiente, execução local, validação de currículo (`content/*.json` — 6 trilhas em 2 categorias), migração SQLite automática (`001`..`003`), testes automatizados e preparação opcional de runtimes locais (`Node.js` e `PHP`) para o **Laboratório Guiado para PC**.

---

## 1. Pré-requisitos do Ambiente

O **Hubschool** foi projetado para rodar **100% localmente** em Windows (PowerShell 5.1+), Linux e macOS sem Docker, sem banco de dados externo e sem compiladores C/C++ (`node-gyp`).

### Obrigatórios para rodar o portal
- **Node.js `26.x`** — obrigatório para uso nativo de `node:sqlite` (`DatabaseSync` em modo WAL) no backend.
- **npm `11.x`** (`npm.cmd` / `npx.cmd` no Windows PowerShell).
- **Git** (para controle de versão e sincronização com repositório remoto).

### Opcionais para o Laboratório Guiado no PC (trilhas `Node.js` e `PHP`)
- **HTML5 & CSS3 (`web-html-css`)**, **JavaScript (`web-js`)**, **TypeScript (`web-ts`)** e **Arquitetura de Software (`arch-case`)** executam integralmente no navegador (em `<iframe sandbox="allow-scripts">` com compilador `typescript` client-side ou no `ArchitectureCaseStudio` com quizzes + validação estática de ADRs).
- **Node.js**: já estará disponível no mesmo runtime `26.x` usado pelo backend (`node -v`).
- **PHP `8.3–8.5`**: necessário apenas se você quiser rodar localmente no terminal os arquivos `.php` gerados pelo **Laboratório Guiado PC** (`php -v`). O portal web funciona normalmente mesmo sem PHP instalado no host.

### Atenção no Windows PowerShell
Se a `ExecutionPolicy` do PowerShell bloquear `npm.ps1` (`PSSecurityException`), utilize sempre **`npm.cmd`** e **`npx.cmd`**, e encadeie comandos com `;` (em vez de `&&`). Em Linux/macOS utilize `npm` e `npx` normalmente.

---

## 2. Variáveis de Ambiente

> **Regra de segurança:** Nunca versione arquivos `.env`, bancos locais (`backend/data/*.db*`), `node_modules/` ou `dist/` (já protegidos pelo `.gitignore`).

### 2.1 `backend/.env`

Crie `backend/.env` a partir de `backend/.env.example` (opcional para uso padrão, pois os defaults já apontam para `127.0.0.1:3001`, `./data/hubschool.db` e `../content`):

| Variável | Obrigatória | Padrão | Descrição |
|---|:---:|---|---|
| `HOST` | Não | `127.0.0.1` | Endereço de bind do servidor Express |
| `PORT` | Não | `3001` | Porta HTTP da API REST (`/api/v1/*`) |
| `DB_PATH` | Não | `./data/hubschool.db` | Caminho do arquivo SQLite local (nos testes usa `:memory:`) |
| `CONTENT_DIR` | Não | `../content` | Diretório dos currículos JSON (`html-css.json`, `javascript.json`, `typescript.json`, `nodejs.json`, `php.json`, `arquitetura-software.json`) |

### 2.2 Frontend (`frontend/`)

Em desenvolvimento, o Vite (`localhost:5173`) faz proxy automático de `/api` para `http://127.0.0.1:3001`, dispensando configuração extra de CORS ou `.env` no frontend.

---

## 3. Instalação e Execução Local

> `backend/` e `frontend/` possuem `package.json`, `tsconfig.json` e `node_modules/` independentes.

### 3.1 Backend (`http://127.0.0.1:3001`)

No Windows PowerShell:

```powershell
cd backend
Copy-Item .env.example .env
npm.cmd install
npm.cmd run validate:content
npm.cmd run dev
```

Em Linux / macOS:

```bash
cd backend
cp .env.example .env
npm install
npm run validate:content
npm run dev
```

Verificação rápida de saúde da API:

```powershell
Invoke-RestMethod http://127.0.0.1:3001/api/v1/health
```

Retorno esperado: `status: "ok"`, `tracksCount: 6`, `lessonsCount: 58`, `exercisesCount: 666` e `projectsCount: 24`.

Na primeira inicialização (ou ao atualizar de v1/v2.0 para v2.1), o backend cria automaticamente `backend/data/hubschool.db` e executa as migrations SQLite `001`..`003` (`PRAGMA journal_mode = WAL;` e `PRAGMA foreign_keys = ON;`), migrando com segurança os registros existentes para suportar `arquitetura-software` e `arch-case`.

### 3.2 Frontend (`http://localhost:5173`)

Em um segundo terminal (Windows PowerShell):

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Em Linux / macOS:

```bash
cd frontend
npm install
npm run dev
```

Após subir ambos os serviços, acesse `http://localhost:5173` no navegador. Para instruções passo a passo de uso das telas (incluindo as categorias **Desenvolvimento** e **Arquitetura**, `ArchitectureCaseStudio`, Exercícios, Projetos e os 7 Temas), consulte [docs/guia-uso.md](guia-uso.md).

---

## 4. Scripts Disponíveis, Validação e Testes

### 4.1 Backend (`backend/`)

| Comando (PowerShell) | Descrição |
|---|---|
| `npm.cmd run validate:content` | Valida os 6 arquivos `content/*.json` contra schema `TrackData` v2.1 (Zod), unicidade global de IDs e aprovação de checks contra soluções |
| `npm.cmd run dev` | Inicia a API Express em `127.0.0.1:3001` (`tsx watch src/index.ts`) |
| `npm.cmd run typecheck` | Verificação de tipos TypeScript (`tsc --noEmit`) |
| `npm.cmd run build` | Compila TypeScript para `backend/dist/` (`tsc -p tsconfig.json`) |
| `npm.cmd test` | Executa suíte Vitest + Supertest (`vitest run`, `DB_PATH=:memory:`) |
| `npm.cmd start` | Executa o build compilado (`node dist/index.js`) |

### 4.2 Frontend (`frontend/`)

| Comando (PowerShell) | Descrição |
|---|---|
| `npm.cmd run dev` | Inicia o servidor Vite na porta `5173` com proxy `/api` -> `http://127.0.0.1:3001` |
| `npm.cmd run typecheck` | Verificação de tipos TypeScript (`tsc --noEmit`) |
| `npm.cmd run build` | Verifica tipos (`tsc --noEmit`) e gera bundle em `frontend/dist/` (`vite build`) |
| `npm.cmd test` | Executa suíte Vitest + Testing Library + `happy-dom` (`vitest run`) |
| `npm.cmd run preview` | Serve localmente o build de produção na porta `5173` |

---

## 5. Modos de Prática e Segurança Local

> **Resultados validados (QA v2.1):** `validate:content` OK (6 trilhas, 24 módulos, 58 aulas, 666 exercícios, 24 projetos); backend `build` OK e **19/19 testes** (4 arquivos); frontend `build` OK e **23/23 testes** (11 arquivos).

1. **Playground Web Ao Vivo (`HTML5 & CSS3`, `JavaScript` e `TypeScript`):**
   - Executa em `<iframe sandbox="allow-scripts">` **sem** `allow-same-origin` e sem acesso à origem do portal (`localhost:5173`).
   - O modo `web-ts` transpila TypeScript diretamente no navegador via `ts.transpileModule` (`target: ES2022`, `strict: true`, `reportDiagnostics: true`), exibindo diagnósticos e o código emitido na aba `JS Transpilado`.
   - O botão **Resetar Sandbox** recria a instância do `<iframe>` encerrando imediatamente timers ou laços travados.
2. **Laboratório Guiado para PC (`Node.js` e `PHP`):**
   - Por segurança (**Zero RCE**), o backend nunca executa código do usuário (`child_process`, `vm`, `eval` e `Function` proibidos em `backend/src/`).
   - O portal avalia critérios estáticos no cliente, permite baixar o arquivo (`.mjs` / `.php`) e gera comandos 1-clique em **PowerShell** e **Bash** com o código atual do editor para execução manual no seu terminal local.
3. **Estúdio de Arquitetura (`Arquitetura de Software` — `arch-case`):**
   - Focado em **Questões de Múltipla Escolha** (alternativas A–D, filtros, dica e explicação detalhada de trade-offs) e **Estudo de Caso & ADR Prático** com validação estática de decisões arquiteturais e download do ADR em Markdown.
