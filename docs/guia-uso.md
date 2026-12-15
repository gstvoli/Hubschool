# Guia de Uso do Portal — Hubschool

Guia prático para navegar pelas trilhas, estudar o Raio-X das tecnologias, resolver desafios no **Estúdio Split-Pane**, rodar experimentos no **Laboratório Guiado PC**, organizar seu **Caderno de Snippets** e usar a **Busca Global**.

---

## 1. Navegação Principal

Ao abrir `http://localhost:5173`, a barra superior oferece acesso direto a:
- **Dashboard** (`/`)
- **JS** (`/trilhas/javascript`)
- **TS** (`/trilhas/typescript`)
- **Node.js** (`/trilhas/nodejs`)
- **PHP** (`/trilhas/php`)
- **Playground & Caderno** (`/playground`)
- **Busca** (`/busca`) + campo de **Busca rápida** no cabeçalho

---

## 2. Dashboard (`/`)

O Dashboard consolida seu andamento em todas as trilhas:
- **Métricas gerais**: *Aulas Concluídas* (`x / 40`), *Desafios Aprovados*, *Snippets Salvos* e *Favoritos*.
- **Grafo de Pré-requisitos Pedagógicos**: orienta a sequência recomendada (`JavaScript` -> `TypeScript` e `Node.js`, `Base Web` -> `PHP`), mantendo acesso livre a qualquer trilha a qualquer momento.
- **Cards das 4 Trilhas**: exibem versão alvo (`versionFocus`), percentual de progresso e badge diferenciando **Playground Web Ao Vivo** (`JavaScript`, `TypeScript`) de **Laboratório Guiado PC** (`Node.js`, `PHP`).
- **Acesso Rápido**: listas de *Progresso Recente* e *Aulas Favoritadas*.

---

## 3. Raio-X da Trilha (`/trilhas/:slug`)

Cada trilha possui 5 abas no painel de navegação:

1. **Módulos & Aulas**: lista os 4 módulos progressivos da trilha com nível (`iniciante`, `intermediario`, `avancado`), tempo estimado, objetivos, status (`Não iniciado`, `Em andamento`, `Concluído`), badge de desafio aprovado e marcador de favorito. Clique em qualquer aula para abrir o Estúdio Split-Pane.
2. **Como Funciona & Ecossistema**: explicação profunda de arquitetura interna ("por baixo dos panos"), casos de uso, quando evitar, pré-requisitos, ferramentas do ecossistema, documentação oficial e roadmap em 3 níveis.
3. **Guia de Setup no PC**: passo a passo para **Windows (PowerShell)** e **Linux/macOS**, comando de verificação (com cópia rápida), recomendações de IDE e resolução de erros comuns de ambiente.
4. **Armadilhas Comuns**: comparação lado a lado entre código problemático e abordagem recomendada com explicação técnica.
5. **Cheatsheet & Glossário**: comandos/sintaxes agrupados por categoria e termos técnicos com filtro instantâneo por palavra-chave e botão de cópia rápida.

---

## 4. Estúdio Split-Pane da Aula (`/trilhas/:slug/aulas/:lessonId`)

O Estúdio divide a tela em dois painéis (lado a lado no desktop, empilhados em telas menores):

### 4.1 Painel Esquerdo — Conteúdo & Anotações
- Alterna entre as abas **Conteúdo da Aula** (objetivos, Markdown formatado com cópia de blocos de código e *key takeaways*) e **Minhas Anotações** (bloco de notas persistido no SQLite por `lessonId`).
- Botão de **Favoritar** e controle para marcar/alternar aula como **Concluída**.
- Navegação direta para **Aula Anterior** e **Próxima Aula** dentro da trilha.

### 4.2 Painel Direito — Prática Integrada

#### Modo A: Playground Web (`JavaScript` e `TypeScript`)
- Abas de edição: **`JavaScript (app.js)`** ou **`TypeScript (main.ts)`**, **`HTML`** e **`CSS`**.
- Em aulas **TypeScript**, exibe também a aba somente leitura **`JS Transpilado`** e o painel de **Diagnósticos TS** em tempo real (via `ts.transpileModule` no navegador).
- Barra de ações:
  - **Executar**: renderiza `HTML` + `CSS` + `JS` em `<iframe sandbox="allow-scripts">` isolado e captura `console.log/info/warn/error` e exceções (até 200 mensagens por execução).
  - **Resetar Sandbox**: recria a instância do `<iframe>` (`key` React), encerrando imediatamente `setInterval`, `setTimeout` ou loops travados.
  - **Verificar Desafio**: valida os critérios da aula (`output-includes`, `code-includes`, `code-regex` e `dom-selector`) e grava automaticamente `challengePassed: true` ao passar em todos.
  - **Restaurar Exemplo**, **Ver Solução** e **Salvar no Caderno**.

#### Modo B: Laboratório Guiado para PC (`Node.js` e `PHP`)
Alterna entre duas sub-abas:
1. **Editor & Verificação**:
   - Edite o arquivo da prática (`.mjs` ou `.php`).
   - Clique em **Verificar Código do Desafio** para avaliar estaticamente os critérios (`code-includes` / `code-regex`) no navegador e salvar sua aprovação no banco local.
   - Use **Baixar Arquivo** para salvar o código atual direto no seu computador via download do navegador.
   - Use **Restaurar Exemplo**, **Ver Solução** ou **Salvar no Caderno**.
2. **Guia Prático para Rodar no PC**:
   - Exibe **Saída Esperada no Terminal**, pré-requisitos e passo a passo de verificação local.
   - Gera **dinamicamente** comandos **1-clique para PowerShell** e **Bash** já contendo o **código atual do seu editor** — basta copiar e colar no terminal da sua máquina para criar o arquivo e executá-lo com `node` ou `php`.
   - Inclui seção de troubleshooting para erros comuns no terminal.

---

## 5. Playground Livre & Caderno de Snippets (`/playground`)

Espaço independente das aulas para experimentar nos **4 modos**:
- `JavaScript (Web)`
- `TypeScript (Web)`
- `Node.js (Lab PC)`
- `PHP (Lab PC)`

Você pode salvar novos snippets, filtrar a lista lateral por trilha, carregar snippets salvos de volta no editor (inclusive os salvos diretamente de dentro de aulas), marcar favoritos e excluir itens. Tudo fica salvo em `saved_snippets` no SQLite local (`backend/data/hubschool.db`).

---

## 6. Busca Global (`/busca`)

Pesquise qualquer termo técnico (ex.: `event loop`, `generics`, `strict_types`, `pdo`, `libuv`) e filtre opcionalmente por trilha (`JavaScript`, `TypeScript`, `Node.js`, `PHP`). Os resultados agregam correspondências em **Aulas**, **Cheatsheets**, **Armadilhas** e **Glossário** com trechos contextualizados e link direto para a aula ou aba correspondente.
