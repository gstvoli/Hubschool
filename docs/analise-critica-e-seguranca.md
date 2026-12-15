# Análise Crítica, Riscos e Decisões de Segurança — Hubschool

**Versão:** 1.0  
**Autor:** Analista de Requisitos (`@requisitos`)  
**Objetivo:** Documentar as 5 principais falhas e riscos identificados na concepção inicial do projeto e as melhorias arquiteturais, pedagógicas e de segurança aplicadas ao **Hubschool**.

---

## Resumo Executivo

A transformação de uma ideia genérica de "portal de estudos com playground de código para JS, TS, Node.js e PHP" em uma aplicação segura, funcional e 100% local exigiu atacar cinco riscos críticos antes da codificação:

1. **Quebra de isolamento e travamento por loops no Playground Web**
2. **Falsa compilação de TypeScript sem diagnósticos reais no navegador**
3. **Risco crítico de RCE (Remote Code Execution) no backend ao suportar Node.js e PHP**
4. **Falta de progressão pedagógica e perda de estado sem persistência estruturada**
5. **Desalinhamento da divisão de agentes `/swarm` herdada do projeto `Gusbot`**

---

## 1. Isolamento de Origem e Kill-Switch de Loops no Playground Web

### Falha / Risco no Pedido Inicial
- Em playgrounds web ingênuos, é comum usar `eval(code)` na página principal ou renderizar um `<iframe>` com `sandbox="allow-scripts allow-same-origin"` (ou sem atributo `sandbox`).
- **Impacto de segurança:** com `allow-same-origin`, o código do estudante (ou um snippet malicioso colado de terceiros) compartilha a mesma origem do portal (`localhost:5173`), podendo ler/alterar o DOM da aplicação principal, sequestrar estado ou disparar requisições indevidas contra a API local (`PUT /api/v1/progress`, `DELETE /api/v1/snippets`).
- **Impacto de estabilidade e XSS:** laços infinitos, `setInterval` agressivos ou injeção de HTML bruto em aulas Markdown podem congelar a interface ou executar scripts fora da área de prática.

### Melhoria Aplicada no Hubschool
- **Sandbox estrita:** o preview utiliza `<iframe sandbox="allow-scripts">` **sem** `allow-same-origin`, forçando origem opaca (`null`).
- **Canal único controlado:** toda comunicação (captura de `console.log/info/warn/error`, `window.onerror`, `unhandledrejection` e checagem de `dom-selector`) ocorre exclusivamente via `window.postMessage` entre o script ponte no `srcDoc` e o portal React.
- **Proteção contra flood de console:** limite rígido de **200 mensagens** por execução no buffer do console da UI.
- **Kill-switch real (`Resetar Sandbox`):** o botão *Resetar Sandbox* altera a `key` React do componente `<iframe>`, destruindo a instância anterior no DOM e encerrando imediatamente timers e callbacks pendentes.
- **Markdown XSS-safe:** o renderizador de conteúdo das aulas escapa todo HTML bruto antes de transformar sintaxe Markdown em elementos React.

---

## 2. Transpilação e Diagnósticos Reais de TypeScript no Navegador

### Falha / Risco no Pedido Inicial
- Tratar TypeScript com limpeza superficial por expressões regulares (ex.: remover `: string`) ou apenas exibir o código como texto estático falha em recursos reais da linguagem (`interface`, `type`, `enum`, `generics`, `as const`, parâmetros de classe, narrowing) e não educa o aluno sobre erros de compilação.
- Por outro lado, enviar código TS ao backend para rodar `tsc` via shell acrescentaria latência, complexidade de arquivos temporários e superfície de ataque.

### Melhoria Aplicada no Hubschool
- **Compilador oficial no cliente:** o `frontend/` inclui o pacote `typescript` como dependência de runtime para executar `ts.transpileModule` diretamente no navegador (`reportDiagnostics: true`, `target: ts.ScriptTarget.ES2022`, `module: ts.ModuleKind.None`).
- **Transparência pedagógica:** o estudante visualiza erros e avisos no painel de **Diagnósticos TS** e inspeciona exatamente o JavaScript gerado na aba somente leitura **`JS Transpilado`** (reforçando o conceito de *Type Erasure*), antes de o código transpilado rodar dentro do `<iframe>` isolado.

---

## 3. Zero RCE no Backend para Node/PHP + Laboratório Ativo Guiado para PC

### Falha / Risco no Pedido Inicial
- Um pedido inicial de "executar Node.js e PHP no portal web" costuma induzir a criação de endpoints como `POST /api/run` usando `child_process.exec`/`spawn`, `vm` ou `eval` no servidor Express.
- **Impacto crítico:** isso cria uma vulnerabilidade intencional de **Remote Code Execution (RCE)** no host do usuário, permitindo leitura/exclusão de arquivos do PC, exfiltração de variáveis de ambiente, abertura de portas ou travamento do processo backend — além de exigir PHP instalado no servidor para a UI sequer funcionar.

