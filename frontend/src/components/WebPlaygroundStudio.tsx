import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  CheckCircle2,
  Eye,
  Play,
  RotateCcw,
  ShieldCheck,
  Terminal,
  XCircle,
} from 'lucide-react';
import type { PracticeCheck, PracticeMode, TrackSlug } from '../types/hubschool';
import { transpileTypeScript } from '../utils/tsTranspiler';
import {
  buildSandboxSrcDoc,
  MAX_SANDBOX_CONSOLE_MESSAGES,
  type SandboxConsoleEntry,
  type SandboxConsoleLevel,
} from '../utils/sandboxRunner';
import {
  evaluatePracticeChecks,
  type PracticeEvaluationSummary,
} from '../utils/practiceChecks';

interface WebPlaygroundStudioProps {
  mode: 'web-html-css' | 'web-js' | 'web-ts';
  trackSlug: TrackSlug;
  lessonId?: string;
  title?: string;
  instructions?: string;
  filename: string;
  initialCode: string;
  initialHtml?: string;
  initialCss?: string;
  solutionHtml?: string;
  solutionCss?: string;
  solutionCode?: string;
  expectedConsoleOutput?: string[];
  checks?: PracticeCheck[];
  onChallengePassed?: () => Promise<void> | void;
  onSaveSnippet?: (payload: {
    title: string;
    mode: PracticeMode;
    htmlCode: string;
    cssCode: string;
    mainCode: string;
  }) => Promise<void>;
}

type EditorTab = 'main' | 'html' | 'css' | 'transpiled';

