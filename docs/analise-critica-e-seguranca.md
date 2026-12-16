# Análise Crítica, Riscos e Decisões de Segurança — Hubschool

**Versão:** 2.1  
**Autor:** Analista de Requisitos (`@requisitos`)  
**Objetivo:** Documentar as 5 principais falhas e riscos identificados na concepção inicial do projeto e as melhorias arquiteturais, pedagógicas e de segurança aplicadas ao **Hubschool** (cobrindo as evoluções v2.0 e v2.1).

---

## Resumo Executivo

A transformação de uma ideia genérica de "portal de estudos com playground de código" em uma plataforma educacional segura, abrangente (Desenvolvimento + Arquitetura de Software) e 100% local exigiu atacar cinco riscos críticos antes e durante a evolução do projeto:

1. **Quebra de isolamento e travamento por loops no Playground Web**
2. **Falsa compilação de TypeScript sem diagnósticos reais no navegador**
3. **Risco crítico de RCE (Remote Code Execution) no backend ao suportar Node.js, PHP e estudos técnicos**
4. **Falta de progressão pedagógica, migrações inseguras e regressões visuais/UX**
5. **Desalinhamento da divisão de agentes `/swarm` herdada do projeto `Gusbot`**

---

## 1. Isolamento de Origem e Kill-Switch de Loops no Playground Web

### Falha / Risco no Pedido Inicial
- Em playgrounds web ingênuos, é comum usar `eval(code)` na página principal ou renderizar um `<iframe>` com `sandbox="allow-scripts allow-same-origin"` (ou sem atributo `sandbox`).
- **Impacto de segurança:** com `allow-same-origin`, o código do estudante (ou um snippet HTML/CSS/JS malicioso) compartilha a mesma origem do portal (`localhost:5173`), podendo ler/alterar o DOM da aplicação principal, acessar `localStorage` (incluindo preferências de tema) ou disparar requisições indevidas contra a API local (`PUT /api/v1/progress`, `DELETE /api/v1/snippets`).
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

## 3. Zero RCE no Backend para Node/PHP e Estúdio de Arquitetura (`arch-case`)

### Falha / Risco no Pedido Inicial
- Um pedido inicial de "executar Node.js e PHP no portal web" costuma induzir a criação de endpoints como `POST /api/run` usando `child_process.exec`/`spawn`, `vm` ou `eval` no servidor Express.
- **Impacto crítico:** isso cria uma vulnerabilidade intencional de **Remote Code Execution (RCE)** no host do usuário, permitindo leitura/exclusão de arquivos do PC, exfiltração de variáveis de ambiente, abertura de portas ou travamento do processo backend — além de exigir PHP instalado no servidor para a UI sequer funcionar.

### Melhoria Aplicada no Hubschool
- **Invariante Zero RCE:** o `backend/` é **estritamente proibido** de importar ou usar `child_process`, `vm`, `eval` ou `Function`. A auditoria de QA (`@revisor`) verifica essa invariante em todo o código-fonte do backend.
- **Laboratório Ativo Guiado para PC (`local-node` / `local-php`):** entrega uma experiência prática completa e segura (aulas, exercícios `code` e projetos de Node.js e PHP):
  1. Editor de código no navegador com **verificador estático** (`code-includes` / `code-regex`) que valida os requisitos do desafio e grava o progresso no SQLite.
  2. Exibição da **saída esperada no terminal** (`expectedConsoleOutput`), pré-requisitos e troubleshooting.
  3. **Download direto** do arquivo (`.mjs` / `.php`) via `Blob`.
  4. **Scripts 1-clique gerados dinamicamente** para **PowerShell** e **Bash**, embutindo o **código atual do editor do aluno** para criar e rodar o arquivo no runtime local do próprio usuário.
- **Estúdio de Arquitetura (`architecture-studio` / `arch-case`):** na trilha `arquitetura-software`, a prática foge completamente de execução remota: combina **deck dedicado de questões de múltipla escolha (`quiz`)** sobre trade-offs reais com **Estudo de Caso & ADR Prático** validado estaticamente (`code-includes`/`code-regex`), mantendo zero RCE.

---

## 4. Grafo Pedagógico, Migrações SQLite Seguras e Qualidade UX/Temas

