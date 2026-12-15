# Requisitos do Projeto — Hubschool

**Versão:** 1.0  
**Autor:** Analista de Requisitos (`@requisitos`)  
**Status:** Especificação base para arquitetura, currículo, implementação e QA

---

## 1. Visão Geral e Escopo

O **Hubschool** é uma plataforma educacional **100% local e offline** para estudo estruturado e prática interativa de programação, com foco inicial em quatro trilhas tecnológicas:
1. **JavaScript** (`ES2024+ & Web APIs`) — execução no navegador via Playground Web
2. **TypeScript** (`TypeScript 5.x`) — transpilação real client-side + Playground Web
3. **Node.js** (`Node.js 22–26`) — Laboratório Guiado para PC
4. **PHP** (`PHP 8.3–8.5`) — Laboratório Guiado para PC

### 1.1 Objetivos do MVP
- Oferecer um **Raio-X técnico completo** de cada tecnologia: funcionamento interno ("por baixo dos panos"), ecossistema, quando usar e quando evitar, guia de instalação no PC (Windows, Linux e macOS), armadilhas comuns, cheatsheet e glossário.
- Estruturar **módulos progressivos** por trilha (mínimo de 4 módulos e 8 aulas por trilha), com conteúdo didático em Markdown rico, objetivos claros, *key takeaways* e prática integrada em estúdio *split-pane*.
- Executar exercícios de **JavaScript** e **TypeScript** diretamente no navegador com **isolamento estrito de sandbox** e **compilação real de TypeScript** no cliente.
- Viabilizar prática segura de **Node.js** e **PHP** por meio de **Laboratório Guiado para PC**, combinando verificação estática de código no cliente, download de arquivo e geração dinâmica de scripts 1-clique (PowerShell e Bash) com o código atual do aluno.
- Persistir localmente em **SQLite nativo (`node:sqlite`)** o progresso das aulas e desafios, anotações pessoais por aula, aulas favoritadas e o **Caderno de Snippets**, além de disponibilizar **busca global** unificada.

### 1.2 Fora de Escopo do MVP
- Execução remota ou local de código arbitrário de usuário pelo servidor backend (proibido por segurança — zero RCE).
- Contas multiusuário, autenticação remota, deploy em nuvem ou sincronização externa.
- Execução de linguagens que dependam de containers Docker, VMs pesadas ou compiladores C/C++ (`node-gyp`).
- Correção automática por execução de binários `node` ou `php` dentro do processo do portal web.

---

## 2. Atores e Ambientes de Execução

| Ator / Componente | Papel no Sistema |
| :--- | :--- |
| **Estudante / Desenvolvedor Local** | Navega pelas trilhas, lê as aulas, escreve código nos editores, executa práticas Web na sandbox, gera scripts para rodar Node/PHP no próprio terminal e gerencia notas, favoritos e snippets. |
| **Frontend Portal (`localhost:5173`)** | Interface React em PT-BR responsável pela renderização segura do Markdown, compilação client-side de TypeScript (`ts.transpileModule`), gerenciamento da sandbox `<iframe>`, verificadores estáticos de código e geração dinâmica de scripts PowerShell/Bash. |
| **Backend API (`127.0.0.1:3001`)** | Servidor Express + Zod responsável por servir e validar o catálogo estático (`content/*.json`), executar buscas textuais e persistir estado do estudante no banco `node:sqlite`. |
| **Runtime Local do PC (Node.js / PHP)** | Interpretador instalado na própria máquina do estudante, acionado manualmente pelo usuário fora do portal usando os arquivos baixados ou os scripts 1-clique do Laboratório Guiado. |

---

## 3. Requisitos Funcionais (RF-01 a RF-24)

### 3.1 Catálogo, Dashboard e Progressão Pedagógica

- **RF-01 — Catálogo das 4 Trilhas Iniciais**  
  O sistema deve carregar de arquivos JSON estruturados (`content/<slug>.json`) exatamente as 4 trilhas iniciais, ordenadas por `recommendedOrder`:
  1. `javascript` (`JavaScript`, `ES2024+ & Web APIs`, `executionMode: "web-playground"`, ordem `1`)
  2. `typescript` (`TypeScript`, `TypeScript 5.x`, `executionMode: "web-playground"`, ordem `2`)
  3. `nodejs` (`Node.js`, `Node.js 22–26`, `executionMode: "local-lab"`, ordem `3`)
  4. `php` (`PHP`, `PHP 8.3–8.5`, `executionMode: "local-lab"`, ordem `4`)

