# Contrato de API REST — Hubschool

**Versão:** 2.1  
**Autor:** Arquiteto de Software (`@arquiteto`)  
**Base URL (dev):** `http://127.0.0.1:3001/api/v1` (ou via proxy Vite `/api/v1`)  
**Formato:** `application/json; charset=utf-8`

> Este documento é o contrato único entre `backend/` e `frontend/`. Alterações devem ser alinhadas com `@arquiteto` antes de modificar código.

---

## 1. Convenções Gerais

- **Chaves JSON:** `camelCase`.
- **Slugs válidos de trilha (`trackSlug`):** `"html-css" | "javascript" | "typescript" | "nodejs" | "php" | "arquitetura-software"`.
- **Categorias válidas de trilha (`category`):** `"desenvolvimento" | "arquitetura"`.
- **Modos de execução (`executionMode`):** `"web-playground" | "local-lab" | "architecture-studio"`.
- **Modos de prática (`mode`):** `"web-html-css" | "web-js" | "web-ts" | "local-node" | "local-php" | "arch-case"`.
- **Status válidos de aula e projeto:** `"nao_iniciado" | "em_andamento" | "concluido"`.
- **Datas/Horas:** ISO-8601 UTC (`"2026-12-16T18:00:00.000Z"`).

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
  "tracksCount": 6,
  "lessonsCount": 58,
  "exercisesCount": 660,
  "projectsCount": 24,
  "timestamp": "2026-12-16T18:00:00.000Z"
}
```

---

## 3. Dashboard

### `GET /api/v1/dashboard`
Retorna métricas agregadas (aulas, desafios, exercícios, projetos, snippets, favoritos), resumo das 6 trilhas ordenadas por `recommendedOrder` (cada uma com `category`), progresso recente e aulas favoritadas.

**Response `200`:**
```json
{
  "totals": {
    "tracks": 6,
    "lessons": 58,
    "completedLessons": 5,
    "challengesPassed": 4,
    "exercises": 660,
    "completedExercises": 18,
    "projects": 24,
    "completedProjects": 1,
    "savedSnippets": 2,
    "bookmarks": 3
  },
  "tracks": [
    {
      "slug": "html-css",
      "name": "HTML5 & CSS3",
      "category": "desenvolvimento",
      "tagline": "Estrutura semântica, layout moderno e acessibilidade",
      "versionFocus": "HTML5 Semântico & CSS3 Moderno",
      "executionMode": "web-playground",
      "recommendedOrder": 1,
      "modulesCount": 4,
      "lessonsCount": 8,
      "completedLessons": 2,
      "challengesPassed": 1,
      "exercisesCount": 92,
      "completedExercises": 12,
      "projectsCount": 4,
      "completedProjects": 0,
      "progressPercent": 25
    },
    {
      "slug": "arquitetura-software",
      "name": "Arquitetura de Software",
      "category": "arquitetura",
      "tagline": "Trade-offs, SOLID, Clean/Hexagonal, DDD e Sistemas Distribuídos",
      "versionFocus": "C4, SOLID, Clean/Hexagonal, DDD & Sistemas Distribuídos",
      "executionMode": "architecture-studio",
      "recommendedOrder": 6,
      "modulesCount": 4,
      "lessonsCount": 10,
      "completedLessons": 0,
      "challengesPassed": 0,
      "exercisesCount": 110,
      "completedExercises": 0,
      "projectsCount": 4,
      "completedProjects": 0,
      "progressPercent": 0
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
Lista todas as 6 trilhas ordenadas por `recommendedOrder`, expondo `category` (`"desenvolvimento" | "arquitetura"`), `executionMode` e contadores de módulos, aulas, exercícios e projetos.

**Response `200`:**
```json
{
  "tracks": [
    {
      "slug": "arquitetura-software",
      "name": "Arquitetura de Software",
      "category": "arquitetura",
      "tagline": "...",
      "versionFocus": "C4, SOLID, Clean/Hexagonal, DDD & Sistemas Distribuídos",
      "executionMode": "architecture-studio",
      "recommendedOrder": 6,
      "modulesCount": 4,
      "lessonsCount": 10,
      "completedLessons": 0,
      "challengesPassed": 0,
      "exercisesCount": 110,
      "completedExercises": 0,
      "projectsCount": 4,
      "completedProjects": 0,
      "progressPercent": 0
    }
  ]
}
```

### `GET /api/v1/tracks/:slug`
Retorna o Raio-X completo da trilha (`category`, `overview` incluindo `officialReferences`, `roadmap`, `localSetupGuide`, `cheatsheet`, `commonPitfalls`, `glossary`), `modules` com metadados das aulas (`exercisesCount`, `completedExercisesCount`), `projects` (os 4 projetos da trilha com progresso) e `stats`.

**Response `200`:**
```json
{
  "track": {
    "slug": "arquitetura-software",
    "name": "Arquitetura de Software",
    "category": "arquitetura",
    "tagline": "...",
    "versionFocus": "C4, SOLID, Clean/Hexagonal, DDD & Sistemas Distribuídos",
    "executionMode": "architecture-studio",
    "recommendedOrder": 6,
    "overview": {
      "summary": "...",
      "howItWorks": "...",
      "useCases": ["..."],
      "whenNotToUse": ["..."],
      "prerequisites": ["..."],
      "ecosystem": {
        "packageManager": "npm / composer / structurizr",
        "officialDocsUrl": "https://martinfowler.com/architecture/",
        "keyTools": [{ "name": "C4 Model", "category": "Modelagem", "description": "..." }]
      },
      "officialReferences": [
        { "title": "Martin Fowler — Software Architecture", "url": "https://martinfowler.com/architecture/" }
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
        "id": "arch-m1",
        "title": "Fundamentos, Qualidade, SOLID e Padrões GoF",
        "level": "iniciante",
        "description": "...",
        "lessons": [
          {
            "id": "arch-m1-01-fundamentos-qualidade-c4-adr",
            "title": "...",
            "level": "iniciante",
            "estimatedMinutes": 30,
            "objectives": ["..."],
            "practiceMode": "arch-case",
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
        "id": "proj-arch-01-monolito-modular-ports-adapters",
        "slug": "monolito-modular-ports-adapters",
        "title": "...",
        "tagline": "...",
        "difficulty": "intermediario",
        "estimatedHours": 4,
        "technologies": ["TypeScript", "Node.js", "Clean Architecture", "C4 Model"],
        "stepsCount": 5,
        "completedStepsCount": 0,
        "status": "nao_iniciado",
        "challengePassed": false
      }
    ]
  },
  "stats": {
    "lessonsCount": 10,
    "completedLessons": 0,
    "challengesPassed": 0,
    "exercisesCount": 110,
    "completedExercises": 0,
    "projectsCount": 4,
    "completedProjects": 0,
    "progressPercent": 0
  }
}
```
Retorna `404 NOT_FOUND` se `:slug` não existir.

### `GET /api/v1/tracks/:slug/lessons/:lessonId`
Retorna o conteúdo completo da aula (`track` com `category` e `executionMode`, `contentMarkdown`, `keyTakeaways`, `references`, `practice`, `exercises`), estado salvo do usuário (`completedExerciseIds` e `quizAnswers`) e navegação anterior/próxima.

**Response `200`:**
```json
{
  "track": {
    "slug": "arquitetura-software",
    "name": "Arquitetura de Software",
    "category": "arquitetura",
    "executionMode": "architecture-studio"
  },
  "module": {
    "id": "arch-m1",
    "title": "Fundamentos, Qualidade, SOLID e Padrões GoF"
  },
  "lesson": {
    "id": "arch-m1-01-fundamentos-qualidade-c4-adr",
    "title": "...",
    "level": "iniciante",
    "estimatedMinutes": 30,
    "objectives": ["..."],
    "contentMarkdown": "# ...",
    "keyTakeaways": ["..."],
    "references": [
      { "title": "C4 Model", "url": "https://c4model.com/" }
    ],
    "practice": {
      "mode": "arch-case",
      "title": "...",
      "instructions": "...",
      "files": {
        "filename": "adr-estudo-caso.md",
        "code": "# ADR-001: ..."
      },
      "solutionCode": "# ADR-001: ...",
      "expectedConsoleOutput": [],
      "checks": [
        {
          "id": "chk-1",
          "description": "Define Contexto, Decisão e Consequências",
          "type": "code-includes",
          "target": "## Decisão"
        }
      ]
    },
    "exercises": [
      {
        "id": "arch-m1-01-ex01",
        "number": 1,
        "title": "...",
        "difficulty": "iniciante",
        "kind": "quiz",
        "prompt": "...",
        "hint": "...",
        "options": ["A", "B", "C", "D"],
        "correctOptionIndex": 2,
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
    "completedExerciseIds": [],
    "quizAnswers": {}
  },
  "navigation": {
    "prev": null,
    "next": { "id": "arch-m1-02-solid-acoplamento-coesao", "title": "..." }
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
  "trackSlug": "arquitetura-software",
  "lessonId": "arch-m1-01-fundamentos-qualidade-c4-adr",
  "completed": true,
  "selectedOption": 2
}
```

**Response `200`:**
```json
{
  "exerciseId": "arch-m1-01-ex01",
  "lessonId": "arch-m1-01-fundamentos-qualidade-c4-adr",
  "trackSlug": "arquitetura-software",
  "completed": true,
  "selectedOption": 2,
  "updatedAt": "2026-12-16T18:10:00.000Z"
}
```

---

## 6. Projetos Práticos

### `GET /api/v1/projects`
Lista os 24 projetos práticos de todas as trilhas, com filtros opcionais:
- `?trackSlug=` (`html-css | javascript | typescript | nodejs | php | arquitetura-software`)
- `?difficulty=` (`iniciante | intermediario | avancado`)
- `?tech=` (busca case-insensitive em `technologies[]`)

**Response `200`:**
```json
{
  "projects": [
    {
      "id": "proj-arch-01-monolito-modular-ports-adapters",
      "slug": "monolito-modular-ports-adapters",
      "trackSlug": "arquitetura-software",
      "trackName": "Arquitetura de Software",
      "category": "arquitetura",
      "title": "...",
      "tagline": "...",
      "difficulty": "intermediario",
      "estimatedHours": 4,
      "technologies": ["TypeScript", "Clean Architecture", "C4 Model"],
      "stepsCount": 5,
      "completedStepsCount": 0,
      "status": "nao_iniciado",
      "challengePassed": false,
      "updatedAt": null
    }
  ]
}
```

### `GET /api/v1/tracks/:slug/projects/:projectId`
Retorna os detalhes completos de um projeto prático (`track` com `category` e `executionMode`, `project` com `overviewMarkdown`, `learningOutcomes`, `steps`, `practice`, `references`) e `userState`.

**Response `200`:**
```json
{
  "track": {
    "slug": "arquitetura-software",
    "name": "Arquitetura de Software",
    "category": "arquitetura",
    "executionMode": "architecture-studio"
  },
  "project": {
    "id": "proj-arch-01-monolito-modular-ports-adapters",
    "slug": "monolito-modular-ports-adapters",
    "title": "...",
    "tagline": "...",
    "difficulty": "intermediario",
    "estimatedHours": 4,
    "technologies": ["TypeScript", "Clean Architecture", "C4 Model"],
    "overviewMarkdown": "...",
    "learningOutcomes": ["..."],
    "steps": [
      {
        "id": "step-1",
        "title": "Definir Bounded Contexts e Diagrama C4",
        "descriptionMarkdown": "...",
        "deliverable": "..."
      }
    ],
    "practice": {
      "mode": "arch-case",
      "title": "...",
      "instructions": "...",
      "files": { "filename": "adr-monolito-modular.md", "code": "..." },
      "solutionCode": "...",
      "expectedConsoleOutput": [],
      "checks": [...]
    },
    "references": [{ "title": "...", "url": "https://..." }]
  },
  "userState": {
    "status": "nao_iniciado",
    "completedStepIds": [],
    "challengePassed": false,
    "updatedAt": null
  }
}
```
Retorna `404 NOT_FOUND` se trilha ou projeto não existir.

### `PUT /api/v1/projects/:projectId/progress`
Upsert em `project_progress`. Valida se `projectId` pertence a `trackSlug`.

**Request Body:**
```json
{
  "trackSlug": "arquitetura-software",
  "status": "em_andamento",
  "completedStepIds": ["step-1"],
  "challengePassed": false
}
```

**Response `200`:**
```json
{
  "projectId": "proj-arch-01-monolito-modular-ports-adapters",
  "trackSlug": "arquitetura-software",
  "status": "em_andamento",
  "completedStepIds": ["step-1"],
  "challengePassed": false,
  "updatedAt": "2026-12-16T18:20:00.000Z"
}
```

---

## 7. Busca Global

### `GET /api/v1/search?q=<term>&track=<optional_slug>`
Busca case-insensitive em aulas, exercícios, projetos, `cheatsheet`, `commonPitfalls` e `glossary` (aceita `track=arquitetura-software`).
Tipos possíveis de `results[].type`: `"lesson" | "exercise" | "project" | "cheatsheet" | "pitfall" | "glossary"`.

---

## 8. Progresso de Aulas

### `PUT /api/v1/progress/:lessonId`
Body `{ trackSlug, status, challengePassed? }` -> upsert em `lesson_progress` (aceita `trackSlug: "arquitetura-software"`).

---

## 9. Anotações por Aula

### `GET /api/v1/notes`
Lista anotações salvas (query opcional `?trackSlug=`).

### `PUT /api/v1/notes/:lessonId`
Body `{ trackSlug, content }` -> upsert em `study_notes`.

---

## 10. Favoritos (Bookmarks)

### `POST /api/v1/bookmarks/:lessonId`
Body `{ trackSlug }` -> idempotente -> `{ lessonId, isBookmarked: true }`.

### `DELETE /api/v1/bookmarks/:lessonId`
Idempotente -> `{ lessonId, isBookmarked: false }`.

---

## 11. Caderno de Snippets (`/playground`)

### `GET /api/v1/snippets`
Query opcional `?trackSlug=`, ordenado por `isFavorite DESC, updatedAt DESC`.

### `POST /api/v1/snippets`
Body `{ trackSlug, lessonId?, title, mode, htmlCode?, cssCode?, mainCode, isFavorite? }` (`trackSlug` inclui `"arquitetura-software"`, `mode` inclui `"arch-case"`). Retorna `201 { snippet }`.

### `PUT /api/v1/snippets/:id`
Atualização parcial (`title?`, `mode?`, `htmlCode?`, `cssCode?`, `mainCode?`, `isFavorite?`). Retorna `200 { snippet }` ou `404 NOT_FOUND`.

### `DELETE /api/v1/snippets/:id`
Remove snippet. Retorna `200 { deleted: true, id }` ou `404 NOT_FOUND`.
