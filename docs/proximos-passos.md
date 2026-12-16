# Próximos Passos — Checklist Rápido (Outro Computador)

Checklist direto para instalar, validar, rodar e testar o **Hubschool v2.1** em outro computador 100% localmente.

---

## 1. Pré-requisitos

- [ ] **Node.js `26.x`** instalado (**obrigatório** — o backend usa `node:sqlite` nativo do Node 26).
  ```bash
  node -v   # esperado: v26.x.x
  ```
- [ ] **Git** instalado (`git --version`).
- [ ] *(Opcional)* **PHP `8.3–8.5`** (`php -v`) para executar no terminal os desafios e projetos da trilha PHP.
- **Não precisa instalar:** Docker, PostgreSQL, `sqlite3` CLI nem compiladores C/C++ (`node-gyp`).
- **Atenção ao terminal:**
  - **Windows PowerShell:** use **`npm.cmd`** e **`npx.cmd`**, e separe comandos com `;` (evita bloqueio de `ExecutionPolicy` em `npm.ps1`).
  - **macOS / Linux (ou Git Bash / CMD):** use **`npm`** normalmente.

---

## 2. Clonar o Repositório

```powershell
git clone https://github.com/gstvoli/Hubschool.git
cd Hubschool
```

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

- [ ] `validate:content` deve reportar **6 trilhas, 58 aulas, 666 exercícios e 24 projetos**.
- [ ] Validar saúde da API em `http://127.0.0.1:3001/api/v1/health` (esperado: `status: "ok"`, `tracksCount: 6`, `lessonsCount: 58`, `exercisesCount: 666`, `projectsCount: 24`). O banco SQLite é criado/migrado automaticamente em `backend/data/hubschool.db` (migrations `001`..`003` preservam dados anteriores).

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

- [ ] Abrir **`http://localhost:5173`** no navegador (em dev o Vite redireciona `/api` para `http://127.0.0.1:3001`).

---

## 5. Roteiro Rápido de Teste no Portal

- [ ] **Navbar por Categoria & Dashboard (`/`):** confirmar separação **Desenvolvimento** (`HTML & CSS`, `JS`, `TS`, `Node.js`, `PHP`) e **Arquitetura** (`Arquitetura de Software`), além das métricas (`6` trilhas, `58` aulas, `666` exercícios, `24` projetos).
- [ ] **Temas & PageLoader:** alternar entre `JS` <-> `TS` observando `PageLoader` sem contração brusca; testar os 7 temas (`light`, `dark`, `monokai`, `onedark`, `dracula`, `nord`, `solarized-dark`).
- [ ] **Estúdio Web (HTML/CSS, JS e TS):** testar **Executar**, **Resetar Sandbox**, **Verificar Desafio**, **Ver Solução** e `JS Transpilado` + diagnósticos em TS.
- [ ] **Estúdio de Arquitetura (`Arquitetura de Software`):** abrir uma aula, responder questões na aba **Questões de Múltipla Escolha** e validar um ADR na aba **Estudo de Caso & ADR Prático**.
- [ ] **Estúdio Lab PC (`Node.js` / `PHP`):** **Verificar Código do Desafio**, **Baixar Arquivo** e copiar o comando 1-clique para testar no terminal.
- [ ] **Projetos (`/projetos`):** filtrar por trilha (incluindo `Arquitetura de Software`), dificuldade ou tecnologia e marcar passos.
- [ ] **Notas, Favoritos, Caderno (`/playground`) e Busca (`/busca`):** salvar anotação, favoritar, salvar snippet (incluindo `arch-case`) e buscar `event loop` ou `outbox`.

> Detalhes completos em [docs/guia-uso.md](guia-uso.md).

---

## 6. Rodar Testes Automatizados e Build

- [ ] **Backend:**
  ```powershell
  cd backend
  npm.cmd run validate:content
  npm.cmd test        # macOS/Linux: npm test (esperado: 4 arquivos, 19/19 passando)
  npm.cmd run build   # macOS/Linux: npm run build (esperado: 0 erros)
  ```
- [ ] **Frontend:**
  ```powershell
  cd frontend
  npm.cmd test        # macOS/Linux: npm test (esperado: 11 arquivos, 23/23 passando)
  npm.cmd run build   # macOS/Linux: npm run build (esperado: 0 erros)
  ```
