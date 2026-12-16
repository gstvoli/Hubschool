# Guia Antigravity + Swarm em Outro Computador — Hubschool (v2.1)

Como retomar o projeto **Hubschool** no Antigravity em outra máquina mantendo todo o contexto arquitetural, as regras de segurança e a equipe `/swarm` completa (13 membros).

---

## 1. O que vai pelo Git vs. o que fica local

- **Vai automaticamente pelo Git (`https://github.com/gstvoli/Hubschool`)**:
  - Todo o currículo das **6 trilhas** em 2 categorias:
    - **Desenvolvimento**: `content/html-css.json`, `content/javascript.json`, `content/typescript.json`, `content/nodejs.json`, `content/php.json`
    - **Arquitetura**: `content/arquitetura-software.json`
  - Todo o código (`backend/`, `frontend/`) e toda a documentação (`docs/`, `README.md`).
  - **`AGENTS.md`** na raiz do repositório — o Antigravity descobre e carrega esse arquivo **automaticamente** ao abrir a pasta `Hubschool` em qualquer computador, absorvendo stack, invariantes de segurança (Zero RCE, iframe sandbox sem `allow-same-origin`, zero `node-gyp`) e o esquema completo da equipe `/swarm` (13 membros).
- **Fica local na máquina anterior (não sobe para o Git)**:
  - Histórico de conversas e board do swarm (`~/.gemini/antigravity/brain/`).
  - Variáveis locais (`backend/.env`), dependências (`node_modules/`), builds (`dist/`) e banco SQLite local (`backend/data/hubschool.db`).
  - Regras/skills globais da máquina (`~/.gemini/config/`, ex.: Caveman). Se quiser manter o mesmo estilo global no outro PC, copie `~/.gemini/config/`.

---

## 2. Passo a passo no outro computador

### 2.1 Clonar ou atualizar o repositório
```powershell
git clone https://github.com/gstvoli/Hubschool.git
cd Hubschool
```

*(Se já estiver clonado: `git pull origin main`.)*

### 2.2 Configurar ambiente local (se for rodar/testar)
Siga o checklist rápido em [docs/proximos-passos.md](proximos-passos.md) e o guia detalhado em [docs/setup.md](setup.md) (`Node.js 26.x`, `npm.cmd install`, `npm.cmd run validate:content`, `npm.cmd run dev` em `backend/` e `frontend/`).

### 2.3 Abrir no Antigravity
Abra a pasta `Hubschool` como workspace no Antigravity (IDE ou CLI `agy`). O arquivo `AGENTS.md` será carregado automaticamente logo no início da conversa.

---

## 3. Como iniciar a sessão no Antigravity

### Opção A — Retomar com a equipe `/swarm` completa (recomendado)
Como `AGENTS.md` já contém toda a estrutura e posse exclusiva dos 13 papéis, basta enviar:

```text
/swarm Vamos continuar o projeto Hubschool seguindo a arquitetura v2.1 e o esquema de equipe de 13 membros definidos em AGENTS.md.

Objetivo desta sessão: [DESCREVA AQUI — ex.: adicionar nova aula na trilha Arquitetura de Software / criar novo projeto prático / evoluir temas / executar auditoria ponta a ponta].

Peça aos membros relevantes para lerem os docs correspondentes antes de alterar arquivos e respeitar as posses exclusivas de AGENTS.md.
```

### Opção B — Trabalho rápido sem swarm (conversa simples)
Se for apenas uma dúvida, revisão pontual ou ajuste pequeno:

```text
Leia README.md e docs/changelog.md e me ajude a [DESCREVA AQUI A TAREFA].
```

