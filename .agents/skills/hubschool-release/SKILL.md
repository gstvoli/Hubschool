---
name: hubschool-release
description: >-
  Use this skill when finishing any validated change in Hubschool to run required
  backend/frontend checks, bump SemVer, update changelog and README, audit staged
  files, commit with Conventional Commits on main, and push to origin.
---

# Hubschool Release & Validation Workflow

Procedimento obrigatório ao finalizar alterações no Hubschool (Windows PowerShell usa `npm.cmd` e `;`).

## 1. Validação Obrigatória
Executar e confirmar 100% de aprovação antes de qualquer commit:

```powershell
cd backend; npm.cmd run validate:content; npm.cmd run build; npm.cmd test
cd frontend; npm.cmd run build; npm.cmd test
```

## 2. Versionamento SemVer e Documentação
- **PATCH (`v2.1.x`)**: correções, ajustes de UX, conteúdo ou docs.
- **MINOR (`v2.2.0`)**: novas funcionalidades maiores compatíveis (ex.: nova trilha/matéria).
- Atualizar `docs/changelog.md` com a nova versão, data, resumo das mudanças e resultados exatos dos testes/builds.
- Atualizar `README.md` se totais (trilhas, aulas, exercícios, projetos) ou recursos mudaram.

## 3. Auditoria de Segurança, Commit e Push
1. Conferir arquivos staged antes de commitar (proibido `.env`, `node_modules/`, `dist/`, `backend/data/*.db*`, `*.log`, `coverage/`):
   ```powershell
   git status
   git add -A
   git diff --cached --name-only
   ```
2. Commitar em `main` usando Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`):
   ```powershell
   git commit -m "feat: <resumo conciso>"
   ```
3. Enviar para o remoto (`https://github.com/gstvoli/Hubschool`):
   ```powershell
   git push origin main
   ```