- **RF-02 — Dashboard Geral (`/`)**  
  Exibir visão consolidada contendo:
  - Cards de métricas totais: trilhas disponíveis, total de aulas, aulas concluídas, desafios aprovados, snippets salvos e favoritos.
  - Cards das 4 trilhas com versão alvo (`versionFocus`), percentual de progresso e badge clara diferenciando `Playground Web Ao Vivo` (`web-playground`) de `Laboratório Guiado PC` (`local-lab`).
  - Seções de acesso rápido para aulas em progresso/recentes e aulas favoritadas.

- **RF-03 — Grafo Visual de Pré-requisitos Pedagógicos**  
  O Dashboard e a visão de trilha devem apresentar a ordem pedagógica recomendada entre tecnologias (`JavaScript -> TypeScript & Node.js`, `Base Web -> PHP`), permitindo acesso livre a qualquer trilha enquanto orienta quem está iniciando a sequência ideal.

- **RF-04 — Healthcheck e Validação Estrita de Conteúdo**  
  - Expor `GET /api/v1/health` retornando estado operacional, contagem de trilhas, contagem de aulas e timestamp.
  - Disponibilizar comando de validação (`validate:content`) que audita todos os arquivos `content/*.json` contra schema Zod rigoroso, garante unicidade global de IDs de módulos/aulas/checks e comprova que todos os checks `code-includes` e `code-regex` passam contra `solutionCode`.

### 3.2 Raio-X Tecnológico e Guias de Setup

- **RF-05 — Raio-X da Tecnologia (`/trilhas/:slug` — Aba *Como Funciona & Ecossistema*)**  
  Cada trilha deve apresentar:
  - Resumo objetivo (`summary`) e explicação técnica profunda de como funciona por baixo dos panos (`howItWorks`):
    - **JavaScript**: Call Stack, Memory Heap, Event Loop (Microtasks vs Macrotasks), engine V8/JIT, Web APIs/DOM, ESNext.
    - **TypeScript**: Structural Typing, pipeline do compilador (Scanner, Parser, Binder, Checker, Emitter), Type Erasure e flags `strict`.
    - **Node.js**: V8 + `libuv`, fases do Event Loop, I/O não-bloqueante vs Worker Threads, ESM vs CommonJS, APIs nativas (`node:sqlite`, `node:test`, `fetch`).
    - **PHP**: Zend Engine, OPcache/JIT, SAPI (CLI, servidor embutido `php -S`, PHP-FPM), modelo *shared-nothing* por requisição, tipagem moderna PHP 8.x e Composer/PSR-4.
  - Lista de casos de uso ideais (`useCases`), cenários onde evitar (`whenNotToUse`), pré-requisitos (`prerequisites`) e mapa do ecossistema (`packageManager`, `officialDocsUrl`, `keyTools`).

- **RF-06 — Roadmap em 3 Níveis e Guia de Instalação Local (`localSetupGuide`)**  
  Exibir roadmap (`iniciante`, `intermediario`, `avancado`) e aba *Guia de Setup no PC* com:
  - Passo a passo específico para **Windows** (PowerShell, `winget`, configuração de PATH, uso de `npm.cmd`) e **Linux/macOS**.
  - Comando de verificação (`verifyCommand`), recomendações de IDE/extensões e tabela de resolução de erros comuns de ambiente (`commonSetupErrors`).
  - Botão de cópia rápida para comandos de instalação e verificação.

- **RF-07 — Armadilhas Comuns (`commonPitfalls`)**  
  Aba dedicada exibindo por trilha os erros e antipadrões mais frequentes com comparação lado a lado `badExample` vs `goodExample` e explicação técnica do risco/solução.

- **RF-08 — Cheatsheet e Glossário Filtráveis**  
  Aba *Cheatsheet & Glossário* contendo comandos/sintaxes agrupados por categoria, definições técnicas no glossário, filtro rápido instantâneo na tela e botão para copiar qualquer snippet.