### Opção C — Prompt completo de contingência (caso use outro agente que não leia `AGENTS.md`)
```text
/swarm Vamos continuar o projeto Hubschool neste workspace.
Antes de agir, leia README.md, docs/requisitos.md, docs/analise-critica-e-seguranca.md, docs/arquitetura.md, docs/api-contract.md e docs/changelog.md.

Recrie a equipe de 13 membros com posses exclusivas:
- requisitos -> docs/requisitos.md, docs/analise-critica-e-seguranca.md
- arquiteto -> AGENTS.md, docs/arquitetura.md, docs/api-contract.md
- curriculo-html-css -> content/html-css.json
- curriculo-web -> content/javascript.json
- curriculo-ts -> content/typescript.json
- curriculo-backend -> content/nodejs.json
- curriculo-php -> content/php.json
- curriculo-arquitetura -> content/arquitetura-software.json
- dev-backend -> .gitignore, backend/** (Node 26, Express, Zod, node:sqlite, migrations 001..003, zero node-gyp, zero RCE, npm.cmd no Windows)
- dev-frontend -> frontend/** (React 19, Vite 6, Tailwind v3, 7 temas, navbar Desenvolvimento/Arquitetura, ArchitectureCaseStudio, Playground Web, Lab PC, Exercícios, Projetos, npm.cmd no Windows)
- revisor -> somente leitura (auditoria de segurança, currículo, diffs/docs, build, testes e E2E)
- documentador -> README.md, docs/setup.md, docs/guia-uso.md, docs/proximos-passos.md, docs/guia-antigravity-swarm.md, docs/changelog.md (e commits/push quando autorizado)
- monitor -> monitor de stall (skill swarm_monitor, sem arquivos)

Objetivo desta sessão: [DESCREVA AQUI].
```

---

## 4. Papéis do `/swarm` no Hubschool (13 Membros)

| Membro | Especialidade | Trilhas / Área |
| :--- | :--- | :--- |
| `requisitos` | Requisitos e análise crítica de segurança | Especificação funcional e riscos |
| `arquiteto` | Stack, schema `TrackData`, SQLite `001..003` e contrato REST `/api/v1/*` | Arquitetura e contratos |
| `curriculo-html-css` | Conteúdo didático, Raio-X, exercícios e 4 projetos `web-html-css` | Trilha **HTML5 & CSS3** |
| `curriculo-web` | Conteúdo didático, Raio-X, exercícios e 4 projetos `web-js` | Trilha **JavaScript** |
| `curriculo-ts` | Conteúdo didático, Raio-X, exercícios e 4 projetos `web-ts` | Trilha **TypeScript** |
| `curriculo-backend` | Conteúdo didático, Raio-X, exercícios e 4 projetos `local-node` | Trilha **Node.js** |
| `curriculo-php` | Conteúdo didático, Raio-X, exercícios e 4 projetos `local-php` | Trilha **PHP** |
| `curriculo-arquitetura` | Conteúdo didático, quizzes, ADRs e 4 projetos `arch-case` | Trilha **Arquitetura de Software** |
| `dev-backend` | Validador Zod `validate:content`, API REST e `node:sqlite` | `backend/` e `.gitignore` |
| `dev-frontend` | Portal React, 7 temas, navbar por categoria, `ArchitectureCaseStudio`, Playground Web, Lab PC, Exercícios e Projetos | `frontend/` |
| `revisor` | Auditoria independente de segurança (Zero RCE / XSS / sandbox), builds e testes | Somente leitura |
| `documentador` | Guias, README, changelog e commits/push em `main` | `README.md` e `docs/` operacionais |
| `monitor` | Prevenção de stall (`swarm_monitor`) | Nenhum arquivo |

---

## 5. Dica de continuação limpa
Sempre que terminar uma sessão em um computador e quiser continuar em outro:
1. Confirme que validação de conteúdo, testes e builds passam (`npm.cmd run validate:content`, `npm.cmd test` e `npm.cmd run build` em `backend/` e `frontend/`).
2. Peça ao Antigravity para atualizar `docs/changelog.md`, criar commits limpos em `main` e subir para `origin main` (`git push origin main`).
3. No outro computador, rode `git pull origin main` antes de abrir a conversa.
