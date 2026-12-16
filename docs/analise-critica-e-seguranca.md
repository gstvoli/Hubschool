# Análise Crítica, Riscos e Decisões de Segurança — Hubschool

**Versão:** 2.0  
**Autor:** Analista de Requisitos (`@requisitos`)  
**Objetivo:** Documentar as 5 principais falhas e riscos identificados na concepção inicial do projeto e as melhorias arquiteturais, pedagógicas e de segurança aplicadas ao **Hubschool** (incluindo a evolução v2.0).

---

## Resumo Executivo

A transformação de uma ideia genérica de "portal de estudos com playground de código para HTML/CSS, JS, TS, Node.js e PHP" em uma aplicação segura, funcional e 100% local exigiu atacar cinco riscos críticos antes da codificação:

1. **Quebra de isolamento e travamento por loops no Playground Web**
2. **Falsa compilação de TypeScript sem diagnósticos reais no navegador**
3. **Risco crítico de RCE (Remote Code Execution) no backend ao suportar Node.js e PHP**
4. **Falta de progressão pedagógica e perda de estado sem persistência estruturada**
5. **Desalinhamento da divisão de agentes `/swarm` herdada do projeto `Gusbot`**

---

## 1. Isolamento de Origem e Kill-Switch de Loops no Playground Web

### Falha / Risco no Pedido Inicial
- Em playgrounds web ingênuos, é comum usar `eval(code)` na página principal ou renderizar um `<iframe>` com `sandbox="allow-scripts allow-same-origin"` (ou sem atributo `sandbox`).
- **Impacto de segurança:** com `allow-same-origin`, o código do estudante (ou um snippet HTML/CSS/JS malicioso colado de terceiros) compartilha a mesma origem do portal (`localhost:5173`), podendo ler/alterar o DOM da aplicação principal, acessar `localStorage` (incluindo preferências de tema) ou disparar requisições indevidas contra a API local (`PUT /api/v1/progress`, `DELETE /api/v1/snippets`).
- **Impacto de estabilidade e XSS:** laços infinitos, `setInterval` agressivos ou injeção de HTML bruto / URLs `javascript:` em aulas Markdown e referências podem congelar a interface ou executar scripts fora da área de prática.

### Melhoria Aplicada no Hubschool
- **Sandbox estrita:** o preview para `web-html-css`, `web-js` e `web-ts` utiliza `<iframe sandbox="allow-scripts">` **sem** `allow-same-origin`, forçando origem opaca (`null`).
- **Canal único controlado:** captura de `console.log/info/warn/error`, `window.onerror`, `unhandledrejection` e checagem de `dom-selector` ocorrem exclusivamente via `window.postMessage` entre o script ponte no `srcDoc` e o portal React.
- **Proteção contra flood de console:** limite rígido de **200 mensagens** por execução no buffer do console da UI.
- **Kill-switch real (`Resetar Sandbox`):** o botão *Resetar Sandbox* altera a `key` React do componente `<iframe>`, destruindo a instância anterior no DOM e encerrando imediatamente timers e callbacks pendentes.
- **Markdown e referências XSS-safe:** o renderizador de conteúdo escapa todo HTML bruto (sem `dangerouslySetInnerHTML`) e sanitiza links externos antes de renderizar elementos React.

---

## 2. Transpilação e Diagnósticos Reais de TypeScript no Navegador

### Falha / Risco no Pedido Inicial
- Tratar TypeScript com limpeza superficial por expressões regulares (ex.: remover `: string`) ou apenas exibir o código como texto estático falha em recursos reais da linguagem (`interface`, `type`, `enum`, `generics`, `satisfies`, `const` type parameters, `NoInfer`, narrowing) e não educa o aluno sobre erros de compilação.
- Por outro lado, enviar código TS ao backend para rodar `tsc` via shell acrescentaria latência, complexidade de arquivos temporários e superfície de ataque.

### Melhoria Aplicada no Hubschool
- **Compilador oficial no cliente:** o `frontend/` inclui o pacote `typescript` como dependência de runtime para executar `ts.transpileModule` diretamente no navegador (`reportDiagnostics: true`, `target: ts.ScriptTarget.ES2022`, `module: ts.ModuleKind.None`, `strict: true`).
- **Transparência pedagógica:** o estudante visualiza erros e avisos no painel de **Diagnósticos TS** e inspeciona exatamente o JavaScript gerado na aba somente leitura **`JS Transpilado`** (reforçando o conceito de *Type Erasure*), antes de o código transpilado rodar dentro do `<iframe>` isolado — tanto nas aulas quanto nos exercícios `code` e nos projetos práticos de TypeScript.

---

## 3. Zero RCE no Backend para Node/PHP + Laboratório Ativo Guiado para PC

### Falha / Risco no Pedido Inicial
- Um pedido inicial de "executar Node.js e PHP no portal web" costuma induzir a criação de endpoints como `POST /api/run` usando `child_process.exec`/`spawn`, `vm` ou `eval` no servidor Express.
- **Impacto crítico:** isso cria uma vulnerabilidade intencional de **Remote Code Execution (RCE)** no host do usuário, permitindo leitura/exclusão de arquivos do PC, exfiltração de variáveis de ambiente, abertura de portas ou travamento do processo backend — além de exigir PHP instalado no servidor para a UI sequer funcionar.