### 3.3 Módulos Progressivos e Estúdio da Aula

- **RF-09 — Módulos Progressivos e Metadados de Aula**  
  A aba *Módulos & Aulas* de `/trilhas/:slug` deve listar os módulos em ordem progressiva com nível (`iniciante`, `intermediario`, `avancado`), descrição, tempo estimado (`estimatedMinutes`), objetivos da aula, status atual (`nao_iniciado`, `em_andamento`, `concluido`) e badge de desafio aprovado (`challengePassed`).

- **RF-10 — Estúdio Split-Pane da Aula (`/trilhas/:slug/aulas/:lessonId`)**  
  Interface dividida em dois painéis principais (lado a lado em desktop, empilhados em mobile):
  - **Painel Esquerdo (Conteúdo & Estudo)**: título, nível, tempo estimado, objetivos de aprendizagem, renderização em Markdown rico (títulos, listas, tabelas, código inline, blocos de código com botão copiar, blockquotes), *key takeaways*, controles de favorito, conclusão manual, navegação para aula anterior/próxima e aba *Minhas Anotações*.
  - **Painel Direito (Prática Integrada)**: alterna automaticamente entre **Playground Web** (`web-js` / `web-ts`) e **Laboratório Guiado PC** (`local-node` / `local-php`) conforme `practice.mode`.

- **RF-11 — Controle de Progresso da Aula**  
  Permitir marcar/atualizar o status da aula (`nao_iniciado`, `em_andamento`, `concluido`) via `PUT /api/v1/progress/:lessonId`. A aprovação automática nos checks da prática deve marcar `challengePassed: true` e persistir o estado sem exigir ação extra do usuário.

### 3.4 Playground Web Split-Pane (JavaScript & TypeScript)

- **RF-12 — Editor Multi-abas Web (`web-js` e `web-ts`)**  
  Disponibilizar edição interativa de:
  - Código principal (`app.js` ou `main.ts`), `HTML` e `CSS` (quando presentes na aula).
  - Controles de produtividade: **Executar**, **Resetar Sandbox**, **Verificar Desafio**, **Restaurar Exemplo**, **Ver Solução** e **Salvar no Caderno**.

- **RF-13 — Execução Isolada em `<iframe sandbox="allow-scripts">` sem `allow-same-origin`**  
  - O preview deve renderizar via atributo `srcDoc` em `<iframe sandbox="allow-scripts">`, sendo **terminantemente proibido** incluir `allow-same-origin`.
  - Um script ponte interno ao `srcDoc` deve interceptar `console.log`, `console.info`, `console.warn`, `console.error`, `window.onerror` e `unhandledrejection`, enviando eventos serializados à janela pai via `window.postMessage`.
  - O console do playground deve limitar o histórico capturado a **no máximo 200 mensagens** por execução para prevenir degradação ou travamento por excesso de logs.
  - O mecanismo de verificação (`Verificar Desafio`) deve validar checks do tipo `output-includes`, `code-includes`, `code-regex` e `dom-selector` (consultado dentro do próprio iframe via `postMessage` durante a execução).

- **RF-14 — Botão Resetar Sandbox (Kill-Switch de Loops e Timers)**  
  O botão **Resetar Sandbox** deve forçar a recriação completa do elemento `<iframe>` (por meio da alteração da `key` React do iframe), limpando console/preview e encerrando imediatamente timers ativos (`setInterval`, `setTimeout`), listeners ou laços travados na instância anterior.

- **RF-15 — Compilação TypeScript Real Client-Side (`web-ts`)**  
  Para aulas e snippets no modo `web-ts`:
  - Usar o compilador oficial `typescript` no navegador executando `ts.transpileModule(code, { reportDiagnostics: true, compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None, strict: true } })` (ou flags equivalentes compatíveis com execução direta em browser).
  - Exibir aba somente leitura **`JS Transpilado`** com o JavaScript emitido pelo compilador.
  - Exibir painel de **Diagnósticos TS** listando eventuais erros/avisos de sintaxe retornados por `diagnostics`, impedindo a execução no iframe caso existam erros bloqueantes de transpilação ou sinalizando claramente ao aluno.

