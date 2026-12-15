# Contrato de API REST — Hubschool

**Versão:** 1.0  
**Autor:** Arquiteto de Software (`@arquiteto`)  
**Base URL (dev):** `http://127.0.0.1:3001/api/v1` (ou via proxy Vite `/api/v1`)  
**Formato:** `application/json; charset=utf-8`

> Este documento é o contrato único entre `backend/` e `frontend/`. Alterações devem ser alinhadas com `@arquiteto` antes de modificar código.

---

## 1. Convenções Gerais

- **Chaves JSON:** `camelCase`.
- **Slugs válidos de trilha (`trackSlug`):** `"javascript" | "typescript" | "nodejs" | "php"`.
- **Status válidos de aula:** `"nao_iniciado" | "em_andamento" | "concluido"`.
- **Modos de prática:** `"web-js" | "web-ts" | "local-node" | "local-php"`.
- **Datas/Horas:** ISO-8601 UTC (`"2026-12-15T20:00:00.000Z"`).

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
| `404` | `NOT_FOUND` | Trilha, aula ou snippet não encontrado |
| `500` | `INTERNAL_ERROR` | Erro inesperado no servidor (sem vazar stacktrace) |

---

## 2. Saúde da API

### `GET /api/v1/health`

**Response `200`:**
```json
{
  "status": "ok",
  "tracksCount": 4,
  "lessonsCount": 32,
  "timestamp": "2026-12-15T20:00:00.000Z"
}
```

---

## 3. Dashboard

### `GET /api/v1/dashboard`
Retorna métricas agregadas, resumo das 4 trilhas ordenadas por `recommendedOrder`, progresso recente e aulas favoritadas.

**Response `200`:**
```json
{
  "totals": {
    "tracks": 4,
    "lessons": 32,
    "completedLessons": 5,
    "challengesPassed": 4,
    "savedSnippets": 2,
    "bookmarks": 3
  },
  "tracks": [
    {
      "slug": "javascript",
      "name": "JavaScript",
      "tagline": "A linguagem da Web e lógica assíncrona moderna",
      "versionFocus": "ES2024+ & Web APIs",
      "executionMode": "web-playground",
      "recommendedOrder": 1,
      "modulesCount": 4,
      "lessonsCount": 8,
      "completedLessons": 3,
      "challengesPassed": 2,
      "progressPercent": 38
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
      "updatedAt": "2026-12-15T19:45:00.000Z"
    }
  ],
  "bookmarkedLessons": [
    {
      "lessonId": "js-m2-01-closures-escopo",
      "lessonTitle": "Funções, Escopo Léxico e Closures",
      "trackSlug": "javascript",
      "trackName": "JavaScript",
      "createdAt": "2026-12-15T19:50:00.000Z"
    }
  ]
}
```

---

## 4. Trilhas e Aulas

### `GET /api/v1/tracks`
Lista todas as trilhas ordenadas por `recommendedOrder`.

**Response `200`:**
```json
{
  "tracks": [
    {
      "slug": "javascript",
      "name": "JavaScript",
      "tagline": "A linguagem da Web e lógica assíncrona moderna",
      "versionFocus": "ES2024+ & Web APIs",
      "executionMode": "web-playground",
      "recommendedOrder": 1,
      "modulesCount": 4,
      "lessonsCount": 8,
      "completedLessons": 0,
      "challengesPassed": 0,
      "progressPercent": 0
    }
  ]
}
```

### `GET /api/v1/tracks/:slug`
Retorna o Raio-X completo da trilha (`overview`, `roadmap`, `localSetupGuide`, `cheatsheet`, `commonPitfalls`, `glossary`), módulos com metadados de cada aula enriquecidos com o estado do usuário, e estatísticas agregadas.

**Response `200`:**
```json
{
  "track": {
    "slug": "javascript",
    "name": "JavaScript",
    "tagline": "...",
    "versionFocus": "ES2024+ & Web APIs",
    "executionMode": "web-playground",
    "recommendedOrder": 1,
    "overview": {
      "summary": "...",
      "howItWorks": "...",
      "useCases": ["..."],
      "whenNotToUse": ["..."],
      "prerequisites": ["..."],
      "ecosystem": {
        "packageManager": "npm",
        "officialDocsUrl": "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript",
        "keyTools": [{ "name": "Vite", "category": "Bundler", "description": "..." }]
      }
    },
    "roadmap": [{ "level": "iniciante", "title": "...", "milestones": ["..."] }],
    "localSetupGuide": {
      "windows": ["..."],
      "linuxMac": ["..."],
      "verifyCommand": "node -v",
      "ideRecommendations": ["VS Code"],
      "commonSetupErrors": [{ "problem": "...", "fix": "..." }]
    },
    "cheatsheet": [{ "category": "...", "items": [{ "label": "...", "snippet": "...", "note": "..." }] }],
    "commonPitfalls": [{ "title": "...", "badExample": "...", "goodExample": "...", "explanation": "..." }],
    "glossary": [{ "term": "...", "definition": "..." }],
    "modules": [
      {
        "id": "js-m1",
        "title": "Fundamentos e Tipos",
        "level": "iniciante",
        "description": "...",
        "lessons": [
          {
            "id": "js-m1-01-variaveis-tipos",
            "title": "...",
            "level": "iniciante",
            "estimatedMinutes": 20,
            "objectives": ["..."],
            "practiceMode": "web-js",
            "status": "nao_iniciado",
            "challengePassed": false,
            "isBookmarked": false
          }
        ]
      }
    ]
  },
  "stats": {
    "lessonsCount": 8,
    "completedLessons": 0,
    "challengesPassed": 0,
    "progressPercent": 0
  }
}
```
Retorna `404 NOT_FOUND` se `:slug` não existir.