### Melhoria Aplicada no Hubschool
- **Invariante Zero RCE:** o `backend/` é **estritamente proibido** de importar ou usar `child_process`, `vm`, `eval` ou `Function`. A auditoria de QA (`@revisor`) verifica essa invariante em todo o código-fonte do backend.
- **Laboratório Ativo Guiado para PC (`local-node` / `local-php`):** em vez de executar código no servidor, o portal entrega uma experiência prática completa e segura (aplicada às aulas, aos exercícios `code` e aos projetos de Node.js e PHP):
  1. Editor de código no navegador com **verificador estático** (`code-includes` / `code-regex`) que valida os requisitos do desafio e grava o progresso no SQLite.
  2. Exibição da **saída esperada no terminal** (`expectedConsoleOutput`), pré-requisitos e troubleshooting.
  3. **Download direto** do arquivo (`.mjs` / `.php`) via `Blob`.
  4. **Scripts 1-clique gerados dinamicamente** para **PowerShell** e **Bash**, embutindo o **código atual do editor do aluno** para criar o arquivo e executá-lo imediatamente no runtime local (`node` ou `php`) do próprio usuário, sob seu total controle.

---

## 4. Grafo de Pré-requisitos Pedagógicos, Migração Segura e Retenção via SQLite

### Falha / Risco no Pedido Inicial
- Apresentar HTML/CSS, JavaScript, TypeScript, Node.js e PHP como listas planas sem ordem recomendada nem prática guiada desorienta iniciantes (que tentam aprender JavaScript/TypeScript/PHP sem base semântica de Web, ou Node.js sem closures/assincronismo).
- Além disso, guardar progresso, notas, respostas de exercícios e marcos de projetos apenas em `localStorage` torna o estudo frágil e impossibilita consultas estruturadas; e alterar constraints SQLite em versões futuras sem migração transacional destruiria dados já salvos pelo aluno.

### Melhoria Aplicada no Hubschool
- **Grafo de pré-requisitos pedagógicos:** o sistema define `recommendedOrder` (`1: HTML5 & CSS3 -> 2: JavaScript -> 3: TypeScript & 4: Node.js`, e `1: HTML5 & CSS3 -> 5: PHP`) e exibe visualmente essa trilha no Dashboard, mantendo liberdade de navegação sem bloqueios artificiais.
- **Retenção profunda (aulas + exercícios + projetos):** cada aula conta com `6` a `12` exercícios (`code` + `quiz`) e cada trilha conta com `4` projetos multilinguagem (`20` ao todo) com marcos acompanháveis.
- **Persistência durável e migração segura em `node:sqlite`:** o banco `backend/data/hubschool.db` (modo WAL, `PRAGMA foreign_keys = ON`, zero `node-gyp`) executa no boot migração transacional v1 -> v2 (preservando dados existentes ao expandir `CHECK` constraints para `'html-css'` e `'web-html-css'`) e mantém:
  - `lesson_progress`, `study_notes`, `bookmarks`, `saved_snippets`
  - `exercise_progress` (conclusão de exercícios e opção escolhida em quizzes)
  - `project_progress` (status, passos concluídos em JSON e aprovação final)
- **Acessibilidade visual em 7 temas:** variáveis CSS centralizadas garantem legibilidade e contraste consistente nos temas `light`, `dark`, `monokai`, `onedark`, `dracula`, `nord` e `solarized-dark`.

---

## 5. Adaptação do Esquema de Agentes do `Gusbot` para o `Hubschool`

### Falha / Risco no Pedido Inicial
- O modelo `/swarm` do projeto de referência (`Gusbot/AGENTS.md`) inclui o papel `acessos` (`docs/acessos-e-permissoes.md`), criado para consolidar credenciais da Meta Cloud API, chaves HMAC e decisões LGPD de produção.
- No **Hubschool**, não existem APIs externas nem segredos de terceiros; em contrapartida, a v2.0 eleva o volume e a profundidade de conteúdo para **5 trilhas ricas**, dezenas de aulas com referências verificadas, **centenas de exercícios (`code` + `quiz`)** e **20 projetos multilinguagem**. Concentrar currículos tão extensos em apenas 1 ou 2 autores geraria gargalo e risco de edição concorrente.

### Melhoria Aplicada no Hubschool
- **Substituição de `acessos` por 5 especialistas de currículo com posse exclusiva (1 arquivo JSON por agente):**
  - `curriculo-html-css`: posse exclusiva de `content/html-css.json`
  - `curriculo-web`: posse exclusiva de `content/javascript.json`
  - `curriculo-ts`: posse exclusiva de `content/typescript.json`
  - `curriculo-backend`: posse exclusiva de `content/nodejs.json`
  - `curriculo-php`: posse exclusiva de `content/php.json`
- **Demais papéis preservados com fronteiras claras (time de 12 membros):**
  - `requisitos`: `docs/requisitos.md`, `docs/analise-critica-e-seguranca.md`
  - `arquiteto`: `AGENTS.md`, `docs/arquitetura.md`, `docs/api-contract.md` (e `git init` inicial)
  - `dev-backend`: `.gitignore`, `backend/**`
  - `dev-frontend`: `frontend/**`
  - `revisor`: auditoria integral somente leitura (segurança, 5 currículos, 20 projetos, builds, testes e E2E)
  - `documentador`: `README.md`, guias (`docs/setup.md`, `docs/guia-uso.md`, `docs/proximos-passos.md`, `docs/guia-antigravity-swarm.md`, `docs/changelog.md`), commits locais em `main` e `git push` autorizado
  - `monitor`: prevenção de stall sem posse de arquivos

Essa divisão elimina colisões de escrita paralela, permite validação automática cruzada (`curriculo-*` -> `dev-backend` `validate:content` -> `revisor`) e preserva integralmente a governança do modelo `Gusbot`.