export function WebPlaygroundStudio({
  mode,
  title,
  instructions,
  filename,
  initialCode,
  initialHtml = '',
  initialCss = '',
  solutionHtml,
  solutionCss,
  solutionCode,
  expectedConsoleOutput = [],
  checks = [],
  onChallengePassed,
  onSaveSnippet,
}: WebPlaygroundStudioProps) {
  const defaultTab: EditorTab = mode === 'web-html-css' ? 'html' : 'main';
  const [activeTab, setActiveTab] = useState<EditorTab>(defaultTab);
  const [code, setCode] = useState(initialCode);
  const [htmlCode, setHtmlCode] = useState(initialHtml);
  const [cssCode, setCssCode] = useState(initialCss);

  const [sandboxKey, setSandboxKey] = useState(1);
  const [runId, setRunId] = useState(1);
  const [srcDoc, setSrcDoc] = useState('');
  const [consoleEntries, setConsoleEntries] = useState<SandboxConsoleEntry[]>([]);
  const [isTruncated, setIsTruncated] = useState(false);
  const [domResults, setDomResults] = useState<Record<string, boolean>>({});
  const [evaluation, setEvaluation] = useState<PracticeEvaluationSummary | null>(null);
  const [challengeSavedMsg, setChallengeSavedMsg] = useState<string | null>(null);

  const [showSaveForm, setShowSaveForm] = useState(false);
  const [snippetTitle, setSnippetTitle] = useState(title || filename);
  const [savingSnippet, setSavingSnippet] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const activeRunIdRef = useRef(runId);
  activeRunIdRef.current = runId;

  const consoleLinesRef = useRef<string[]>([]);
  const domResultsRef = useRef<Record<string, boolean>>({});
  const verifyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const tsResult = useMemo(() => {
    if (mode !== 'web-ts') return null;
    return transpileTypeScript(code);
  }, [mode, code]);

  const domSelectors = useMemo(
    () => checks.filter((c) => c.type === 'dom-selector').map((c) => c.target),
    [checks]
  );

  function executeCode(nextCode = code, nextHtml = htmlCode, nextCss = cssCode) {
    const executableJs =
      mode === 'web-ts' ? transpileTypeScript(nextCode).jsCode : nextCode;
    const nextRunId = activeRunIdRef.current + 1;
    activeRunIdRef.current = nextRunId;
    consoleLinesRef.current = [];
    domResultsRef.current = {};

    setRunId(nextRunId);
    setConsoleEntries([]);
    setIsTruncated(false);
    setDomResults({});

    const nextDoc = buildSandboxSrcDoc({
      runId: nextRunId,
      html: nextHtml,
      css: nextCss,
      jsCode: executableJs,
      domSelectors,
    });
    setSrcDoc(nextDoc);
  }

  useEffect(() => {
    setCode(initialCode);
    setHtmlCode(initialHtml);
    setCssCode(initialCss);
    setSnippetTitle(title || filename);
    setEvaluation(null);
    setChallengeSavedMsg(null);
    setSaveFeedback(null);
    setActiveTab(mode === 'web-html-css' ? 'html' : 'main');
    executeCode(initialCode, initialHtml, initialCss);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCode, initialHtml, initialCss, filename, mode, title]);

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      const data = event.data as
        | {
            source?: string;
            runId?: number;
            type?: string;
            level?: SandboxConsoleLevel;
            text?: string;
            results?: Record<string, boolean>;
          }
        | undefined;

      if (!data || data.source !== 'hubschool-sandbox') return;
      if (data.runId !== activeRunIdRef.current) return;

      if (data.type === 'console' && typeof data.text === 'string') {
        const level: SandboxConsoleLevel = data.level ?? 'log';
        const text = data.text;
        consoleLinesRef.current = [...consoleLinesRef.current, text].slice(
          0,
          MAX_SANDBOX_CONSOLE_MESSAGES
        );
        setConsoleEntries((prev) => {
          if (prev.length >= MAX_SANDBOX_CONSOLE_MESSAGES) return prev;
          return [
            ...prev,
            {
              id: `${data.runId}-${prev.length}-${Math.random().toString(36).slice(2, 7)}`,
              level,
              text,
            },
          ];
        });
      } else if (data.type === 'truncated') {
        setIsTruncated(true);
      } else if (data.type === 'dom-check-results' && data.results) {
        domResultsRef.current = data.results;
        setDomResults(data.results);
      }
    }

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      if (verifyTimerRef.current) clearTimeout(verifyTimerRef.current);
    };
  }, []);

  function handleResetSandbox() {
    if (verifyTimerRef.current) clearTimeout(verifyTimerRef.current);
    consoleLinesRef.current = [];
    domResultsRef.current = {};
    setConsoleEntries([]);
    setIsTruncated(false);
    setDomResults({});
    setEvaluation(null);
    setSandboxKey((prev) => prev + 1);
    executeCode(code, htmlCode, cssCode);
  }

  async function finalizeVerification(
    targetCode: string,
    targetHtml: string,
    targetCss: string
  ) {
    const combinedCode = [targetHtml, targetCss, targetCode].join('\n');
    const summary = evaluatePracticeChecks({
      checks,
      code: combinedCode,
      consoleLines: consoleLinesRef.current,
      domResults: domResultsRef.current,
    });
    setEvaluation(summary);

    if (summary.allPassed && onChallengePassed) {
      try {
        await onChallengePassed();
        setChallengeSavedMsg('Desafio aprovado e progresso salvo!');
      } catch {
        setChallengeSavedMsg('Desafio aprovado localmente (erro ao sincronizar com servidor).');
      }
    } else {
      setChallengeSavedMsg(null);
    }
  }

  function handleVerifyChallenge() {
    if (verifyTimerRef.current) clearTimeout(verifyTimerRef.current);
    setChallengeSavedMsg(null);
    const snapshotCode = code;
    const snapshotHtml = htmlCode;
    const snapshotCss = cssCode;
    executeCode(snapshotCode, snapshotHtml, snapshotCss);
    verifyTimerRef.current = setTimeout(() => {
      void finalizeVerification(snapshotCode, snapshotHtml, snapshotCss);
    }, 220);
  }

  function handleRestoreExample() {
    setCode(initialCode);
    setHtmlCode(initialHtml);
    setCssCode(initialCss);
    setEvaluation(null);
    setChallengeSavedMsg(null);
    executeCode(initialCode, initialHtml, initialCss);
  }

  const hasSolution = Boolean(solutionHtml || solutionCss || solutionCode);

  function handleShowSolution() {
    if (!hasSolution) return;
    const nextHtml = solutionHtml ?? htmlCode;
    const nextCss = solutionCss ?? cssCode;
    const nextCode = solutionCode ?? code;
    setHtmlCode(nextHtml);
    setCssCode(nextCss);
    setCode(nextCode);
    setActiveTab(mode === 'web-html-css' ? 'html' : 'main');
    setEvaluation(null);
    setChallengeSavedMsg(null);
    executeCode(nextCode, nextHtml, nextCss);
  }

  async function handleSaveSnippetSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!onSaveSnippet || !snippetTitle.trim()) return;
    setSavingSnippet(true);
    setSaveFeedback(null);
    try {
      await onSaveSnippet({
        title: snippetTitle.trim(),
        mode,
        htmlCode,
        cssCode,
        mainCode: code,
      });
      setSaveFeedback('Salvo no Caderno!');
      setShowSaveForm(false);
    } catch {
      setSaveFeedback('Erro ao salvar snippet.');
    } finally {
      setSavingSnippet(false);
    }
  }

  const consoleLevelClass: Record<SandboxConsoleLevel, string> = {
    log: 'text-slate-100',
    info: 'text-sky-300',
    warn: 'text-amber-300',
    error: 'text-rose-400',
  };

  const mainTabLabel =
    mode === 'web-ts'
      ? `TypeScript (${filename})`
      : mode === 'web-html-css'
        ? 'JS (Opcional)'
        : `JavaScript (${filename})`;

  return (
    <div className="flex flex-col gap-4">
      {(title || instructions) && (
        <div className="card p-4 bg-slate-50/70">
          {title && <h3 className="text-sm font-bold text-slate-900">{title}</h3>}
          {instructions && (
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{instructions}</p>
          )}
        </div>
      )}

      {/* Editor Tabs & Toolbar */}
      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2">
          <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Arquivos do editor">
            {mode === 'web-html-css' ? (
              <>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'html'}
                  onClick={() => setActiveTab('html')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    activeTab === 'html'
                      ? 'bg-white text-brand-700 shadow-sm ring-1 ring-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  HTML ({filename})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'css'}
                  onClick={() => setActiveTab('css')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    activeTab === 'css'
                      ? 'bg-white text-brand-700 shadow-sm ring-1 ring-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  CSS
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'main'}
                  onClick={() => setActiveTab('main')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    activeTab === 'main'
                      ? 'bg-white text-brand-700 shadow-sm ring-1 ring-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {mainTabLabel}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'main'}
                  onClick={() => setActiveTab('main')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    activeTab === 'main'
                      ? 'bg-white text-brand-700 shadow-sm ring-1 ring-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {mainTabLabel}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'html'}
                  onClick={() => setActiveTab('html')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    activeTab === 'html'
                      ? 'bg-white text-brand-700 shadow-sm ring-1 ring-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  HTML
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'css'}
                  onClick={() => setActiveTab('css')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    activeTab === 'css'
                      ? 'bg-white text-brand-700 shadow-sm ring-1 ring-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  CSS
                </button>
                {mode === 'web-ts' && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'transpiled'}
                    onClick={() => setActiveTab('transpiled')}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      activeTab === 'transpiled'
                        ? 'bg-white text-brand-700 shadow-sm ring-1 ring-slate-200'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    JS Transpilado
                  </button>
                )}
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => executeCode()}
              className="btn btn-primary btn-sm"
            >
              <Play className="h-3.5 w-3.5" />
              Executar
            </button>
            <button
              type="button"
              onClick={handleResetSandbox}
              className="btn btn-secondary btn-sm"
              title="Recria o iframe e encerra timers/loops"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Resetar Sandbox
            </button>
            {checks.length > 0 && (
              <button
                type="button"
                onClick={handleVerifyChallenge}
                className="btn btn-emerald btn-sm"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Verificar Desafio
              </button>
            )}
          </div>
        </div>

        {/* Code Area */}
        <div className="hs-editor-shell bg-slate-950 p-3">
          {activeTab === 'main' && (
            <textarea
              aria-label={mode === 'web-ts' ? 'Editor TypeScript' : 'Editor JavaScript'}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              rows={12}
              className="w-full resize-y bg-transparent font-mono text-xs leading-relaxed focus:outline-none"
            />
          )}
          {activeTab === 'html' && (
            <textarea
              aria-label="Editor HTML"
              value={htmlCode}
              onChange={(e) => setHtmlCode(e.target.value)}
              spellCheck={false}
              rows={12}
              className="w-full resize-y bg-transparent font-mono text-xs leading-relaxed focus:outline-none"
            />
          )}
          {activeTab === 'css' && (
            <textarea
              aria-label="Editor CSS"
              value={cssCode}
              onChange={(e) => setCssCode(e.target.value)}
              spellCheck={false}
              rows={12}
              className="w-full resize-y bg-transparent font-mono text-xs leading-relaxed focus:outline-none"
            />
          )}
          {activeTab === 'transpiled' && mode === 'web-ts' && (
            <pre
              aria-label="Código JavaScript transpilado"
              className="min-h-[14rem] max-h-80 overflow-auto font-mono text-xs leading-relaxed text-emerald-300"
            >
              <code>{tsResult?.jsCode || '// Nenhum código para transpilar.'}</code>
            </pre>
          )}
        </div>

        {/* Secondary Actions Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-3 py-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleRestoreExample}
              className="btn btn-ghost btn-sm"
            >
              Restaurar Exemplo
            </button>
            {hasSolution && (
              <button
                type="button"
                onClick={handleShowSolution}
                className="btn btn-ghost btn-sm text-amber-700 hover:bg-amber-50"
              >
                <Eye className="h-3.5 w-3.5" />
                Ver Solução
              </button>
            )}
          </div>

          {onSaveSnippet && (
            <div className="flex items-center gap-2">
              {saveFeedback && (
                <span className="text-xs font-medium text-emerald-700">{saveFeedback}</span>
              )}
              <button
                type="button"
                onClick={() => setShowSaveForm((prev) => !prev)}
                className="btn btn-secondary btn-sm"
              >
                <BookmarkPlus className="h-3.5 w-3.5" />
                Salvar no Caderno
              </button>
            </div>
          )}
        </div>

        {showSaveForm && onSaveSnippet && (
          <form
            onSubmit={handleSaveSnippetSubmit}
            className="hs-animate-expand-in flex flex-wrap items-center gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2"
          >
            <input
              type="text"
              value={snippetTitle}
              onChange={(e) => setSnippetTitle(e.target.value)}
              placeholder="Título do snippet"
              aria-label="Título do snippet"
              className="input max-w-xs py-1 text-xs"
              required
            />
            <button type="submit" disabled={savingSnippet} className="btn btn-primary btn-sm">
              {savingSnippet ? 'Salvando...' : 'Confirmar'}
            </button>
          </form>
        )}
      </div>

      {/* TypeScript Diagnostics */}
      {mode === 'web-ts' && tsResult && (
        <div className="card p-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Diagnósticos TypeScript (ES2022)
            </h4>
            {tsResult.diagnostics.length === 0 ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Sem erros de sintaxe
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-700">
                <AlertTriangle className="h-3.5 w-3.5" />
                {tsResult.diagnostics.length} diagnóstico(s)
              </span>
            )}
          </div>
          {tsResult.diagnostics.length > 0 && (
            <ul className="mt-2 space-y-1.5">
              {tsResult.diagnostics.map((d, idx) => (
                <li
                  key={`${d.code}-${idx}`}
                  className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 font-mono text-xs text-rose-800"
                >
                  {d.line !== null ? `Linha ${d.line}:${d.column} — ` : ''}
                  [TS{d.code}] {d.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Sandboxed Preview & Console */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2">
            <span className="text-xs font-semibold text-slate-700">
              Preview Isolado (Sandbox)
            </span>
            <span className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">
              sandbox=&quot;allow-scripts&quot;
            </span>
          </div>
          <iframe
            key={sandboxKey}
            title="Preview Sandbox"
            sandbox="allow-scripts"
            srcDoc={srcDoc}
            className="hs-preview-iframe h-60 w-full"
            style={{ backgroundColor: '#ffffff' }}
          />
        </div>

        <div className="card overflow-hidden flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-3 py-2 text-slate-200">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
              <Terminal className="h-3.5 w-3.5 text-emerald-400" />
              Console ({consoleEntries.length}/{MAX_SANDBOX_CONSOLE_MESSAGES})
            </span>
            {Object.keys(domResults).length > 0 && (
              <span className="text-[11px] text-slate-400">
                DOM verificado ({Object.values(domResults).filter(Boolean).length}/
                {Object.keys(domResults).length})
              </span>
            )}
          </div>
          <div
            aria-label="Saída do console"
            className="h-60 flex-1 overflow-y-auto bg-slate-950 p-3 font-mono text-xs space-y-1"
          >
            {isTruncated && (
              <div className="rounded bg-amber-950/70 px-2 py-1 text-amber-300 border border-amber-700/50">
                Limite de {MAX_SANDBOX_CONSOLE_MESSAGES} mensagens atingido. Use Resetar Sandbox se houver loop.
              </div>
            )}
            {consoleEntries.length === 0 ? (
              <p className="text-slate-500">Nenhuma saída no console ainda.</p>
            ) : (
              consoleEntries.map((entry) => (
                <div
                  key={entry.id}
                  className={`whitespace-pre-wrap break-words ${consoleLevelClass[entry.level]}`}
                >
                  <span className="mr-1.5 text-slate-500">[{entry.level}]</span>
                  {entry.text}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Verification & Expected Output */}
      {(checks.length > 0 || expectedConsoleOutput.length > 0) && (
        <div className="card p-4 space-y-3">
          {checks.length > 0 && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wide text-slate-600">
                  Critérios do Desafio
                </h4>
                {challengeSavedMsg && (
                  <span className="text-xs font-semibold text-emerald-700">
                    {challengeSavedMsg}
                  </span>
                )}
              </div>
              <ul className="mt-2 space-y-1.5">
                {checks.map((check) => {
                  const res = evaluation?.results.find((r) => r.id === check.id);
                  return (
                    <li
                      key={check.id}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                        res
                          ? res.passed
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                            : 'border-rose-200 bg-rose-50 text-rose-900'
                          : 'border-slate-200 bg-slate-50 text-slate-700'
                      }`}
                    >
                      <span>{check.description}</span>
                      {res &&
                        (res.passed ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                            <CheckCircle2 className="h-4 w-4" />
                            Passou
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-semibold text-rose-700">
                            <XCircle className="h-4 w-4" />
                            Pendente
                          </span>
                        ))}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {expectedConsoleOutput.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Saída Esperada
              </h4>
              <pre className="mt-1.5 rounded-lg bg-slate-900 p-2.5 font-mono text-xs text-slate-200 overflow-x-auto">
                {expectedConsoleOutput.join('\n')}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
