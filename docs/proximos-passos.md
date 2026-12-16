# Próximos Passos — Checklist Rápido (Outro Computador)

Checklist direto para instalar, validar, rodar e testar o **Hubschool v2.0** em outro computador 100% localmente.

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

- [ ] `validate:content` deve reportar **5 trilhas, 48 aulas, 550 exercícios e 20 projetos**.
- [ ] Validar saúde da API em `http://127.0.0.1:3001/api/v1/health` (esperado: `status: "ok"`, `tracksCount: 5`, `projectsCount: 20`). O banco SQLite é criado/migrado automaticamente em `backend/data/hubschool.db` (migração v1 -> v2 preserva dados anteriores).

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

- [ ] **Dashboard (`/`):** métricas (5 trilhas, 48 aulas, 550 exercícios, 20 projetos) e badges **Playground Web** vs **Laboratório Guiado PC**.
- [ ] **Temas:** usar o alternador Claro/Escuro e o seletor com os 7 temas (`light`, `dark`, `monokai`, `onedark`, `dracula`, `nord`, `solarized-dark`); recarregar a página e confirmar persistência.
- [ ] **Raio-X (`/trilhas/html-css` e demais):** navegar pelas abas (*Módulos & Aulas*, *Projetos Práticos*, *Como Funciona*, *Guia de Setup*, *Armadilhas*, *Cheatsheet & Glossário*).
- [ ] **Estúdio Web (HTML/CSS, JS e TS):** abrir uma aula de cada, testar **Executar**, **Resetar Sandbox**, **Verificar Desafio**, **Ver Solução** e, em TS, `JS Transpilado` + diagnósticos.
- [ ] **Exercícios:** abrir a aba **Exercícios**, responder um `quiz` e praticar um exercício `code` (Playground/Lab).
- [ ] **Estúdio Lab PC (`Node.js` / `PHP`):** **Verificar Código do Desafio**, **Baixar Arquivo** e copiar o comando 1-clique para testar no terminal.
- [ ] **Projetos (`/projetos`):** filtrar por trilha/dificuldade/tecnologia, abrir um projeto e marcar passos.
- [ ] **Notas, Favoritos, Caderno (`/playground`) e Busca (`/busca`):** salvar anotação, favoritar, salvar snippet e buscar `event loop` ou `container queries`.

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
  npm.cmd test        # macOS/Linux: npm test (esperado: 9 arquivos, 19/19 passando)
  npm.cmd run build   # macOS/Linux: npm run build (esperado: 0 erros)
  ```
