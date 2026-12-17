# Guia de Uso do Portal — Hubschool (v2.1)

Guia prático para navegar pelas **6 trilhas** (separadas em **Desenvolvimento** e **Arquitetura**), estudar o Raio-X, resolver **exercícios**, **quizzes de arquitetura** e **ADRs/desafios** no **Estúdio Split-Pane**, construir **24 projetos**, usar o **Laboratório Guiado PC**, organizar seu **Caderno de Snippets**, pesquisar na **Busca Global** e alternar entre os **7 temas**.

---

## 1. Navegação Principal por Categoria

Ao abrir `http://localhost:5173`, o cabeçalho em linha única exibe:
- **Links principais**: `Hubschool`, `Dashboard` (`/`), dropdown **`Trilhas`**, `Projetos` (`/projetos`), `Playground` (`/playground`) e `Busca` (`/busca`).
- **Dropdown aninhado `Trilhas`** (com accordion expansível no menu mobile):
  - **Nível 1 (Categorias)**: **Desenvolvimento** e **Arquitetura**.
  - **Nível 2 (Sub-dropdown lateral)**:
    - **Desenvolvimento**: `HTML & CSS` (`/trilhas/html-css`), `JS` (`/trilhas/javascript`), `TS` (`/trilhas/typescript`), `Node.js` (`/trilhas/nodejs`), `PHP` (`/trilhas/php`).
    - **Arquitetura**: `Arquitetura de Software` (`/trilhas/arquitetura-software`).
- **Utilitários à direita**: campo de **Busca rápida**, **Alternador Claro/Escuro** e **Seletor de 7 Temas**.

---

## 2. Dashboard (`/`)

- **Métricas gerais**: aulas concluídas (`x / 58`), exercícios concluídos (`x / 666`), projetos concluídos (`x / 24`), desafios aprovados, snippets e favoritos.
- **Trilhas agrupadas por categoria**:
  - **Desenvolvimento Web & Backend** (`HTML5 & CSS3`, `JavaScript`, `TypeScript`, `Node.js`, `PHP`) com badge diferenciando **Playground Web Ao Vivo** de **Laboratório Guiado PC**.
  - **Arquitetura & Engenharia de Software** (`Arquitetura de Software`) com badge **Estudo de Caso & Quiz**.
- **Grafo de pré-requisitos & consolidação**: sequência recomendada `HTML & CSS` -> `JavaScript` -> `TypeScript` -> `Node.js` -> `PHP` -> `Arquitetura de Software`, mantendo acesso livre a qualquer trilha.
- **Acesso rápido**: *Progresso Recente* e *Aulas Favoritadas*.

---

## 3. Raio-X da Trilha (`/trilhas/:slug`)

Cada trilha possui abas:

1. **Módulos & Aulas**: 4 módulos progressivos com nível, tempo estimado, objetivos, status, quantidade de exercícios concluídos por aula, badge de desafio aprovado e favorito.
2. **Projetos Práticos (4)**: os 4 projetos da trilha (dificuldade, horas estimadas e tecnologias).
3. **Como Funciona & Ecossistema**: visão profunda ("por baixo dos panos" ou fundamentos arquiteturais), casos de uso, quando evitar, pré-requisitos, ferramentas, referências oficiais e roadmap em 3 níveis.
4. **Guia de Setup no PC**: passo a passo Windows (PowerShell) e Linux/macOS (ou ferramentas de modelagem C4/ADR/Mermaid em Arquitetura), comando de verificação (com cópia rápida), IDE e erros comuns.
5. **Armadilhas Comuns**: abordagem problemática/anti-pattern vs. recomendada, com explicação.
6. **Cheatsheet & Glossário**: filtro instantâneo e botão de cópia.

---

## 4. Estúdio Split-Pane da Aula (`/trilhas/:slug/aulas/:lessonId`)

Dois painéis (lado a lado no desktop, empilhados em telas menores):

### 4.1 Painel Esquerdo — Conteúdo, Exercícios e Anotações
- **Conteúdo**: objetivos, Markdown formatado (cópia de blocos de código), *key takeaways* e **referências** oficiais da aula.
- **Exercícios (concluídos/total)**: de 6 a 12 cards por aula (`quiz` com 4 opções + explicação, ou `code` com botão *Praticar no Playground/Lab/Estudo de Caso*).
- **Minhas Anotações**: bloco de notas por aula persistido no SQLite.
- **Favoritar**, marcar como **Concluída** e navegar entre **Aula Anterior/Próxima**.

