---
name: add-track
description: >-
  Use this skill when adding a new study track (matéria/trilha) to Hubschool,
  covering content JSON, backend Zod schema, SQLite migrations, frontend UI/studios,
  automated tests, and documentation updates.
---

# Add Track (Nova Matéria / Trilha) — Hubschool

Workflow padrão para adicionar uma nova trilha ao Hubschool mantendo compatibilidade com `TrackData` v2.1, zero RCE no backend e cobertura de testes.

## 1. Definir Parâmetros da Trilha
- `slug`: identificador kebab-case (ex.: `python`).
- `category`: `desenvolvimento` ou `arquitetura`.
- `executionMode`:
  - `web-playground` (`web-html-css`, `web-js`, `web-ts`) — execução client-side em `<iframe sandbox="allow-scripts">`.
  - `local-lab` (`local-node`, `local-php`, `local-python`) — Laboratório Guiado para PC (zero RCE no backend).
  - `architecture-studio` (`arch-case`) — quizzes e Estudos de Caso / ADR.
- `recommendedOrder`: próximo inteiro sequencial.

## 2. Backend (`backend/`)
1. `backend/src/schemas/trackSchema.ts`:
   - Adicionar `slug` em `TRACK_SLUGS`.
   - Adicionar `practiceMode` em `PracticeModeSchema` (se novo modo).
   - Atualizar `validatePracticeBlock` para mapear `track.slug` ao `expectedMode` e aceitar o novo modo em `local-lab` / `web-playground`.
2. `backend/src/db/migrations.ts`:
   - Criar nova função `applyMigration00X` e registrar em `MIGRATIONS` recriando as tabelas com `CHECK (track_slug IN (...))` e `CHECK (mode IN (...))` atualizados:
     - `lesson_progress`, `study_notes`, `bookmarks`, `saved_snippets`, `exercise_progress`, `project_progress`.
   - Garantir idempotência checando `sqlite_master` (`!row || row.sql.includes("'<novo-slug>'")`).
3. `backend/tests/`:
   - Atualizar `schema.test.ts` e `db.test.ts` para validar o novo `slug`, `mode` e a nova migration.

## 3. Currículo (`content/<slug>.json`)
Criar `content/<slug>.json` respeitando `TrackSchema`:
- `overview`: `summary`, `howItWorks`, `useCases`, `whenNotToUse`, `prerequisites`, `ecosystem` (`packageManager`, `officialDocsUrl`, `keyTools`), `officialReferences`, `roadmap` (`iniciante`, `intermediario`, `avancado`), `localSetup`, `commonPitfalls`, `cheatsheet`, `glossary`.
- `modules`: 4 módulos progressivos, totalizando 8 a 12 aulas (`lessons`).
- Cada aula:
  - `contentMarkdown` aprofundado com subtópicos `h2`/`h3`/`h4` (sem HTML bruto, sem cercas abertas).
  - `references` oficiais (mín. 2 por aula).
  - `practice` com `mode`, `files`, `solutionCode`, `expectedConsoleOutput`, `checks` (`code-includes` / `code-regex` para `local-lab` e `arch-case`), e `localLab` completo quando `local-lab`.
  - `exercises`: **6 a 12 exercícios por aula** (`quiz` com 4 opções + `explanation`, e `code` com `starterFiles`, `solutionCode`, `checks`).
- `projects`: **4 projetos práticos** com `steps`, `references` e `practice`.

## 4. Frontend (`frontend/`)
1. `frontend/src/types/hubschool.ts`: adicionar `slug` em `TrackSlug` e `mode` em `PracticeMode`.
2. `frontend/src/components/Layout.tsx`: adicionar item em `TRACK_CATEGORIES` (`desenvolvimento` ou `arquitetura`).
3. `frontend/src/components/LocalLabStudio.tsx` (se `local-lab`):
   - Aceitar novo modo na prop `mode`.
   - Atualizar `defaultRunCommand` (ex.: `python ${filename}`).
4. Páginas:
   - `frontend/src/pages/DashboardPage.tsx`: adicionar trilha no fluxo visual de trilhas.
   - `frontend/src/pages/PlaygroundPage.tsx`: adicionar template em `MODE_TEMPLATES`, `<option>` no filtro de snippets, cast/tipo do `LocalLabStudio` e texto de pré-requisito.
   - `frontend/src/pages/ProjectsCatalogPage.tsx`: adicionar `<option>` no filtro de trilhas.
   - `frontend/src/pages/SearchPage.tsx`: adicionar `<option>` no filtro de trilhas.
   - `frontend/src/pages/LessonStudioPage.tsx` e `ProjectStudioPage.tsx`: atualizar cast de `mode` do `LocalLabStudio` se necessário.
5. `frontend/src/__tests__/`: atualizar testes de navegação/dashboard/playground/localLab conforme aplicável.

## 5. Validação e Documentação
1. Executar em `backend/`: `npm.cmd run validate:content; npm.cmd run build; npm.cmd test`
2. Executar em `frontend/`: `npm.cmd run build; npm.cmd test`
3. Atualizar `README.md`, `AGENTS.md`, `docs/arquitetura.md`, `docs/requisitos.md` e `docs/changelog.md` (seguir skill `hubschool-release`).
