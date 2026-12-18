---
name: obsidian-memory
description: >-
  Use this skill to read and update the persistent Obsidian project memory for
  Hubschool (stored in Projetos/Hubschool/ of the obsidian-anotacoes vault) via
  the obsidian-hubschool MCP server, loading index.md first and writing session
  logs to agent-logs/.
---

# Hubschool — Memória Persistente no Obsidian

Memória de longo prazo do projeto armazenada no repositório `https://github.com/gstvoli/obsidian-anotacoes` sob a pasta isolada `Projetos/Hubschool/` e exposta ao Antigravity via servidor MCP **`obsidian-hubschool`**.

## 1. Quando Consultar (Leitura Seletiva)
- **Sempre começar por `index.md`** (MOC) para descobrir quais notas abrir — nunca carregar todas as notas de uma vez.
- Abrir sob demanda:
  - `visao-geral.md` — visão rápida de stack, métricas e invariantes.
  - `adrs.md` — decisões arquiteturais consolidadas (`ADR-001+`).
  - `sessoes-e-erros.md` — bugs resolvidos e armadilhas de ambiente (PowerShell, SQLite, temas, conteúdo).
  - `reutilizavel.md` — comandos PowerShell, skills e templates de prompt.
  - `agent-logs/` — histórico recente de sessões concluídas por agentes.

## 2. Regras de Escrita Segura
1. **Sem sobrescrita destrutiva:** nunca apagar ou sobrescrever notas curadas manualmente pelo usuário sem instrução explícita.
2. **Logs de sessão isolados:** ao concluir uma entrega relevante no Hubschool, criar um arquivo em `agent-logs/YYYY-MM-DD-<slug-curto>.md` seguindo o template de `agent-logs/README.md` e adicionar wikilink `[[YYYY-MM-DD-<slug-curto>]]` no final de `agent-logs/README.md`.
3. **Decisões e armadilhas:**
   - Nova decisão arquitetural relevante -> acrescentar `ADR-XXX` em `adrs.md`.
   - Novo bug recorrente ou armadilha resolvida -> acrescentar item curto (causa + solução) em `sessoes-e-erros.md`.
   - Nova versão/trilha -> atualizar tabela de métricas em `visao-geral.md` e `atualizado_em` no frontmatter.
4. **Fonte de verdade:** código e contratos oficiais continuam no repositório `Hubschool` (`AGENTS.md`, `docs/`, `backend/`, `frontend/`, `content/`).

## 3. Setup em Outro PC
1. Clonar `https://github.com/gstvoli/obsidian-anotacoes` (ex.: `C:\Users\<usuario>\Documents\Obsidian\Anotações`).
2. Instalar o servidor MCP filesystem globalmente:
   ```powershell
   npm.cmd install -g @modelcontextprotocol/server-filesystem
   ```
3. Configurar `~/.gemini/config/mcp_config.json` com o servidor `obsidian-hubschool` apontando para o caminho local de `Projetos/Hubschool`:
   ```json
   {
     "mcpServers": {
       "obsidian-hubschool": {
         "command": "node",
         "args": [
           "<npm-root-g>\\@modelcontextprotocol\\server-filesystem\\dist\\index.js",
           "<caminho-do-vault>\\Projetos\\Hubschool"
         ]
       }
     }
   }
   ```
4. Sincronizar alterações via plugin `obsidian-git` no Obsidian ou `git commit` + `git push` no repositório `obsidian-anotacoes`.