### 4.2 Painel Direito — Prática Integrada (3 Modos)

#### Modo A: Playground Web (`HTML & CSS`, `JavaScript` e `TypeScript`)
- Abas **HTML**, **CSS** e **JavaScript/TypeScript**; em `TypeScript`, também **`JS Transpilado`** (somente leitura) e **Diagnósticos TS** (`ts.transpileModule` no navegador).
- **Executar** em `<iframe sandbox="allow-scripts">` sem `allow-same-origin`, **Resetar Sandbox** (recria o iframe), **Verificar Desafio** (`output-includes`, `code-includes`, `code-regex`, `dom-selector`), **Restaurar Exemplo**, **Ver Solução** e **Salvar no Caderno**.

#### Modo B: Laboratório Guiado para PC (`Node.js` e `PHP`)
1. **Editor & Verificação**: edite `.mjs` ou `.php`, use **Verificar Código do Desafio**, **Baixar Arquivo**, **Restaurar Exemplo**, **Ver Solução** ou **Salvar no Caderno**.
2. **Guia Prático para Rodar no PC**: **Saída Esperada no Terminal**, pré-requisitos, verificação local e comandos **1-clique PowerShell/Bash** gerados com o **código atual do editor** para executar com `node` ou `php`.

#### Modo C: Estúdio de Arquitetura (`Arquitetura de Software` — `arch-case`)
Renderizado por `ArchitectureCaseStudio`:
1. **Aba `Questões de Múltipla Escolha (concluídas/total)`** (padrão): deck interativo com alternativas `A`–`D`, filtros (*Todas*, *Pendentes*, *Concluídas*), *Ver Dica*, *Confirmar Resposta* e feedback detalhado dos trade-offs salvo via `PUT /api/v1/exercises/:id/progress`.
2. **Aba `Estudo de Caso & ADR Prático`**: editor Markdown/ADR para cenários práticos ou exercícios `code`, com **Validar Estudo de Caso** (checks estáticos `code-includes`/`code-regex`), **Restaurar Modelo**, **Ver Solução Recomendada**, **Baixar Arquivo** e **Salvar no Caderno**.

---

## 5. Projetos Práticos (`/projetos` e `/trilhas/:slug/projetos/:projectId`)

- **Catálogo (`/projetos`)**: os 24 projetos (4 por trilha) filtráveis por **trilha** (incluindo `Arquitetura de Software`), **dificuldade** e **tecnologia**.
- **Estúdio do Projeto** (split-pane): visão geral, resultados de aprendizado, tecnologias, **passos marcáveis** (salvos via `PUT /api/v1/projects/:id/progress`) e referências à esquerda; Playground Web, Laboratório PC ou `ArchitectureCaseStudio` (`arch-case`) à direita.

---

## 6. Playground Livre & Caderno de Snippets (`/playground`)

Espaço independente das aulas nos 5 modos de prática: `HTML & CSS (Web)`, `JavaScript (Web)`, `TypeScript (Web)`, `Node.js (Lab PC)`, `PHP (Lab PC)` e `Estudo de Caso / ADR` (`arch-case`). Salve snippets, filtre por trilha, recarregue no editor, favorite e exclua (`saved_snippets` em `backend/data/hubschool.db`).

---

## 7. Busca Global (`/busca`)

Pesquise termos (ex.: `event loop`, `generics`, `container queries`, `pdo`, `outbox`, `bounded context`) e filtre por trilha. Os resultados reúnem **Aulas**, **Exercícios**, **Projetos**, **Cheatsheets**, **Armadilhas** e **Glossário**.

---

## 8. Temas e Modo Escuro

No cabeçalho:
- **Alternador Claro/Escuro**: alterna entre `light` e o último tema escuro usado.
- **Seletor de tema**: `light`, `dark`, `monokai`, `onedark`, `dracula`, `nord` e `solarized-dark`, persistidos em `localStorage` (`hubschool:theme`, `hubschool:last-dark-theme`) via `data-theme` no `<html>`.