### `GET /api/v1/tracks/:slug/lessons/:lessonId`
Retorna o conteúdo completo da aula (incluindo `contentMarkdown`, `keyTakeaways`, `practice` com `files`, `solutionCode`, `expectedConsoleOutput`, `checks` e `localLab` quando aplicável), estado salvo do usuário e navegação anterior/próxima dentro da trilha.

**Response `200`:**
```json
{
  "track": {
    "slug": "javascript",
    "name": "JavaScript",
    "executionMode": "web-playground"
  },
  "module": {
    "id": "js-m1",
    "title": "Fundamentos e Tipos"
  },
  "lesson": {
    "id": "js-m1-01-variaveis-tipos",
    "title": "...",
    "level": "iniciante",
    "estimatedMinutes": 20,
    "objectives": ["..."],
    "contentMarkdown": "# ...",
    "keyTakeaways": ["..."],
    "practice": {
      "mode": "web-js",
      "title": "...",
      "instructions": "...",
      "files": {
        "filename": "app.js",
        "html": "<div id=\"app\"></div>",
        "css": "body { font-family: sans-serif; }",
        "code": "console.log('olá');"
      },
      "solutionCode": "...",
      "expectedConsoleOutput": ["..."],
      "checks": [
        {
          "id": "chk-1",
          "description": "...",
          "type": "output-includes",
          "target": "..."
        }
      ]
    }
  },
  "userState": {
    "status": "nao_iniciado",
    "challengePassed": false,
    "isBookmarked": false,
    "note": "",
    "updatedAt": null
  },
  "navigation": {
    "prev": null,
    "next": { "id": "js-m1-02-...", "title": "..." }
  }
}
```
Retorna `404 NOT_FOUND` se a trilha ou `lessonId` não existir naquela trilha.

---

## 5. Busca Global

### `GET /api/v1/search?q=<term>&track=<optional_slug>`
Busca case-insensitive em aulas (`title`, `objectives`, `contentMarkdown`), itens de `cheatsheet`, `commonPitfalls` e `glossary`.
- Query `q`: string obrigatória (trim; se vazia, retorna `400 VALIDATION_ERROR` ou `results: []` conforme validação — recomendado `min(1)` quando `q` ausente/vazio retornar `400 VALIDATION_ERROR`).
- Query `track`: opcional, filtra por `TrackSlug`.

**Response `200`:**
```json
{
  "query": "event loop",
  "results": [
    {
      "type": "lesson",
      "trackSlug": "javascript",
      "trackName": "JavaScript",
      "title": "Event Loop, Microtasks e Macrotasks",
      "excerpt": "...trecho relevante...",
      "lessonId": "js-m4-01-event-loop"
    },
    {
      "type": "glossary",
      "trackSlug": "nodejs",
      "trackName": "Node.js",
      "title": "Event Loop",
      "excerpt": "Mecanismo da libuv..."
    }
  ]
}
```
O campo `lessonId` é incluído quando `type === "lesson"`.

---

## 6. Progresso de Estudo

### `PUT /api/v1/progress/:lessonId`
Cria ou atualiza (upsert) o progresso de uma aula na tabela `lesson_progress`. Valida se `lessonId` pertence à trilha `trackSlug` informada (`404 NOT_FOUND` caso contrário).

**Request Body:**
```json
{
  "trackSlug": "javascript",
  "status": "concluido",
  "challengePassed": true
}
```
- `trackSlug`: obrigatório (`"javascript" | "typescript" | "nodejs" | "php"`).
- `status`: obrigatório (`"nao_iniciado" | "em_andamento" | "concluido"`).
- `challengePassed`: booleano opcional (se omitido, preserva valor atual ou inicia como `false`).