### 3.5 Laboratório Guiado para PC (Node.js & PHP)

- **RF-16 — Editor e Verificador Estático de Código (`local-node` e `local-php`)**  
  Disponibilizar editor para o arquivo da prática (ex.: `.mjs` ou `.php`) e botão **Verificar Código do Desafio** que avalia os critérios `code-includes` e `code-regex` diretamente no código do aluno no navegador. Ao passar em todos os checks, persistir `challengePassed: true` via API.

- **RF-17 — Saída Esperada no Terminal e Guia de Verificação**  
  Exibir bloco de **Saída Esperada no Terminal** (`expectedConsoleOutput`), lista de pré-requisitos (`localLab.prerequisites`), passo a passo de como validar localmente (`howToVerifyLocally`) e resolução de problemas comuns (`troubleshooting`).

- **RF-18 — Download do Arquivo de Prática**  
  Disponibilizar botão **Baixar Arquivo** que gera um download via `Blob` no navegador utilizando o `filename` configurado na aula e o conteúdo atual do editor.

- **RF-19 — Scripts 1-Clique Dinâmicos em PowerShell e Bash**  
  Na aba **Guia Prático para Rodar no PC**, além dos comandos base de referência (`quickCreatePowerShell`, `quickCreateBash`, `runCommand`), o portal deve gerar **dinamicamente** scripts 1-clique para **PowerShell** e **Bash** embutindo o **código atual editado pelo estudante** (com escaping seguro de conteúdo/delimitadores), permitindo criar o arquivo no diretório de estudo e executá-lo com `node` ou `php` em um único comando copiado para a área de transferência.

### 3.6 Persistência SQLite, Caderno de Snippets e Busca Global

- **RF-20 — Anotações por Aula (`study_notes`)**  
  Permitir criar, editar e salvar anotações livres vinculadas a cada `lessonId` (`PUT /api/v1/notes/:lessonId`) e listá-las (`GET /api/v1/notes`), preservando o conteúdo após recarregamento ou reinício do servidor.

- **RF-21 — Favoritos (`bookmarks`)**  
  Permitir favoritar e desfavoritar aulas (`POST /api/v1/bookmarks/:lessonId` e `DELETE /api/v1/bookmarks/:lessonId`), refletindo imediatamente no estúdio da aula, na listagem de módulos e no Dashboard.

- **RF-22 — Caderno de Snippets e Playground Livre (`/playground`)**  
  - Rota dedicada `/playground` suportando os 4 modos (`web-js`, `web-ts`, `local-node`, `local-php`) para experimentação livre desvinculada de uma aula específica.
  - CRUD completo de snippets (`GET/POST/PUT/DELETE /api/v1/snippets`) armazenando `trackSlug`, `lessonId` opcional, `title`, `mode`, `htmlCode`, `cssCode`, `mainCode` e `isFavorite`.
  - Ação **Salvar no Caderno** no estúdio de qualquer aula para enviar o código atual diretamente para `/playground`.

- **RF-23 — Busca Global (`/busca`)**  
  Expor `GET /api/v1/search?q=<termo>&track=<slug_opcional>` e página `/busca` para pesquisar em:
  - Aulas (`lesson`: título, objetivos, conteúdo)
  - Cheatsheets (`cheatsheet`: categoria, rótulo, snippet, nota)
  - Armadilhas comuns (`pitfall`: título, explicação)
  - Glossário (`glossary`: termo, definição)
  Exibir trechos contextualizados (`excerpt`) e link direto para a trilha/aula correspondente.

- **RF-24 — Persistência Local em SQLite (`node:sqlite`)**  
  Armazenar todas as interações do estudante em banco SQLite local (`backend/data/hubschool.db`) utilizando o módulo nativo `node:sqlite`, com `PRAGMA journal_mode = WAL`, `PRAGMA foreign_keys = ON` e execução automática de migrations na inicialização do backend para as tabelas `lesson_progress`, `study_notes`, `bookmarks` e `saved_snippets`.

---

## 4. Requisitos Não Funcionais (RNF)

