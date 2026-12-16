# Contrato de API REST — Hubschool

**Versão:** 2.0  
**Autor:** Arquiteto de Software (`@arquiteto`)  
**Base URL (dev):** `http://127.0.0.1:3001/api/v1` (ou via proxy Vite `/api/v1`)  
**Formato:** `application/json; charset=utf-8`

> Este documento é o contrato único entre `backend/` e `frontend/`. Alterações devem ser alinhadas com `@arquiteto` antes de modificar código.

---

## 1. Convenções Gerais

- **Chaves JSON:** `camelCase`.
- **Slugs válidos de trilha (`trackSlug`):** `"html-css" | "javascript" | "typescript" | "nodejs" | "php"`.
- **Status válidos de aula e projeto:** `"nao_iniciado" | "em_andamento" | "concluido"`.
- **Modos de prática:** `"web-html-css" | "web-js" | "web-ts" | "local-node" | "local-php"`.
- **Datas/Horas:** ISO-8601 UTC (`"2026-12-16T12:00:00.000Z"`).

### Formato de Erro Padronizado

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dados inválidos na requisição.",
    "details": [
      { "field": "status", "message": "Status inválido." }
    ]
  }
}
```

| HTTP | `error.code` | Quando usar |
|---|---|---|
| `400` | `VALIDATION_ERROR` | Body, params ou query inválidos (Zod) |
| `404` | `NOT_FOUND` | Trilha, aula, exercício, projeto ou snippet não encontrado |
| `500` | `INTERNAL_ERROR` | Erro inesperado no servidor (sem vazar stacktrace) |

---

## 2. Saúde da API

### `GET /api/v1/health`

**Response `200`:**
```json
{
  "status": "ok",
  "tracksCount": 5,
  "lessonsCount": 48,
  "exercisesCount": 520,
  "projectsCount": 20,
  "timestamp": "2026-12-16T12:00:00.000Z"
}
```

---

## 3. Dashboard

### `GET /api/v1/dashboard`
Retorna métricas agregadas (aulas, desafios, exercícios, projetos, snippets, favoritos), resumo das 5 trilhas ordenadas por `recommendedOrder`, progresso recente e aulas favoritadas.

**Response `200`:**
```json
{
  "totals": {
    "tracks": 5,
    "lessons": 48,
    "completedLessons": 5,
    "challengesPassed": 4,
    "exercises": 520,
    "completedExercises": 18,
    "projects": 20,
    "completedProjects": 1,
    "savedSnippets": 2,
    "bookmarks": 3
  },
  "tracks": [
    {
      "slug": "html-css",
      "name": "HTML5 & CSS3",
      "tagline": "Estrutura semântica, layout moderno e acessibilidade",
      "versionFocus": "HTML5 Semântico & CSS3 Moderno",
      "executionMode": "web-playground",
      "recommendedOrder": 1,
      "modulesCount": 4,
      "lessonsCount": 8,
      "completedLessons": 2,
      "challengesPassed": 1,
      "exercisesCount": 88,
      "completedExercises": 12,
      "projectsCount": 4,
      "completedProjects": 0,
      "progressPercent": 25
    }
  ],
  "recentProgress": [
    {
      "lessonId": "js-m1-01-variaveis-tipos",
      "lessonTitle": "Variáveis, Tipos Primitivos e Coerção",
      "trackSlug": "javascript",
      "trackName": "JavaScript",
      "status": "concluido",
      "challengePassed": true,
      "updatedAt": "2026-12-16T11:45:00.000Z"
    }
  ],
  "bookmarkedLessons": [
    {
      "lessonId": "js-m2-01-closures-escopo",
      "lessonTitle": "Funções, Escopo Léxico e Closures",
      "trackSlug": "javascript",
      "trackName": "JavaScript",
      "createdAt": "2026-12-16T11:50:00.000Z"
    }
  ]
}
```

---

## 4. Trilhas e Aulas

### `GET /api/v1/tracks`
Lista todas as 5 trilhas ordenadas por `recommendedOrder` com contadores de módulos, aulas, exercícios e projetos.

**Response `200`:**
```json
{
  "tracks": [
    {
      "slug": "html-css",
      "name": "HTML5 & CSS3",
      "tagline": "...",
      "versionFocus": "HTML5 Semântico & CSS3 Moderno",
      "executionMode": "web-playground",
      "recommendedOrder": 1,
      "modulesCount": 4,
      "lessonsCount": 8,
      "completedLessons": 0,
      "challengesPassed": 0,
      "exercisesCount": 88,
      "completedExercises": 0,
      "projectsCount": 4,
      "completedProjects": 0,
      "progressPercent": 0
    }
  ]
}
```

### `GET /api/v1/tracks/:slug`
Retorna o Raio-X completo da trilha (`overview` incluindo `officialReferences`, `roadmap`, `localSetupGuide`, `cheatsheet`, `commonPitfalls`, `glossary`), `modules` com metadados das aulas (incluindo `exercisesCount` e `completedExercisesCount`), `projects` (os 4 projetos da trilha com progresso) e `stats`.

**Response `200`:**
```json
{
  "track": {
    "slug": "html-css",
    "name": "HTML5 & CSS3",
    "tagline": "...",
    "versionFocus": "HTML5 Semântico & CSS3 Moderno",
    "executionMode": "web-playground",
    "recommendedOrder": 1,
    "overview": {
      "summary": "...",
      "howItWorks": "...",
      "useCases": ["..."],
      "whenNotToUse": ["..."],
      "prerequisites": ["..."],
      "ecosystem": {
        "packageManager": "...",
        "officialDocsUrl": "https://developer.mozilla.org/pt-BR/docs/Web/HTML",
        "keyTools": [{ "name": "...", "category": "...", "description": "..." }]
      },
      "officialReferences": [
        { "title": "MDN HTML", "url": "https://developer.mozilla.org/pt-BR/docs/Web/HTML" }
      ]
    },
    "roadmap": [{ "level": "iniciante", "title": "...", "milestones": ["..."] }],
    "localSetupGuide": {
      "windows": ["..."],
      "linuxMac": ["..."],
      "verifyCommand": "...",
      "ideRecommendations": ["VS Code"],
      "commonSetupErrors": [{ "problem": "...", "fix": "..." }]
    },
    "cheatsheet": [{ "category": "...", "items": [{ "label": "...", "snippet": "...", "note": "..." }] }],
    "commonPitfalls": [{ "title": "...", "badExample": "...", "goodExample": "...", "explanation": "..." }],
    "glossary": [{ "term": "...", "definition": "..." }],
    "modules": [
      {
        "id": "htmlcss-m1",
        "title": "HTML Semântico e Acessibilidade",
        "level": "iniciante",
        "description": "...",
        "lessons": [
          {
            "id": "htmlcss-m1-01-landmarks-aria",
            "title": "...",
            "level": "iniciante",
            "estimatedMinutes": 25,
            "objectives": ["..."],
            "practiceMode": "web-html-css",
            "status": "nao_iniciado",
            "challengePassed": false,
            "isBookmarked": false,
            "exercisesCount": 12,
            "completedExercisesCount": 0
          }
        ]
      }
    ],
    "projects": [
      {
        "id": "proj-html-css-01-landing",
        "slug": "landing-semantica-grid",
        "title": "Landing Page Semântica com Grid & Container Queries",
        "tagline": "...",
        "difficulty": "iniciante",
        "estimatedHours": 3,
        "technologies": ["HTML5", "CSS3", "Container Queries"],
        "stepsCount": 5,
        "completedStepsCount": 0,
        "status": "nao_iniciado",
        "challengePassed": false
      }
    ]
  },
  "stats": {
    "lessonsCount": 8,
    "completedLessons": 0,
    "challengesPassed": 0,
    "exercisesCount": 88,
    "completedExercises": 0,
    "projectsCount": 4,
    "completedProjects": 0,
    "progressPercent": 0
  }
}
```
Retorna `404 NOT_FOUND` se `:slug` não existir.

### `GET /api/v1/tracks/:slug/lessons/:lessonId`
Retorna o conteúdo completo da aula (`contentMarkdown`, `keyTakeaways`, `references`, `practice` com `solutionHtml?`, `solutionCss?`, `solutionCode`, `exercises`), estado salvo do usuário (incluindo `completedExerciseIds` e `quizAnswers`) e navegação anterior/próxima.

**Response `200`:**
```json
{
  "track": {
    "slug": "html-css",
    "name": "HTML5 & CSS3",
    "executionMode": "web-playground"
  },
  "module": {
    "id": "htmlcss-m1",
    "title": "HTML Semântico e Acessibilidade"
  },
  "lesson": {
    "id": "htmlcss-m1-01-landmarks-aria",
    "title": "...",
    "level": "iniciante",
    "estimatedMinutes": 25,
    "objectives": ["..."],
    "contentMarkdown": "# ...",
    "keyTakeaways": ["..."],
    "references": [
      { "title": "MDN Landmarks", "url": "https://developer.mozilla.org/..." }
    ],
    "practice": {
      "mode": "web-html-css",
      "title": "...",
      "instructions": "...",
      "files": {
        "filename": "index.html",
        "html": "<main></main>",
        "css": "main { padding: 1rem; }",
        "code": ""
      },
      "solutionHtml": "<main><h1>Olá</h1></main>",
      "solutionCss": "main { padding: 1rem; }",
      "solutionCode": "",
      "expectedConsoleOutput": [],
      "checks": [
        {
          "id": "chk-1",
          "description": "...",
          "type": "dom-selector",
          "target": "main h1"
        }
      ]
    },
    "exercises": [
      {
        "id": "htmlcss-m1-01-ex01",
        "number": 1,
        "title": "...",
        "difficulty": "iniciante",
        "kind": "code",
        "prompt": "...",
        "hint": "...",
        "starterFiles": { "html": "...", "css": "...", "code": "" },
        "solutionHtml": "...",
        "solutionCss": "...",
        "solutionCode": "",
        "checks": [{ "id": "ex-chk-1", "description": "...", "type": "code-includes", "target": "<main>" }]
      },
      {
        "id": "htmlcss-m1-01-ex02",
        "number": 2,
        "title": "...",
        "difficulty": "iniciante",
        "kind": "quiz",
        "prompt": "...",
        "hint": "...",
        "options": ["A", "B", "C", "D"],
        "correctOptionIndex": 1,
        "explanation": "..."
      }
    ]
  },
  "userState": {
    "status": "nao_iniciado",
    "challengePassed": false,
    "isBookmarked": false,
    "note": "",
    "updatedAt": null,
    "completedExerciseIds": ["htmlcss-m1-01-ex02"],
    "quizAnswers": {
      "htmlcss-m1-01-ex02": 1
    }
  },
  "navigation": {
    "prev": null,
    "next": { "id": "htmlcss-m1-02-...", "title": "..." }
  }
}
```
Retorna `404 NOT_FOUND` se a trilha ou `lessonId` não existir naquela trilha.

---

## 5. Exercícios

### `PUT /api/v1/exercises/:exerciseId/progress`
Registra ou atualiza a conclusão de um exercício (`code` ou `quiz`) em `exercise_progress`. Valida se `exerciseId` pertence a `lessonId` e `trackSlug` (`404 NOT_FOUND` caso contrário).

**Request Body:**
```json
{
  "trackSlug": "html-css",
  "lessonId": "htmlcss-m1-01-landmarks-aria",
  "completed": true,
  "selectedOption": 1
}
```
- `selectedOption`: inteiro opcional (`0..3`), usado principalmente em exercícios `kind: "quiz"`.

**Response `200`:**
```json
{
  "exerciseId": "htmlcss-m1-01-ex02",
  "lessonId": "htmlcss-m1-01-landmarks-aria",
  "trackSlug": "html-css",
  "completed": true,
  "selectedOption": 1,
  "updatedAt": "2026-12-16T12:10:00.000Z"
}
```

---

## 6. Projetos Práticos

### `GET /api/v1/projects`
Lista os 20 projetos práticos de todas as trilhas, com suporte a filtros opcionais:
- `?trackSlug=` (`html-css | javascript | typescript | nodejs | php`)
- `?difficulty=` (`iniciante | intermediario | avancado`)
- `?tech=` (busca case-insensitive em `technologies[]`)

**Response `200`:**
```json
{
  "projects": [
    {
      "id": "proj-html-css-01-landing",
      "slug": "landing-semantica-grid",
      "trackSlug": "html-css",
      "trackName": "HTML5 & CSS3",
      "title": "Landing Page Semântica com Grid & Container Queries",
      "tagline": "...",
      "difficulty": "iniciante",
      "estimatedHours": 3,
      "technologies": ["HTML5", "CSS3", "Container Queries"],
      "stepsCount": 5,
      "completedStepsCount": 2,
      "status": "em_andamento",
      "challengePassed": false,
      "updatedAt": "2026-12-16T12:15:00.000Z"
    }
  ]
}
```

### `GET /api/v1/tracks/:slug/projects/:projectId`
Retorna os detalhes completos de um projeto prático (`overviewMarkdown`, `learningOutcomes`, `steps`, `practice`, `references`) e o progresso salvo do usuário. Aceita `:projectId` como `project.id` (ou `project.slug` como fallback se desejado, recomendando `project.id`).

**Response `200`:**
```json
{
  "track": {
    "slug": "html-css",
    "name": "HTML5 & CSS3",
    "executionMode": "web-playground"
  },
  "project": {
    "id": "proj-html-css-01-landing",
    "slug": "landing-semantica-grid",
    "title": "...",
    "tagline": "...",
    "difficulty": "iniciante",
    "estimatedHours": 3,
    "technologies": ["HTML5", "CSS3", "Container Queries"],
    "overviewMarkdown": "...",
    "learningOutcomes": ["..."],
    "steps": [
      {
        "id": "step-1",
        "title": "Estrutura Semântica Base",
        "descriptionMarkdown": "...",
        "deliverable": "..."
      }
    ],
    "practice": {
      "mode": "web-html-css",
      "title": "...",
      "instructions": "...",
      "files": { "filename": "index.html", "html": "...", "css": "...", "code": "" },
      "solutionHtml": "...",
      "solutionCss": "...",
      "solutionCode": "",
      "expectedConsoleOutput": [],
      "checks": [...]
    },
    "references": [{ "title": "...", "url": "https://..." }]
  },
  "userState": {
    "status": "em_andamento",
    "completedStepIds": ["step-1"],
    "challengePassed": false,
    "updatedAt": "2026-12-16T12:15:00.000Z"
  }
}
```
Retorna `404 NOT_FOUND` se trilha ou projeto não existir.

### `PUT /api/v1/projects/:projectId/progress`
Cria ou atualiza o progresso de um projeto prático em `project_progress`. Valida se `projectId` pertence a `trackSlug`.

**Request Body:**
```json
{
  "trackSlug": "html-css",
  "status": "em_andamento",
  "completedStepIds": ["step-1", "step-2"],
  "challengePassed": false
}
```
- `completedStepIds`: array opcional de strings (quando omitido, preserva os passos atuais).
- `challengePassed`: booleano opcional (quando omitido, preserva o valor atual).

**Response `200`:**
```json
{
  "projectId": "proj-html-css-01-landing",
  "trackSlug": "html-css",
  "status": "em_andamento",
  "completedStepIds": ["step-1", "step-2"],
  "challengePassed": false,
  "updatedAt": "2026-12-16T12:20:00.000Z"
}
```

---

## 7. Busca Global

### `GET /api/v1/search?q=<term>&track=<optional_slug>`
Busca case-insensitive em aulas, **exercícios**, **projetos**, `cheatsheet`, `commonPitfalls` e `glossary`.
- Query `q`: string obrigatória (trim `min(1)`; retorna `400 VALIDATION_ERROR` se ausente/vazia).
- Query `track`: opcional (`TrackSlug`).

**Response `200`:**
```json
{
  "query": "grid",
  "results": [
    {
      "type": "lesson",
      "trackSlug": "html-css",
      "trackName": "HTML5 & CSS3",
      "title": "CSS Grid, Subgrid e Container Queries",
      "excerpt": "...trecho relevante...",
      "lessonId": "htmlcss-m3-02-grid-subgrid"
    },
    {
      "type": "exercise",
      "trackSlug": "html-css",
      "trackName": "HTML5 & CSS3",
      "title": "Exercício 4: Layout com repeat(auto-fit)",
      "excerpt": "...trecho relevante...",
      "lessonId": "htmlcss-m3-02-grid-subgrid"
    },
    {
      "type": "project",
      "trackSlug": "html-css",
      "trackName": "HTML5 & CSS3",
      "title": "Landing Page Semântica com Grid & Container Queries",
      "excerpt": "...trecho relevante...",
      "projectId": "proj-html-css-01-landing"
    }
  ]
}
```
Tipos possíveis de `results[].type`: `"lesson" | "exercise" | "project" | "cheatsheet" | "pitfall" | "glossary"`.

---

## 8. Progresso de Aulas

### `PUT /api/v1/progress/:lessonId`
Upsert em `lesson_progress`. Valida se `lessonId` pertence a `trackSlug` (`404 NOT_FOUND` caso contrário).

**Request Body:**
```json
{
  "trackSlug": "javascript",
  "status": "concluido",
  "challengePassed": true
}
```

**Response `200`:**
```json
{
  "lessonId": "js-m1-01-variaveis-tipos",
  "trackSlug": "javascript",
  "status": "concluido",
  "challengePassed": true,
  "updatedAt": "2026-12-16T12:25:00.000Z"
}
```

---

## 9. Anotações por Aula

### `GET /api/v1/notes`
Lista anotações salvas (query opcional `?trackSlug=`).

### `PUT /api/v1/notes/:lessonId`
Body `{ trackSlug, content }` -> upsert em `study_notes`. Retorna `{ lessonId, trackSlug, content, updatedAt }`.

---

## 10. Favoritos (Bookmarks)

### `POST /api/v1/bookmarks/:lessonId`
Body `{ trackSlug }` -> idempotente -> `{ lessonId, isBookmarked: true }`.

### `DELETE /api/v1/bookmarks/:lessonId`
Idempotente -> `{ lessonId, isBookmarked: false }`.

---

## 11. Caderno de Snippets (`/playground`)

### `GET /api/v1/snippets`
Query opcional `?trackSlug=`, ordenado por `isFavorite DESC, updatedAt DESC`. Retorna `{ snippets: [...] }`.

### `POST /api/v1/snippets`
Body `{ trackSlug, lessonId?, title, mode, htmlCode?, cssCode?, mainCode, isFavorite? }` (`mode` inclui `"web-html-css"`). Retorna `201 { snippet }`.

### `PUT /api/v1/snippets/:id`
Atualização parcial (`title?`, `mode?`, `htmlCode?`, `cssCode?`, `mainCode?`, `isFavorite?`). Retorna `200 { snippet }` ou `404 NOT_FOUND`.

### `DELETE /api/v1/snippets/:id`
Remove snippet. Retorna `200 { deleted: true, id }` ou `404 NOT_FOUND`.
