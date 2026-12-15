# Guia Antigravity + Swarm em Outro Computador — Hubschool

Como retomar o projeto **Hubschool** no Antigravity em outra máquina mantendo todo o contexto arquitetural, as regras de segurança e a mesma equipe `/swarm`.

---

## 1. O que vai pelo Git vs. o que fica local

- **Vai automaticamente pelo Git**:
  - Todo o currículo (`content/*.json`: `javascript.json`, `typescript.json`, `nodejs.json`, `php.json`).
  - Todo o código (`backend/`, `frontend/`) e toda a documentação (`docs/`, `README.md`).
  - **`AGENTS.md`** na raiz do repositório — o Antigravity descobre e carrega esse arquivo **automaticamente** ao abrir a pasta `Hubschool` em qualquer computador, absorvendo stack, invariantes de segurança (Zero RCE, iframe sandbox sem `allow-same-origin`, zero `node-gyp`) e o esquema completo da equipe `/swarm`.
- **Fica local na máquina anterior (não sobe para o Git)**:
  - Histórico de conversas e board do swarm (`~/.gemini/antigravity/brain/`).
  - Variáveis locais (`backend/.env`), dependências (`node_modules/`), builds (`dist/`) e banco SQLite local (`backend/data/hubschool.db`).
  - Regras/skills globais da máquina (`~/.gemini/config/`, ex.: Caveman). Se quiser manter o mesmo estilo global no outro PC, copie `~/.gemini/config/`.

---

## 2. Passo a passo no outro computador

### 2.1 Clonar ou copiar o repositório
Se estiver usando repositório remoto configurado:

```powershell
git clone <URL-DO-SEU-REPOSITORIO-HUBSCHOOL>
cd Hubschool
```

*(Ou copie a pasta `Hubschool` mantendo o diretório `.git` e execute `npm.cmd install` em `backend/` e `frontend/`.)*

### 2.2 Configurar ambiente local (se for rodar/testar)
Siga o checklist rápido em [docs/proximos-passos.md](proximos-passos.md) e o guia detalhado em [docs/setup.md](setup.md) (`Node.js 26.x`, `npm.cmd install`, `npm.cmd run validate:content`, `npm.cmd run dev` em `backend/` e `frontend/`).

### 2.3 Abrir no Antigravity
Abra a pasta `Hubschool` como workspace no Antigravity (IDE ou CLI `agy`). O arquivo `AGENTS.md` será carregado automaticamente logo no início da conversa.

---

## 3. Como iniciar a sessão no Antigravity

### Opção A — Retomar com a equipe `/swarm` completa (recomendado)
Como `AGENTS.md` já contém toda a estrutura e posse exclusiva dos papéis + monitor, basta enviar:

```text
/swarm Vamos continuar o projeto Hubschool seguindo a arquitetura e o esquema de equipe definidos em AGENTS.md.

Objetivo desta sessão: [DESCREVA AQUI — ex.: adicionar nova aula na trilha TypeScript / evoluir filtro de busca / executar auditoria ponta a ponta].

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

Recrie a equipe com posses exclusivas:
- requisitos -> docs/requisitos.md, docs/analise-critica-e-seguranca.md
- arquiteto -> AGENTS.md, docs/arquitetura.md, docs/api-contract.md
- curriculo-web -> content/javascript.json, content/typescript.json
- curriculo-backend -> content/nodejs.json, content/php.json
- dev-backend -> .gitignore, backend/** (Node 26, Express, Zod, node:sqlite, zero node-gyp, zero RCE, npm.cmd no Windows)
- dev-frontend -> frontend/** (React 19, Vite 6, Tailwind v3, TS compiler client-side, iframe sandbox="allow-scripts", npm.cmd no Windows)
- revisor -> somente leitura (auditoria de segurança, currículo, diffs/docs, build, testes e E2E)
- documentador -> README.md, docs/setup.md, docs/guia-uso.md, docs/proximos-passos.md, docs/guia-antigravity-swarm.md, docs/changelog.md (e commits locais em main)
- monitor -> monitor de stall (skill swarm_monitor, sem arquivos)

Objetivo desta sessão: [DESCREVA AQUI].
```

---

## 4. Papéis do `/swarm` no Hubschool (Resumo)

| Membro | Especialidade | Trilhas / Área |
| :--- | :--- | :--- |
| `requisitos` | Requisitos `RF-01..RF-24` e análise crítica de segurança | Especificação funcional e riscos |
| `arquiteto` | Stack, schema `TrackData`, SQLite e contrato REST `/api/v1/*` | Arquitetura e contratos |
| `curriculo-web` | Conteúdo didático, Raio-X, pitfalls e desafios `web-js`/`web-ts` | Trilhas **JavaScript** e **TypeScript** |
| `curriculo-backend` | Conteúdo didático, Raio-X, `localLab` e desafios `local-node`/`local-php` | Trilhas **Node.js** e **PHP** |
| `dev-backend` | Validador Zod `validate:content`, API REST e `node:sqlite` | `backend/` e `.gitignore` |
| `dev-frontend` | Portal React, Playground Web sandboxed, Lab PC e testes | `frontend/` |
| `revisor` | Auditoria independente de segurança (Zero RCE / XSS / sandbox), builds e testes | Somente leitura |
| `documentador` | Guias, README, changelog e commits locais em `main` | `README.md` e `docs/` operacionais |

---

## 5. Dica de continuação limpa
Sempre que terminar uma sessão em um computador e quiser continuar em outro:
1. Confirme que validação de conteúdo, testes e builds passam (`npm.cmd run validate:content`, `npm.cmd test` e `npm.cmd run build` em `backend/` e `frontend/`).
2. Peça ao Antigravity para atualizar `docs/changelog.md` e criar commit local limpo em `main` (e fazer `git push` apenas se houver remoto configurado e você solicitar explicitamente).
3. No outro computador, atualize o repositório (`git pull origin main` ou cópia atualizada) antes de abrir a conversa.
