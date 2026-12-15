# Próximos Passos — Checklist Rápido (Outro Computador)

Checklist direto para instalar, validar, rodar e testar o **Hubschool** em outro computador 100% localmente.

---

## 1. Pré-requisitos

- [ ] **Node.js `26.x`** instalado (**obrigatório** — o backend usa `node:sqlite` nativo do Node 26).
  ```bash
  node -v   # esperado: v26.x.x
  ```
- [ ] **Git** instalado (`git --version`) — caso utilize repositório remoto.
- [ ] *(Opcional)* **PHP `8.3–8.5`** instalado (`php -v`) caso queira executar localmente no terminal os desafios da trilha PHP.
- **Não precisa instalar:** Docker, PostgreSQL, `sqlite3` CLI nem compiladores C/C++ (`node-gyp`).
- **Atenção ao terminal:**
  - **Windows PowerShell:** use **`npm.cmd`** e **`npx.cmd`**, e separe comandos com `;` (evita bloqueio de `ExecutionPolicy` em `npm.ps1`).
  - **macOS / Linux (ou Git Bash / CMD):** use **`npm`** normalmente.

---

## 2. Obter o Repositório

```powershell
git clone <URL-DO-SEU-REPOSITORIO-HUBSCHOOL>
cd Hubschool
```

*(Ou copie a pasta `Hubschool` preservando `.git`, `content/`, `docs/`, `backend/` e `frontend/`.)*

---

## 3. Configurar e Subir o Backend (`http://127.0.0.1:3001`)

- **Windows PowerShell:**
  ```powershell
  cd backend
  Copy-Item .env.example .env
  npm.cmd install
  npm.cmd run validate:content
  npm.cmd run dev
  ```
- **macOS / Linux:**
  ```bash
  cd backend
  cp .env.example .env
  npm install
  npm run validate:content
  npm run dev
  ```

- [ ] Validar saúde da API em `http://127.0.0.1:3001/api/v1/health` (esperado: `status: "ok"`, `tracksCount: 4`, `lessonsCount: 40`). O banco SQLite é criado automaticamente em `backend/data/hubschool.db`.

---

## 4. Configurar e Subir o Frontend (`http://localhost:5173`)

Abra um **segundo terminal** na raiz do repositório:

- **Windows PowerShell:**
  ```powershell
  cd frontend
  npm.cmd install
  npm.cmd run dev
  ```
- **macOS / Linux:**
  ```bash
  cd frontend
  npm install
  npm run dev
  ```

- [ ] Abrir **`http://localhost:5173`** no navegador (em dev o Vite redireciona `/api` automaticamente para `http://127.0.0.1:3001`).

---

## 5. Roteiro Rápido de Teste no Portal (`http://localhost:5173`)

- [ ] **Dashboard (`/`):** confirmar métricas (`4` trilhas, `40` aulas), grafo de pré-requisitos pedagógicos e cards diferenciando **Playground Web Ao Vivo** de **Laboratório Guiado PC**.
- [ ] **Raio-X (`/trilhas/javascript` e demais):** navegar pelas 5 abas (*Módulos & Aulas*, *Como Funciona & Ecossistema*, *Guia de Setup no PC*, *Armadilhas Comuns* e *Cheatsheet & Glossário* com filtro).
- [ ] **Estúdio Web JS/TS:** abrir uma aula de `JavaScript` e uma de `TypeScript`, testar **Executar**, inspecionar `JS Transpilado` + diagnósticos TS, testar **Resetar Sandbox** e **Verificar Desafio**.
- [ ] **Estúdio Lab PC (`Node.js` / `PHP`):** testar **Verificar Código do Desafio**, **Baixar Arquivo** e copiar o comando 1-clique em **Guia Prático para Rodar no PC** para testar no seu terminal.
- [ ] **Notas, Favoritos, Caderno (`/playground`) e Busca (`/busca`):** salvar uma anotação, favoritar aula, salvar um snippet no Caderno e buscar por `event loop` ou `strict_types`.

> Detalhes completos de operação em [docs/guia-uso.md](guia-uso.md).

---

## 6. Rodar Testes Automatizados e Build

- [ ] **Backend (validação + 17 testes + build):**
  ```powershell
  cd backend
  npm.cmd run validate:content
  npm.cmd test        # macOS/Linux: npm test (esperado: 4 arquivos, 17/17 passando)
  npm.cmd run build   # macOS/Linux: npm run build (esperado: 0 erros)
  ```
- [ ] **Frontend (14 testes + build):**
  ```powershell
  cd frontend
  npm.cmd test        # macOS/Linux: npm test (esperado: 6 arquivos, 14/14 passando)
  npm.cmd run build   # macOS/Linux: npm run build (esperado: 0 erros)
  ```
