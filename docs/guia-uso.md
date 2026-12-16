# Guia de Uso do Portal — Hubschool (v2.0)

Guia prático para navegar pelas 5 trilhas, estudar o Raio-X das tecnologias, resolver **exercícios** e **desafios** no **Estúdio Split-Pane**, construir **projetos**, rodar experimentos no **Laboratório Guiado PC**, organizar seu **Caderno de Snippets**, usar a **Busca Global** e personalizar os **7 temas**.

---

## 1. Navegação Principal

Ao abrir `http://localhost:5173`, a barra superior oferece acesso direto a:
- **Dashboard** (`/`)
- **HTML & CSS** (`/trilhas/html-css`), **JS** (`/trilhas/javascript`), **TS** (`/trilhas/typescript`), **Node.js** (`/trilhas/nodejs`) e **PHP** (`/trilhas/php`)
- **Projetos** (`/projetos`)
- **Playground** (`/playground`) e **Busca** (`/busca`) + campo de **Busca rápida** no cabeçalho
- **Alternador Claro/Escuro** e **seletor de tema** (ver seção 8)

---

## 2. Dashboard (`/`)

- **Métricas gerais**: aulas concluídas (`x / 48`), exercícios concluídos (`x / 550`), projetos concluídos (`x / 20`), desafios aprovados, snippets e favoritos.
- **Grafo de pré-requisitos pedagógicos**: sequência recomendada `HTML & CSS` -> `JavaScript` -> `TypeScript` -> `Node.js` -> `PHP`, mantendo acesso livre a qualquer trilha.
- **Cards das 5 trilhas**: versão alvo, percentual de progresso e badge diferenciando **Playground Web Ao Vivo** (`HTML & CSS`, `JavaScript`, `TypeScript`) de **Laboratório Guiado PC** (`Node.js`, `PHP`).
- **Acesso rápido**: *Progresso Recente* e *Aulas Favoritadas*.

---

## 3. Raio-X da Trilha (`/trilhas/:slug`)

Cada trilha possui abas:

1. **Módulos & Aulas**: 4 módulos progressivos com nível, tempo estimado, objetivos, status, quantidade de exercícios concluídos por aula, badge de desafio aprovado e favorito.
2. **Projetos Práticos (4)**: os 4 projetos da trilha (dificuldade, horas estimadas e tecnologias).
3. **Como Funciona & Ecossistema**: "por baixo dos panos", casos de uso, quando evitar, pré-requisitos, ferramentas, referências oficiais e roadmap em 3 níveis.
4. **Guia de Setup no PC**: passo a passo Windows (PowerShell) e Linux/macOS, comando de verificação (com cópia rápida), IDE e erros comuns.
5. **Armadilhas Comuns**: código problemático vs. recomendado, com explicação.
6. **Cheatsheet & Glossário**: filtro instantâneo e botão de cópia.

---

## 4. Estúdio Split-Pane da Aula (`/trilhas/:slug/aulas/:lessonId`)

Dois painéis (lado a lado no desktop, empilhados em telas menores):

### 4.1 Painel Esquerdo — Conteúdo, Exercícios e Anotações
- **Conteúdo**: objetivos, Markdown formatado (cópia de blocos de código), *key takeaways* e **referências** oficiais da aula.
- **Exercícios (concluídos/total)**: de 6 a 12 cards por aula.
  - **Quiz**: escolha 1 das 4 opções; ao responder, a explicação é exibida e o progresso é salvo (`PUT /api/v1/exercises/:id/progress`).
  - **Code**: botão **Praticar no Playground/Lab** carrega `starterFiles` e `checks` no painel direito (com banner para voltar à prática da aula); ao passar nos checks, o exercício é marcado como concluído.
- **Minhas Anotações**: bloco de notas por aula persistido no SQLite.
- **Favoritar**, marcar como **Concluída** e navegar entre **Aula Anterior/Próxima**.

### 4.2 Painel Direito — Prática Integrada

#### Modo A: Playground Web (`HTML & CSS`, `JavaScript` e `TypeScript`)
- Abas **HTML**, **CSS** e **JavaScript/TypeScript**; em `TypeScript`, também a aba somente leitura **`JS Transpilado`** e o painel **Diagnósticos TS** (via `ts.transpileModule` no navegador).
- Ações:
  - **Executar**: renderiza `HTML` + `CSS` + `JS` em `<iframe sandbox="allow-scripts">` isolado e captura `console.*` e exceções (até 200 mensagens por execução).
  - **Resetar Sandbox**: recria o `<iframe>`, encerrando timers e loops travados.
  - **Verificar Desafio**: valida `output-includes`, `code-includes`, `code-regex` e `dom-selector` (checks estáticos avaliam HTML + CSS + código combinados) e grava `challengePassed: true` ao passar em todos.
  - **Restaurar Exemplo**, **Ver Solução** (preenche HTML, CSS e código da solução) e **Salvar no Caderno**.

#### Modo B: Laboratório Guiado para PC (`Node.js` e `PHP`)
1. **Editor & Verificação**: edite o arquivo (`.mjs` ou `.php`), use **Verificar Código do Desafio** (checks estáticos no navegador), **Baixar Arquivo**, **Restaurar Exemplo**, **Ver Solução** ou **Salvar no Caderno**.
2. **Guia Prático para Rodar no PC**: **Saída Esperada no Terminal**, pré-requisitos, verificação local e comandos **1-clique PowerShell/Bash** gerados com o **código atual do editor** (copie e cole no seu terminal para criar e executar com `node` ou `php`), além de troubleshooting.

---

## 5. Projetos Práticos (`/projetos` e `/trilhas/:slug/projetos/:projectId`)

- **Catálogo (`/projetos`)**: os 20 projetos (4 por trilha) com filtros por **trilha**, **dificuldade** (`iniciante`, `intermediario`, `avancado`) e **tecnologia**.
- **Estúdio do Projeto** (split-pane):
  - **Esquerda**: visão geral, resultados de aprendizado, tecnologias, **passos marcáveis** (4 a 6 marcos, salvos via `PUT /api/v1/projects/:id/progress`) e referências.
  - **Direita**: Playground Web (`HTML + CSS + JS/TS`) ou Laboratório Guiado PC (`Node.js`/`PHP`) com checks, solução e scripts 1-clique.

---

## 6. Playground Livre & Caderno de Snippets (`/playground`)

Espaço independente das aulas com os modos `HTML & CSS (Web)`, `JavaScript (Web)`, `TypeScript (Web)`, `Node.js (Lab PC)` e `PHP (Lab PC)`. Salve snippets, filtre por trilha, recarregue-os no editor (inclusive os salvos de dentro de aulas), favorite e exclua. Tudo fica em `saved_snippets` no SQLite local (`backend/data/hubschool.db`).

---

## 7. Busca Global (`/busca`)

Pesquise (ex.: `event loop`, `generics`, `container queries`, `pdo`, `libuv`) e filtre por trilha. Os resultados incluem **Aulas**, **Exercícios**, **Projetos**, **Cheatsheets**, **Armadilhas** e **Glossário**, com trechos e link direto para o item.

---

## 8. Temas e Modo Escuro

No cabeçalho:
- **Alternador Claro/Escuro**: troca rápida entre `light` e o último tema escuro usado.
- **Seletor de tema** (ícone de paleta): `light`, `dark`, `monokai`, `onedark`, `dracula`, `nord` e `solarized-dark`, com amostras de cor.
- A escolha é persistida em `localStorage` (`hubschool:theme`, `hubschool:last-dark-theme`) e aplicada via `data-theme` no `<html>`.
