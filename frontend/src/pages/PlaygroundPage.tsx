import { useCallback, useEffect, useState } from 'react';
import { Code2, Plus, Star, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import type { PracticeMode, SavedSnippet, TrackSlug } from '../types/hubschool';
import { WebPlaygroundStudio } from '../components/WebPlaygroundStudio';
import { LocalLabStudio } from '../components/LocalLabStudio';
import { ArchitectureCaseStudio } from '../components/ArchitectureCaseStudio';

interface ModeTemplate {
  mode: PracticeMode;
  label: string;
  trackSlug: TrackSlug;
  filename: string;
  html: string;
  css: string;
  code: string;
  runCommand?: string;
}

const MODE_TEMPLATES: Record<PracticeMode, ModeTemplate> = {
  'web-html-css': {
    mode: 'web-html-css',
    label: 'HTML5 & CSS3 (Web)',
    trackSlug: 'html-css',
    filename: 'index.html',
    html: `<main class="card-demo">\n  <h1>HTML5 Semântico & CSS Grid</h1>\n  <p>Edite o HTML e o CSS ao lado para testar layouts modernos.</p>\n</main>`,
    css: `.card-demo {\n  display: grid;\n  gap: 8px;\n  padding: 16px;\n  border-radius: 12px;\n  background: linear-gradient(135deg, #eef2ff, #ecfeff);\n  color: #1e293b;\n}`,
    code: '',
  },
  'web-js': {
    mode: 'web-js',
    label: 'JavaScript (Web)',
    trackSlug: 'javascript',
    filename: 'app.js',
    html: '<div id="app" class="box">Aguardando execução...</div>',
    css: '.box { padding: 12px; border-radius: 8px; background: #eef2ff; color: #312e81; font-weight: 600; }',
    code: `const app = document.getElementById('app');\nif (app) {\n  app.textContent = 'Olá do Playground JS!';\n}\nconsole.log('JavaScript pronto!');`,
  },
  'web-ts': {
    mode: 'web-ts',
    label: 'TypeScript (Web)',
    trackSlug: 'typescript',
    filename: 'main.ts',
    html: '<div id="output"></div>',
    css: '#output { padding: 12px; border-radius: 8px; background: #ecfeff; color: #164e63; }',
    code: `interface Curso {\n  nome: string;\n  nivel: 'iniciante' | 'intermediario' | 'avancado';\n}\n\nconst curso: Curso = { nome: 'Hubschool TS', nivel: 'iniciante' };\nconst el = document.getElementById('output');\nif (el) el.textContent = \`\${curso.nome} (\${curso.nivel})\`;\nconsole.log('Transpilado:', curso);`,
  },
  'local-node': {
    mode: 'local-node',
    label: 'Node.js (Lab PC)',
    trackSlug: 'nodejs',
    filename: 'experimento.mjs',
    html: '',
    css: '',
    code: `import os from 'node:os';\n\nconsole.log('Node:', process.version);\nconsole.log('Plataforma:', os.platform());`,
    runCommand: 'node experimento.mjs',
  },
  'local-php': {
    mode: 'local-php',
    label: 'PHP (Lab PC)',
    trackSlug: 'php',
    filename: 'experimento.php',
    html: '',
    css: '',
    code: `<?php\ndeclare(strict_types=1);\n\n$versao = PHP_VERSION;\necho "PHP ativo: {$versao}\\n";`,
    runCommand: 'php experimento.php',
  },
  'local-python': {
    mode: 'local-python',
    label: 'Python (Lab PC)',
    trackSlug: 'python',
    filename: 'experimento.py',
    html: '',
    css: '',
    code: `import sys\n\nprint(f"Python ativo: {sys.version.split()[0]}")`,
    runCommand: 'python experimento.py',
  },
  'arch-case': {
    mode: 'arch-case',
    label: 'Estudo de Caso / ADR',
    trackSlug: 'arquitetura-software',
    filename: 'adr-001.md',
    html: '',
    css: '',
    code: `# ADR-001: Escolha de Estilo Arquitetural\n\n## Contexto\nDescreva o problema de negócio, restrições e atributos de qualidade.\n\n## Decisão\nAdotar Monólito Modular com fronteiras explícitas por Bounded Context.\n\n## Consequências\n- Positivas: deploy único e refatoração segura.\n- Trade-offs: exige disciplina de acoplamento entre módulos.`,
  },
};

export function PlaygroundPage() {
  const [selectedMode, setSelectedMode] = useState<PracticeMode>('web-html-css');
  const [activeSnippet, setActiveSnippet] = useState<SavedSnippet | null>(null);
  const [snippets, setSnippets] = useState<SavedSnippet[]>([]);
  const [filterTrack, setFilterTrack] = useState<TrackSlug | ''>('');
  const [loadingSnippets, setLoadingSnippets] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSnippets = useCallback(async () => {
    setLoadingSnippets(true);
    try {
      const res = await api.getSnippets(filterTrack || undefined);
      setSnippets(res.snippets);
      setError(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar snippets.');
    } finally {
      setLoadingSnippets(false);
    }
  }, [filterTrack]);

  useEffect(() => {
    void loadSnippets();
  }, [loadSnippets]);

  function handleSelectMode(mode: PracticeMode) {
    setActiveSnippet(null);
    setSelectedMode(mode);
  }

  function handleLoadSnippet(snippet: SavedSnippet) {
    setSelectedMode(snippet.mode);
    setActiveSnippet(snippet);
  }

  async function handleToggleFavorite(snippet: SavedSnippet) {
    try {
      await api.updateSnippet(snippet.id, { isFavorite: !snippet.isFavorite });
      await loadSnippets();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao favoritar snippet.');
    }
  }

  async function handleDeleteSnippet(id: string) {
    try {
      await api.deleteSnippet(id);
      if (activeSnippet?.id === id) {
        setActiveSnippet(null);
      }
      await loadSnippets();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao remover snippet.');
    }
  }

  const template = MODE_TEMPLATES[selectedMode];
  const currentCode = activeSnippet ? activeSnippet.mainCode : template.code;
  const currentHtml = activeSnippet ? activeSnippet.htmlCode : template.html;
  const currentCss = activeSnippet ? activeSnippet.cssCode : template.css;
  const currentTitle = activeSnippet ? activeSnippet.title : `Novo ${template.label}`;

  async function handleSaveSnippet(payload: {
    title: string;
    mode: PracticeMode;
    htmlCode: string;
    cssCode: string;
    mainCode: string;
  }) {
    if (activeSnippet && payload.title === activeSnippet.title) {
      const res = await api.updateSnippet(activeSnippet.id, {
        mode: payload.mode,
        htmlCode: payload.htmlCode,
        cssCode: payload.cssCode,
        mainCode: payload.mainCode,
      });
      setActiveSnippet(res.snippet);
    } else {
      const res = await api.createSnippet({
        trackSlug: MODE_TEMPLATES[payload.mode].trackSlug,
        lessonId: activeSnippet?.lessonId ?? null,
        ...payload,
      });
      setActiveSnippet(res.snippet);
    }
    await loadSnippets();
  }

  const isWebMode =
    selectedMode === 'web-html-css' ||
    selectedMode === 'web-js' ||
    selectedMode === 'web-ts';

  return (
    <div className="space-y-6">
      <section className="card p-5">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Code2 className="h-5 w-5 text-brand-600" />
              <h1 className="text-xl font-bold text-slate-900">
                Playground Livre & Caderno de Snippets
              </h1>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Experimente códigos em HTML/CSS/JS/TS no navegador ou gere scripts locais para Node.js e PHP, salvando seus favoritos no SQLite.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Modo do playground">
            {(Object.keys(MODE_TEMPLATES) as PracticeMode[]).map((modeKey) => {
              const item = MODE_TEMPLATES[modeKey];
              const isSelected = selectedMode === modeKey;
              return (
                <button
                  key={modeKey}
                  type="button"
                  onClick={() => handleSelectMode(modeKey)}
                  className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Saved Snippets Sidebar */}
        <aside className="lg:col-span-4 space-y-4" aria-label="Caderno de snippets salvos">
          <div className="card p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900">Caderno de Snippets</h2>
              <button
                type="button"
                onClick={() => setActiveSnippet(null)}
                className="btn btn-ghost btn-sm"
              >
                <Plus className="h-3.5 w-3.5" />
                Novo
              </button>
            </div>

            <div>
              <label htmlFor="snippet-track-filter" className="label">
                Filtrar por trilha
              </label>
              <select
                id="snippet-track-filter"
                value={filterTrack}
                onChange={(e) => setFilterTrack(e.target.value as TrackSlug | '')}
                className="input text-xs"
              >
                <option value="">Todas as trilhas</option>
                <option value="html-css">HTML5 & CSS3</option>
                <option value="javascript">JavaScript</option>
                <option value="typescript">TypeScript</option>
                <option value="nodejs">Node.js</option>
                <option value="php">PHP</option>
                <option value="python">Python</option>
                <option value="arquitetura-software">Arquitetura de Software</option>
              </select>
            </div>

            {error && (
              <p className="rounded-lg bg-rose-50 p-2 text-xs text-rose-700">{error}</p>
            )}

            {loadingSnippets ? (
              <p className="text-xs text-slate-500">Carregando snippets...</p>
            ) : snippets.length === 0 ? (
              <p className="text-xs text-slate-500">
                Nenhum snippet salvo ainda. Use &quot;Salvar no Caderno&quot; no editor ao lado.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {snippets.map((snippet) => {
                  const isActive = activeSnippet?.id === snippet.id;
                  return (
                    <li
                      key={snippet.id}
                      className={`py-2.5 flex items-start justify-between gap-2 rounded-lg px-2 ${
                        isActive ? 'bg-brand-50' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleLoadSnippet(snippet)}
                        className="text-left flex-1 min-w-0"
                      >
                        <span className="block truncate text-xs font-semibold text-slate-900 hover:text-brand-700">
                          {snippet.title}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {snippet.trackSlug} • {snippet.mode}
                        </span>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleFavorite(snippet)}
                          aria-label={
                            snippet.isFavorite
                              ? `Remover favorito de ${snippet.title}`
                              : `Favoritar ${snippet.title}`
                          }
                          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-amber-500"
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${
                              snippet.isFavorite ? 'fill-amber-400 text-amber-500' : ''
                            }`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSnippet(snippet.id)}
                          aria-label={`Excluir snippet ${snippet.title}`}
                          className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>

        {/* Active Studio */}
        <section className="lg:col-span-8">
          {selectedMode === 'arch-case' ? (
            <ArchitectureCaseStudio
              key={`${selectedMode}-${activeSnippet?.id ?? 'template'}`}
              trackSlug={template.trackSlug}
              title={currentTitle}
              filename={template.filename}
              initialCode={currentCode}
              defaultTab="case"
              onSaveSnippet={handleSaveSnippet}
            />
          ) : isWebMode ? (
            <WebPlaygroundStudio
              key={`${selectedMode}-${activeSnippet?.id ?? 'template'}`}
              mode={selectedMode as 'web-html-css' | 'web-js' | 'web-ts'}
              trackSlug={template.trackSlug}
              title={currentTitle}
              filename={template.filename}
              initialCode={currentCode}
              initialHtml={currentHtml}
              initialCss={currentCss}
              onSaveSnippet={handleSaveSnippet}
            />
          ) : (
            <LocalLabStudio
              key={`${selectedMode}-${activeSnippet?.id ?? 'template'}`}
              mode={selectedMode as 'local-node' | 'local-php' | 'local-python'}
              trackSlug={template.trackSlug}
              title={currentTitle}
              filename={template.filename}
              initialCode={currentCode}
              localLab={{
                prerequisites: [
                  selectedMode === 'local-node'
                    ? 'Node.js 22+ instalado no PC'
                    : selectedMode === 'local-python'
                      ? 'Python 3.12+ instalado no PC'
                      : 'PHP 8.3+ instalado no PC',
                ],
                quickCreatePowerShell: '',
                quickCreateBash: '',
                runCommand: template.runCommand ?? '',
                howToVerifyLocally: ['Execute o comando no terminal e confira a saída exibida.'],
                troubleshooting: ['Confirme se o executável está no PATH do sistema.'],
              }}
              onSaveSnippet={handleSaveSnippet}
            />
          )}
        </section>
      </div>
    </div>
  );
}