**Response `200`:**
```json
{
  "lessonId": "js-m1-01-variaveis-tipos",
  "trackSlug": "javascript",
  "status": "concluido",
  "challengePassed": true,
  "updatedAt": "2026-12-15T20:10:00.000Z"
}
```

---

## 7. Anotações por Aula

### `GET /api/v1/notes`
Lista todas as anotações salvas (query opcional `?trackSlug=`).

**Response `200`:**
```json
{
  "notes": [
    {
      "lessonId": "js-m1-01-variaveis-tipos",
      "trackSlug": "javascript",
      "content": "Lembrar da diferença entre let e const.",
      "updatedAt": "2026-12-15T20:12:00.000Z"
    }
  ]
}
```

### `PUT /api/v1/notes/:lessonId`
Cria ou atualiza a anotação da aula (`study_notes`). Valida se `lessonId` pertence a `trackSlug`.

**Request Body:**
```json
{
  "trackSlug": "javascript",
  "content": "Anotação atualizada pelo aluno."
}
```

**Response `200`:**
```json
{
  "lessonId": "js-m1-01-variaveis-tipos",
  "trackSlug": "javascript",
  "content": "Anotação atualizada pelo aluno.",
  "updatedAt": "2026-12-15T20:15:00.000Z"
}
```

---

## 8. Favoritos (Bookmarks)

### `POST /api/v1/bookmarks/:lessonId`
Adiciona uma aula aos favoritos (`bookmarks`, idempotente). Valida se `lessonId` pertence a `trackSlug`.

**Request Body:**
```json
{
  "trackSlug": "javascript"
}
```

**Response `200`:**
```json
{
  "lessonId": "js-m1-01-variaveis-tipos",
  "isBookmarked": true
}
```

### `DELETE /api/v1/bookmarks/:lessonId`
Remove uma aula dos favoritos (idempotente).

**Response `200`:**
```json
{
  "lessonId": "js-m1-01-variaveis-tipos",
  "isBookmarked": false
}
```

---

## 9. Caderno de Snippets (`/playground`)

### `GET /api/v1/snippets`
Lista snippets salvos (query opcional `?trackSlug=`), ordenados por `isFavorite DESC, updatedAt DESC`.

**Response `200`:**
```json
{
  "snippets": [
    {
      "id": "c7a8f2c1-0000-4000-8000-000000000001",
      "trackSlug": "typescript",
      "lessonId": "ts-m1-01-tipos-base",
      "title": "União Discriminada de Resposta",
      "mode": "web-ts",
      "htmlCode": "<div id=\"app\"></div>",
      "cssCode": "",
      "mainCode": "type Result = { ok: true; data: string } | { ok: false; error: string };",
      "isFavorite": true,
      "createdAt": "2026-12-15T20:20:00.000Z",
      "updatedAt": "2026-12-15T20:20:00.000Z"
    }
  ]
}
```

### `POST /api/v1/snippets`
Salva um novo snippet em `saved_snippets`.

**Request Body:**
```json
{
  "trackSlug": "javascript",
  "lessonId": "js-m1-01-variaveis-tipos",
  "title": "Meu primeiro teste DOM",
  "mode": "web-js",
  "htmlCode": "<div id=\"app\"></div>",
  "cssCode": "",
  "mainCode": "document.getElementById('app').textContent = 'Olá!';",
  "isFavorite": false
}
```
- `lessonId`, `htmlCode`, `cssCode`, `isFavorite` são opcionais (`lessonId` default `null`, `htmlCode`/`cssCode` default `""`, `isFavorite` default `false`).

**Response `201`:**
```json
{
  "snippet": {
    "id": "...",
    "trackSlug": "javascript",
    "lessonId": "js-m1-01-variaveis-tipos",
    "title": "Meu primeiro teste DOM",
    "mode": "web-js",
    "htmlCode": "<div id=\"app\"></div>",
    "cssCode": "",
    "mainCode": "document.getElementById('app').textContent = 'Olá!';",
    "isFavorite": false,
    "createdAt": "2026-12-15T20:22:00.000Z",
    "updatedAt": "2026-12-15T20:22:00.000Z"
  }
}
```

### `PUT /api/v1/snippets/:id`
Atualiza título, código, modo ou favorito de um snippet existente.

**Request Body (campos parciais permitidos, ao menos 1 campo):**
```json
{
  "title": "Meu teste DOM v2",
  "mainCode": "console.log('atualizado');",
  "isFavorite": true
}
```

**Response `200`:**
```json
{
  "snippet": { "...": "..." }
}
```
Retorna `404 NOT_FOUND` se `:id` não existir.

### `DELETE /api/v1/snippets/:id`
Remove um snippet salvo.

**Response `200`:**
```json
{
  "deleted": true,
  "id": "..."
}
```
Retorna `404 NOT_FOUND` se `:id` não existir.