### Falha / Risco no Pedido Inicial
- Misturar trilhas de codificação com Arquitetura de Software sem separação clara na navegação confunde a trilha de aprendizado; além disso, alterar constraints `CHECK` no SQLite sem migração transacional destruiria progresso/notas salvos por usuários de versões anteriores.
- Em UI multi-tema e navegação SPA rápida, classes utilitárias fixas (`bg-slate-200`, `:hover` brancos ou `bg-gradient-to-br from-white`) quebram contraste nos temas escuros, e skeletons parciais causam contração brusca e flash de conteúdo antigo ao trocar de rota.

### Melhoria Aplicada no Hubschool
- **Separação por categoria e grafo pedagógico:** as trilhas são classificadas em `desenvolvimento` (`HTML5 & CSS3 -> JavaScript -> TypeScript & Node.js`, `HTML5 & CSS3 -> PHP`) e `arquitetura` (`Arquitetura de Software` como consolidação), refletidas tanto na navbar (faixa categorizada **Desenvolvimento** vs **Arquitetura**) quanto no Dashboard.
- **Migrações SQLite atômicas (`001 -> 002 -> 003`):** o banco `backend/data/hubschool.db` (`node:sqlite`, WAL, `PRAGMA foreign_keys = ON`, zero `node-gyp`) executa migrações transacionais automáticas no boot, expandindo `CHECK` constraints em `002` (`html-css`/`web-html-css` + `exercise_progress`/`project_progress`) e `003` (`arquitetura-software`/`arch-case` nas 6 tabelas) preservando todos os registros existentes.
- **UX de carregamento e contraste em 7 temas:** adoção de `PageLoader` / `PageContentGate` em tela cheia com gate pós-commit (zero skeletons `bg-slate-200`, zero flash de rota anterior) e variáveis `--hs-surface-hover` + overrides completos garantindo legibilidade nos 7 temas (`light`, `dark`, `monokai`, `onedark`, `dracula`, `nord`, `solarized-dark`).

---

## 5. Adaptação do Esquema de Agentes do `Gusbot` para o `Hubschool`

### Falha / Risco no Pedido Inicial
- O modelo `/swarm` do projeto de referência (`Gusbot/AGENTS.md`) inclui o papel `acessos` (`docs/acessos-e-permissoes.md`), voltado a credenciais Meta Cloud API, chaves HMAC e decisões LGPD de produção.
- No **Hubschool**, não existem segredos externos; em contrapartida, a plataforma cresceu até **6 trilhas aprofundadas** (5 de Desenvolvimento + 1 de Arquitetura de Software), centenas de exercícios (`code` + `quiz`) e **24 projetos práticos**. Concentrar currículos tão extensos em poucos agentes criaria gargalo e risco de conflito de edição.

### Melhoria Aplicada no Hubschool
- **Substituição de `acessos` por 6 especialistas de currículo com posse exclusiva (1 arquivo JSON por agente):**
  - `curriculo-html-css`: `content/html-css.json`
  - `curriculo-web`: `content/javascript.json`
  - `curriculo-ts`: `content/typescript.json`
  - `curriculo-backend`: `content/nodejs.json`
  - `curriculo-php`: `content/php.json`
  - `curriculo-arquitetura`: `content/arquitetura-software.json`
- **Demais papéis preservados com fronteiras claras (time de 13 membros):**
  - `requisitos`: `docs/requisitos.md`, `docs/analise-critica-e-seguranca.md`
  - `arquiteto`: `AGENTS.md`, `docs/arquitetura.md`, `docs/api-contract.md` (e `git init` inicial)
  - `dev-backend`: `.gitignore`, `backend/**`
  - `dev-frontend`: `frontend/**`
  - `revisor`: auditoria integral somente leitura (segurança, 6 currículos, 24 projetos, builds, testes e E2E)
  - `documentador`: `README.md`, guias (`docs/setup.md`, `docs/guia-uso.md`, `docs/proximos-passos.md`, `docs/guia-antigravity-swarm.md`, `docs/changelog.md`), commits locais em `main` e `git push` autorizado
  - `monitor`: prevenção de stall sem posse de arquivos

Essa divisão elimina colisões de escrita paralela, permite validação automática cruzada (`curriculo-*` -> `dev-backend` `validate:content` -> `revisor`) e preserva integralmente a governança do modelo `Gusbot`.