| ID | Categoria | Requisito |
| :--- | :--- | :--- |
| **RNF-01** | **Segurança (Zero RCE)** | O backend **não pode** conter nenhum endpoint, rota ou serviço que execute código enviado pelo usuário ou comandos arbitrários de shell (`child_process`, `vm`, `eval` e `new Function` são proibidos em `backend/`). |
| **RNF-02** | **Segurança (XSS e Sandbox)** | O renderizador Markdown deve escapar todo HTML bruto antes de formatar elementos suportados (zero XSS). O `<iframe>` do Playground Web deve usar exclusivamente `sandbox="allow-scripts"` **sem** `allow-same-origin`. |
| **RNF-03** | **Operação Local / Offline** | Toda a aplicação (portal web, transpilador TS, verificadores de desafio, API e banco SQLite) deve funcionar 100% localmente em `127.0.0.1:3001` / `localhost:5173` sem necessidade de conexão com internet ou serviços externos. |
| **RNF-04** | **Zero `node-gyp`** | Proibida a inclusão de dependências nativas C/C++ em `backend/` ou `frontend/` (não usar `better-sqlite3`, `sqlite3` ou similares). Utilizar exclusivamente `node:sqlite`. |
| **RNF-05** | **Acessibilidade** | Navegação completa por teclado, foco visível, landmarks semânticos (`main`, `nav`, `header`), rótulos acessíveis em botões/abas/editores e contraste de cores legível em tema claro moderno. |
| **RNF-06** | **Responsividade e Idioma** | Interface integralmente em **Português (PT-BR)**, responsiva para desktop (layout split-pane lado a lado) e dispositivos menores (empilhamento fluido sem overflow horizontal). |
| **RNF-07** | **Qualidade e Testabilidade** | Backend validado com Zod, build TypeScript sem erros e testes Vitest + Supertest (`DB_PATH=:memory:`); Frontend validado com build Vite/TSC e testes Vitest + Testing Library + `happy-dom`. |
| **RNF-08** | **Compatibilidade Windows / POSIX** | Comandos e documentação de execução no Windows PowerShell devem instruir o uso de `npm.cmd`/`npx.cmd` e separador `;` (evitando bloqueios por `ExecutionPolicy`), mantendo instruções equivalentes para Bash/Linux/macOS. |

---

## 5. Casos de Borda e Tratamento Esperado

1. **Loop infinito ou timer descontrolado no Playground Web:** a UI mantém o histórico limitado a 200 mensagens de console; ao acionar *Resetar Sandbox*, a `key` React do `<iframe>` é incrementada, destruindo o contexto antigo e interrompendo imediatamente qualquer timer ou execução pendente.
2. **HTML/JS malicioso no conteúdo Markdown ou no console do iframe:** qualquer tag `<script>`, `<img onerror=...>` ou HTML literal dentro do Markdown é escapado antes da renderização; mensagens vindas do `<iframe>` são exibidas como texto puro no console do portal.
3. **Erro de sintaxe TypeScript em `web-ts`:** `ts.transpileModule` reporta diagnósticos estruturados no painel *Diagnósticos TS* sem derrubar o aplicativo React; a aba *JS Transpilado* reflete a última saída válida ou exibe estado claro do erro.
4. **Código do aluno com aspas simples/duplas, `$` ou múltiplas linhas nos scripts 1-clique (`local-node`/`local-php`):** os geradores dinâmicos PowerShell (here-string `@' ... '@` com proteção contra terminador literal) e Bash (heredoc `'EOF'` com proteção) devem preservar o código exato do editor sem interpolação indesejada de variáveis do shell.
5. **Verificação `dom-selector` após mutação no iframe:** a checagem de seletores DOM deve ocorrer dentro do contexto do iframe via `postMessage` após a execução do código do usuário, retornando o resultado booleano por seletor sem expor o `document` do iframe ao host (inviável e proibido sem `allow-same-origin`).
6. **Busca global vazia ou com caracteres especiais:** consultas vazias ou curtas devem retornar resposta previsível (`200 OK` com lista vazia ou validação clara sem quebrar SQL/regex), e termos sem correspondência exibem estado vazio amigável na tela `/busca`.