### Melhoria Aplicada no Hubschool
- **Invariante Zero RCE:** o `backend/` é **estritamente proibido** de importar ou usar `child_process`, `vm`, `eval` ou `Function`. A auditoria de QA (`@revisor`) verifica essa invariante no código-fonte.
- **Laboratório Ativo Guiado para PC (`local-node` / `local-php`):** em vez de executar código no servidor, o portal entrega uma experiência prática completa e segura:
  1. Editor de código no navegador com **verificador estático** (`code-includes` / `code-regex`) que valida o cumprimento dos requisitos do desafio e grava o progresso no SQLite.
  2. Exibição da **saída esperada no terminal** (`expectedConsoleOutput`), pré-requisitos e troubleshooting.
  3. **Download direto** do arquivo (`.mjs` / `.php`) via `Blob`.
  4. **Scripts 1-clique gerados dinamicamente** para **PowerShell** e **Bash**, embutindo o **código atual do editor do aluno** para criar o arquivo e executá-lo imediatamente no runtime local (`node` ou `php`) do próprio usuário, sob seu total controle.

---

## 4. Grafo de Pré-requisitos Pedagógicos e Retenção via SQLite

### Falha / Risco no Pedido Inicial
- Apresentar JavaScript, TypeScript, Node.js e PHP como listas planas sem ordem recomendada desorienta iniciantes (que tentam aprender TypeScript ou Node.js antes de dominar funções, closures, assincronismo e base web).
- Além disso, guardar progresso, notas e snippets apenas em `localStorage` do navegador torna o estudo frágil (perda ao limpar cache ou trocar de porta/navegador) e impossibilita consultas estruturadas e busca consolidada.

### Melhoria Aplicada no Hubschool
- **Grafo de pré-requisitos pedagógicos:** o sistema define `recommendedOrder` (`1: JavaScript -> 2: TypeScript`, `1: JavaScript -> 3: Node.js`, `Base Web -> 4: PHP`) e exibe visualmente essa trilha no Dashboard, mantendo liberdade de navegação sem bloqueios artificiais.
- **Persistência durável em SQLite nativo (`node:sqlite`):** o arquivo `backend/data/hubschool.db` (modo WAL, `PRAGMA foreign_keys = ON`, zero `node-gyp`) persiste:
  - `lesson_progress` (status da aula, aprovação no desafio e timestamp de atualização)
  - `study_notes` (anotações pessoais por aula)
  - `bookmarks` (aulas favoritadas)
  - `saved_snippets` (Caderno de Snippets integrado ao `/playground`)
- Aliado à **busca global (`/busca`)**, o estudante retoma exatamente de onde parou e transforma o portal em base permanente de consulta.

---

## 5. Adaptação do Esquema de Agentes do `Gusbot` para o `Hubschool`

### Falha / Risco no Pedido Inicial
- O modelo `/swarm` do projeto de referência (`Gusbot/AGENTS.md`) inclui o papel `acessos` (`docs/acessos-e-permissoes.md`), criado para consolidar credenciais da Meta Cloud API, chaves HMAC e decisões LGPD de produção.
- No **Hubschool**, não existem APIs externas, segredos de terceiros ou disparos para clientes reais; em contrapartida, o maior volume de conhecimento técnico está na criação rigorosa de **4 trilhas ricas** (>= 4 módulos e >= 8 aulas por trilha, Raio-X, pitfalls, cheatsheets, glossário, `checks` testáveis e `localLab`). Concentrar conteúdo + API + UI nos mesmos agentes causaria gargalo e risco de edição concorrente.

### Melhoria Aplicada no Hubschool
- **Substituição de `acessos` por especialistas de currículo com posse exclusiva:**
  - `curriculo-web`: posse exclusiva de `content/javascript.json` e `content/typescript.json`.
  - `curriculo-backend`: posse exclusiva de `content/nodejs.json` e `content/php.json`.
- **Demais papéis preservados com fronteiras claras:**
  - `requisitos`: `docs/requisitos.md`, `docs/analise-critica-e-seguranca.md`
  - `arquiteto`: inicialização `.git`, `AGENTS.md`, `docs/arquitetura.md`, `docs/api-contract.md`
  - `dev-backend`: `.gitignore`, `backend/**`
  - `dev-frontend`: `frontend/**`
  - `revisor`: auditoria integral somente leitura (segurança, currículos, builds, testes e E2E)
  - `documentador`: `README.md`, guias (`docs/setup.md`, `docs/guia-uso.md`, `docs/proximos-passos.md`, `docs/guia-antigravity-swarm.md`, `docs/changelog.md`) e commits locais em `main`
  - `monitor`: prevenção de stall sem posse de arquivos

Essa divisão elimina conflitos de escrita paralela, garante validação cruzada (`curriculo-*` -> `dev-backend` `validate:content` -> `revisor`) e mantém a rastreabilidade completa do modelo `Gusbot`.
