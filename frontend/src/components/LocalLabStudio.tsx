import { useEffect, useMemo, useState } from 'react';
import {
  BookmarkPlus,
  CheckCircle2,
  Code2,
  Download,
  Eye,
  ShieldCheck,
  Terminal,
  XCircle,
} from 'lucide-react';
import type {
  LocalLabInfo,
  PracticeCheck,
  PracticeMode,
  TrackSlug,
} from '../types/hubschool';
import {
  evaluatePracticeChecks,
  type PracticeEvaluationSummary,
} from '../utils/practiceChecks';
import { buildLocalLabCommands } from '../utils/localLabCommands';
import { CopyButton } from './CopyButton';

interface LocalLabStudioProps {
  mode: 'local-node' | 'local-php' | 'local-python';
  trackSlug: TrackSlug;
  lessonId?: string;
  title?: string;
  instructions?: string;
  filename: string;
  initialCode: string;
  solutionCode?: string;
  expectedConsoleOutput?: string[];
  checks?: PracticeCheck[];
  localLab?: LocalLabInfo;
  onChallengePassed?: () => Promise<void> | void;
  onSaveSnippet?: (payload: {
    title: string;
    mode: PracticeMode;
    htmlCode: string;
    cssCode: string;
    mainCode: string;
  }) => Promise<void>;
}

export function LocalLabStudio({
  mode,
  title,
  instructions,
  filename,
  initialCode,
  solutionCode,
  expectedConsoleOutput = [],
  checks = [],
  localLab,
  onChallengePassed,
  onSaveSnippet,
}: LocalLabStudioProps) {
  const [subTab, setSubTab] = useState<'editor' | 'guide'>('editor');
  const [code, setCode] = useState(initialCode);
  const [evaluation, setEvaluation] = useState<PracticeEvaluationSummary | null>(null);
  const [challengeSavedMsg, setChallengeSavedMsg] = useState<string | null>(null);

  const [showSaveForm, setShowSaveForm] = useState(false);
  const [snippetTitle, setSnippetTitle] = useState(title || filename);
  const [savingSnippet, setSavingSnippet] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  useEffect(() => {
    setCode(initialCode);
    setSnippetTitle(title || filename);
    setEvaluation(null);
    setChallengeSavedMsg(null);
    setSaveFeedback(null);
    setSubTab('editor');
  }, [initialCode, filename, mode, title]);

  const defaultRunCommand =
    localLab?.runCommand ||
    (mode === 'local-php'
      ? `php ${filename}`
      : mode === 'local-python'
        ? `python ${filename}`
        : `node ${filename}`);

  const dynamicCommands = useMemo(
    () =>
      buildLocalLabCommands({
        filename,
        code,
        runCommand: defaultRunCommand,
      }),
    [filename, code, defaultRunCommand]
  );

  async function handleVerifyCode() {
    const summary = evaluatePracticeChecks({
      checks,
      code,
      consoleLines: [],
    });
    setEvaluation(summary);

    if (summary.allPassed && onChallengePassed) {
      try {
        await onChallengePassed();
        setChallengeSavedMsg('Código aprovado e progresso salvo!');
      } catch {
        setChallengeSavedMsg('Código aprovado localmente (erro ao salvar no servidor).');
      }
    } else {
      setChallengeSavedMsg(null);
    }
  }

  function handleRestoreExample() {
    setCode(initialCode);
    setEvaluation(null);
    setChallengeSavedMsg(null);
  }

  function handleShowSolution() {
    if (!solutionCode) return;
    setCode(solutionCode);
    setEvaluation(null);
    setChallengeSavedMsg(null);
  }

  function handleDownloadFile() {
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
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
        htmlCode: '',
        cssCode: '',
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

  return (
    <div className="flex flex-col gap-4">
      {(title || instructions) && (
        <div className="card p-4 bg-emerald-50/40 border-emerald-200/70">
          {title && <h3 className="text-sm font-bold text-slate-900">{title}</h3>}
          {instructions && (
            <p className="mt-1 text-xs leading-relaxed text-slate-700">{instructions}</p>
          )}
        </div>
      )}

      {/* Sub-navigation between Editor and PC Local Lab Guide */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'editor'}
          onClick={() => setSubTab('editor')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors border ${
            subTab === 'editor'
              ? 'hs-nav-link-active border-transparent'
              : 'hs-nav-link border-slate-200'
          }`}
        >
          <Code2 className="h-3.5 w-3.5" />
          Editor & Verificação
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'guide'}
          onClick={() => setSubTab('guide')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors border ${
            subTab === 'guide'
              ? 'hs-nav-link-active border-transparent'
              : 'hs-nav-link border-slate-200'
          }`}
        >
          <Terminal className="h-3.5 w-3.5" />
          Guia Prático para Rodar no PC
        </button>
      </div>

      {subTab === 'editor' ? (
        <>
          <div className="card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2">
              <span className="rounded-md bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-800 ring-1 ring-slate-200">
                {filename}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {checks.length > 0 && (
                  <button
                    type="button"
                    onClick={handleVerifyCode}
                    className="btn btn-emerald btn-sm"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verificar Código do Desafio
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleDownloadFile}
                  className="btn btn-secondary btn-sm"
                >
                  <Download className="h-3.5 w-3.5" />
                  Baixar Arquivo
                </button>
              </div>
            </div>

            <div className="bg-slate-950 p-3">
              <textarea
                aria-label={`Editor ${filename}`}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
                rows={14}
                className="w-full resize-y bg-transparent font-mono text-xs leading-relaxed text-slate-100 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-3 py-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleRestoreExample}
                  className="btn btn-ghost btn-sm"
                >
                  Restaurar Exemplo
                </button>
                {solutionCode && (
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

          {checks.length > 0 && (
            <div className="card p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wide text-slate-600">
                  Verificação Estática do Desafio
                </h4>
                {challengeSavedMsg && (
                  <span className="text-xs font-semibold text-emerald-700">
                    {challengeSavedMsg}
                  </span>
                )}
              </div>
              <ul className="space-y-1.5">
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
            <div className="card p-4">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Saída Esperada no Terminal
              </h4>
              <pre className="mt-2 rounded-lg bg-slate-950 p-3 font-mono text-xs text-emerald-300 overflow-x-auto">
                {expectedConsoleOutput.join('\n')}
              </pre>
            </div>
          )}
        </>
      ) : (
        <div className="space-y-4">
          {localLab?.prerequisites && localLab.prerequisites.length > 0 && (
            <div className="card p-4">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Pré-requisitos no seu computador
              </h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-700">
                {localLab.prerequisites.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="card p-4 space-y-3">
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                Comandos 1-Clique com seu código atual do editor
              </h4>
              <p className="text-xs text-slate-600">
                Qualquer alteração feita no editor acima é embutida automaticamente nos comandos abaixo.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  Windows PowerShell
                </span>
                <CopyButton text={dynamicCommands.powerShell} label="Copiar PowerShell" />
              </div>
              <pre
                aria-label="Comando PowerShell gerado"
                className="overflow-x-auto rounded-lg bg-slate-950 p-3 font-mono text-xs text-sky-300"
              >
                {dynamicCommands.powerShell}
              </pre>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  Linux / macOS / Git Bash
                </span>
                <CopyButton text={dynamicCommands.bash} label="Copiar Bash" />
              </div>
              <pre
                aria-label="Comando Bash gerado"
                className="overflow-x-auto rounded-lg bg-slate-950 p-3 font-mono text-xs text-emerald-300"
              >
                {dynamicCommands.bash}
              </pre>
            </div>
          </div>

          {localLab?.howToVerifyLocally && localLab.howToVerifyLocally.length > 0 && (
            <div className="card p-4">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Como validar localmente
              </h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-700">
                {localLab.howToVerifyLocally.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {localLab?.troubleshooting && localLab.troubleshooting.length > 0 && (
            <div className="card p-4">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Resolução de Problemas Comuns
              </h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-700">
                {localLab.troubleshooting.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
