import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookmarkPlus,
  CheckCircle2,
  Compass,
  Download,
  Eye,
  FileText,
  HelpCircle,
  ListChecks,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type {
  LessonExercise,
  PracticeCheck,
  PracticeMode,
  TrackSlug,
} from '../types/hubschool';
import {
  evaluatePracticeChecks,
  type PracticeEvaluationSummary,
} from '../utils/practiceChecks';
import { LevelBadge } from './StatusBadge';

interface ArchitectureCaseStudioProps {
  trackSlug: TrackSlug;
  title?: string;
  instructions?: string;
  filename: string;
  initialCode: string;
  solutionCode?: string;
  checks?: PracticeCheck[];
  exercises?: LessonExercise[];
  completedExerciseIds?: string[];
  quizAnswers?: Record<string, number>;
  defaultTab?: 'quiz' | 'case';
  requestedTab?: { tab: 'quiz' | 'case'; nonce: number };
  headerAction?: React.ReactNode;
  onSubmitQuiz?: (
    exercise: LessonExercise,
    selectedOption: number,
    isCorrect: boolean
  ) => Promise<void> | void;
  onCompleteCodeExercise?: (exercise: LessonExercise) => Promise<void> | void;
  onChallengePassed?: () => Promise<void> | void;
  onSaveSnippet?: (payload: {
    title: string;
    mode: PracticeMode;
    htmlCode: string;
    cssCode: string;
    mainCode: string;
  }) => Promise<void>;
}

type QuizFilter = 'all' | 'pending' | 'completed';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function ArchitectureCaseStudio({
  title,
  instructions,
  filename,
  initialCode,
  solutionCode,
  checks = [],
  exercises = [],
  completedExerciseIds = [],
  quizAnswers = {},
  defaultTab,
  requestedTab,
  headerAction,
  onSubmitQuiz,
  onCompleteCodeExercise,
  onChallengePassed,
  onSaveSnippet,
}: ArchitectureCaseStudioProps) {
  const initialActiveTab: 'quiz' | 'case' =
    defaultTab ?? (exercises.length > 0 ? 'quiz' : 'case');

  const [activeTab, setActiveTab] = useState<'quiz' | 'case'>(initialActiveTab);
  const [quizFilter, setQuizFilter] = useState<QuizFilter>('all');
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [draftSelections, setDraftSelections] = useState<Record<string, number>>(quizAnswers);
  const [quizFeedback, setQuizFeedback] = useState<
    Record<string, { correct: boolean; message: string }>
  >({});
  const [submittingQuizId, setSubmittingQuizId] = useState<string | null>(null);

  const [activeCodeExercise, setActiveCodeExercise] = useState<LessonExercise | null>(null);

  const effectiveFilename = activeCodeExercise?.starterFiles?.filename ?? filename;
  const effectiveInitialCode = activeCodeExercise?.starterFiles?.code ?? initialCode;
  const effectiveSolutionCode = activeCodeExercise?.solutionCode ?? solutionCode;
  const effectiveChecks = activeCodeExercise?.checks ?? checks;

  const [code, setCode] = useState(effectiveInitialCode);
  const [evaluation, setEvaluation] = useState<PracticeEvaluationSummary | null>(null);
  const [challengeSavedMsg, setChallengeSavedMsg] = useState<string | null>(null);

  const [showSaveForm, setShowSaveForm] = useState(false);
  const [snippetTitle, setSnippetTitle] = useState(title || filename);
  const [savingSnippet, setSavingSnippet] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  useEffect(() => {
    setDraftSelections(quizAnswers);
  }, [quizAnswers]);

  useEffect(() => {
    setCode(effectiveInitialCode);
    setEvaluation(null);
    setChallengeSavedMsg(null);
  }, [effectiveInitialCode]);

  useEffect(() => {
    setActiveTab(defaultTab ?? (exercises.length > 0 ? 'quiz' : 'case'));
    setActiveCodeExercise(null);
    setQuizFilter('all');
    setOpenHints({});
    setQuizFeedback({});
    setSnippetTitle(title || filename);
    setSaveFeedback(null);
  }, [defaultTab, exercises.length, filename, title]);

  useEffect(() => {
    if (requestedTab) {
      setActiveTab(requestedTab.tab);
    }
  }, [requestedTab]);

  const completedCount = useMemo(
    () => exercises.filter((ex) => completedExerciseIds.includes(ex.id)).length,
    [exercises, completedExerciseIds]
  );

  const filteredExercises = useMemo(() => {
    return exercises.filter((ex) => {
      const done = completedExerciseIds.includes(ex.id);
      if (quizFilter === 'pending') return !done;
      if (quizFilter === 'completed') return done;
      return true;
    });
  }, [exercises, completedExerciseIds, quizFilter]);

  async function handleConfirmQuiz(exercise: LessonExercise) {
    const selected = draftSelections[exercise.id];
    if (typeof selected !== 'number') return;

    const isCorrect = selected === exercise.correctOptionIndex;
    setQuizFeedback((prev) => ({
      ...prev,
      [exercise.id]: {
        correct: isCorrect,
        message: isCorrect
          ? exercise.explanation || 'Resposta correta! Trade-off validado.'
          : `Alternativa incorreta. ${exercise.explanation || 'Revise os critérios arquiteturais e tente novamente.'}`,
      },
    }));

    if (onSubmitQuiz) {
      setSubmittingQuizId(exercise.id);
      try {
        await onSubmitQuiz(exercise, selected, isCorrect);
      } finally {
        setSubmittingQuizId(null);
      }
    }
  }

  async function handleValidateCase() {
    const summary = evaluatePracticeChecks({
      checks: effectiveChecks,
      code,
      consoleLines: [],
    });
    setEvaluation(summary);

    if (summary.allPassed) {
      try {
        if (activeCodeExercise && onCompleteCodeExercise) {
          await onCompleteCodeExercise(activeCodeExercise);
          setChallengeSavedMsg('Exercício de estudo de caso aprovado e salvo!');
        } else if (onChallengePassed) {
          await onChallengePassed();
          setChallengeSavedMsg('Estudo de caso validado e progresso salvo!');
        } else {
          setChallengeSavedMsg('Todos os critérios foram atendidos!');
        }
      } catch {
        setChallengeSavedMsg('Validado localmente (erro ao sincronizar com servidor).');
      }
    } else {
      setChallengeSavedMsg(null);
    }
  }

  function handleRestoreModel() {
    setCode(effectiveInitialCode);
    setEvaluation(null);
    setChallengeSavedMsg(null);
  }

  function handleShowRecommendedSolution() {
    if (!effectiveSolutionCode) return;
    setCode(effectiveSolutionCode);
    setEvaluation(null);
    setChallengeSavedMsg(null);
  }

  function handleDownloadFile() {
    const blob = new Blob([code], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = effectiveFilename;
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
        mode: 'arch-case',
        htmlCode: '',
        cssCode: '',
        mainCode: code,
      });
      setSaveFeedback('Salvo no Caderno!');
      setShowSaveForm(false);
    } catch {
      setSaveFeedback('Erro ao salvar no Caderno.');
    } finally {
      setSavingSnippet(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {(title || instructions) && (
        <div
          className="card p-4"
          style={{
            backgroundColor: 'var(--hs-surface-alt)',
            borderColor: 'var(--hs-border)',
          }}
        >
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4" style={{ color: 'var(--hs-accent)' }} />
            {title && (
              <h3 className="text-sm font-bold" style={{ color: 'var(--hs-text)' }}>
                {title}
              </h3>
            )}
          </div>
          {instructions && (
            <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--hs-text-muted)' }}>
              {instructions}
            </p>
          )}
        </div>
      )}

      {/* Abas do Estúdio de Arquitetura */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b pb-2"
        style={{ borderColor: 'var(--hs-border)' }}
      >
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Modos do estúdio de arquitetura"
        >
          {exercises.length > 0 && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'quiz'}
              onClick={() => setActiveTab('quiz')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'quiz' ? 'hs-nav-link-active' : 'hs-nav-link'
              }`}
              style={{
                borderColor: activeTab === 'quiz' ? 'var(--hs-accent)' : 'var(--hs-border)',
              }}
            >
              <ListChecks className="h-3.5 w-3.5" />
              Questões de Múltipla Escolha ({completedCount}/{exercises.length})
            </button>
          )}

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'case'}
            onClick={() => setActiveTab('case')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === 'case' ? 'hs-nav-link-active' : 'hs-nav-link'
            }`}
            style={{
              borderColor: activeTab === 'case' ? 'var(--hs-accent)' : 'var(--hs-border)',
            }}
          >
            <FileText className="h-3.5 w-3.5" />
            Estudo de Caso &amp; ADR Prático
          </button>
        </div>

        {headerAction && <div className="shrink-0">{headerAction}</div>}
      </div>

      {activeTab === 'quiz' && exercises.length > 0 ? (
        <div className="space-y-4">
          {/* Barra de filtro e progresso */}
          <div className="card flex flex-wrap items-center justify-between gap-3 p-3">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar questões">
              {(
                [
                  { id: 'all', label: `Todas (${exercises.length})` },
                  {
                    id: 'pending',
                    label: `Pendentes (${exercises.length - completedCount})`,
                  },
                  { id: 'completed', label: `Concluídas (${completedCount})` },
                ] as const
              ).map((f) => {
                const selected = quizFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setQuizFilter(f.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                      selected ? 'hs-nav-link-active' : 'hs-nav-link'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            <span className="text-xs font-semibold" style={{ color: 'var(--hs-accent)' }}>
              {completedCount}/{exercises.length} concluídas
            </span>
          </div>

          {filteredExercises.length === 0 ? (
            <div className="card p-6 text-center text-xs" style={{ color: 'var(--hs-text-muted)' }}>
              Nenhuma questão neste filtro.
            </div>
          ) : (
            <ul className="space-y-3">
              {filteredExercises.map((ex) => {
                const isDone = completedExerciseIds.includes(ex.id);
                const hintOpen = Boolean(openHints[ex.id]);
                const selectedOpt = draftSelections[ex.id];
                const savedOpt = quizAnswers[ex.id];
                const feedback =
                  quizFeedback[ex.id] ??
                  (isDone && typeof savedOpt === 'number' && ex.explanation
                    ? { correct: true, message: ex.explanation }
                    : undefined);

                return (
                  <li
                    key={ex.id}
                    className="card p-4 space-y-3"
                    style={{
                      borderColor: isDone ? 'rgba(16, 185, 129, 0.45)' : 'var(--hs-border)',
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="rounded px-2 py-0.5 text-[11px] font-bold"
                          style={{
                            backgroundColor: 'var(--hs-surface-alt)',
                            color: 'var(--hs-text)',
                          }}
                        >
                          Questão #{ex.number}
                        </span>
                        <span
                          className="rounded px-2 py-0.5 text-[11px] font-semibold"
                          style={{
                            backgroundColor: 'var(--hs-accent-soft)',
                            color: 'var(--hs-accent)',
                          }}
                        >
                          {ex.kind === 'quiz' ? 'Múltipla Escolha' : 'Estudo de Caso'}
                        </span>
                        <LevelBadge level={ex.difficulty} />
                      </div>

                      {isDone && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Concluída
                        </span>
                      )}
                    </div>

                    <div>
                      <h4 className="text-sm font-bold" style={{ color: 'var(--hs-text)' }}>
                        {ex.title}
                      </h4>
                      <p
                        className="mt-1 text-xs leading-relaxed"
                        style={{ color: 'var(--hs-text-muted)' }}
                      >
                        {ex.prompt}
                      </p>
                    </div>

                    {ex.hint && (
                      <div>
                        <button
                          type="button"
                          onClick={() =>
                            setOpenHints((prev) => ({
                              ...prev,
                              [ex.id]: !prev[ex.id],
                            }))
                          }
                          className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
                          style={{ color: 'var(--hs-accent)' }}
                        >
                          <HelpCircle className="h-3.5 w-3.5" />
                          {hintOpen ? 'Ocultar dica' : 'Ver Dica'}
                        </button>
                        {hintOpen && (
                          <p className="hs-animate-expand-in mt-1.5 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900">
                            {ex.hint}
                          </p>
                        )}
                      </div>
                    )}

                    {ex.kind === 'quiz' && ex.options && (
                      <div className="space-y-2.5">
                        <div className="space-y-1.5" role="radiogroup" aria-label={ex.title}>
                          {ex.options.map((opt, optIdx) => {
                            const letter = OPTION_LETTERS[optIdx] ?? String(optIdx + 1);
                            const isChecked = selectedOpt === optIdx;
                            return (
                              <label
                                key={optIdx}
                                className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 text-xs transition-colors ${
                                  isChecked ? 'hs-nav-link-active' : 'hs-nav-link'
                                }`}
                                style={{
                                  borderColor: isChecked
                                    ? 'var(--hs-accent)'
                                    : 'var(--hs-border)',
                                }}
                              >
                                <input
                                  type="radio"
                                  name={`arch-quiz-${ex.id}`}
                                  checked={isChecked}
                                  onChange={() =>
                                    setDraftSelections((prev) => ({
                                      ...prev,
                                      [ex.id]: optIdx,
                                    }))
                                  }
                                  className="mt-0.5"
                                />
                                <span
                                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded font-bold text-[11px]"
                                  style={{
                                    backgroundColor: isChecked
                                      ? 'var(--hs-accent)'
                                      : 'var(--hs-surface-alt)',
                                    color: isChecked
                                      ? 'var(--hs-accent-text)'
                                      : 'var(--hs-text)',
                                  }}
                                >
                                  {letter}
                                </span>
                                <span style={{ color: 'var(--hs-text)' }}>{opt}</span>
                              </label>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          disabled={
                            typeof selectedOpt !== 'number' || submittingQuizId === ex.id
                          }
                          onClick={() => void handleConfirmQuiz(ex)}
                          className="btn btn-primary btn-sm"
                        >
                          {submittingQuizId === ex.id
                            ? 'Confirmando...'
                            : 'Confirmar Resposta'}
                        </button>

                        {feedback && (
                          <div
                            className={`flex items-start gap-2 rounded-lg border p-2.5 text-xs ${
                              feedback.correct
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                                : 'border-rose-200 bg-rose-50 text-rose-900'
                            }`}
                          >
                            {feedback.correct ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                            ) : (
                              <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                            )}
                            <span>{feedback.message}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {ex.kind === 'code' && (
                      <div>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveCodeExercise(ex);
                            setActiveTab('case');
                          }}
                          className="btn btn-primary btn-sm"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Praticar no Estudo de Caso
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {activeCodeExercise && (
            <div
              className="card flex flex-wrap items-center justify-between gap-2 px-4 py-3"
              style={{
                backgroundColor: 'var(--hs-accent-soft)',
                borderColor: 'var(--hs-accent)',
              }}
            >
              <div className="text-xs">
                <span className="font-bold" style={{ color: 'var(--hs-accent)' }}>
                  Praticando Exercício #{activeCodeExercise.number}: {activeCodeExercise.title}
                </span>
                <p style={{ color: 'var(--hs-text-muted)' }}>{activeCodeExercise.prompt}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveCodeExercise(null)}
                className="btn btn-secondary btn-sm shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Voltar para Estudo de Caso da Aula
              </button>
            </div>
          )}

          <div className="card overflow-hidden">
            <div
              className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2"
              style={{
                borderColor: 'var(--hs-border)',
                backgroundColor: 'var(--hs-surface-alt)',
              }}
            >
              <span
                className="rounded-md border px-2.5 py-1 font-mono text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--hs-surface)',
                  borderColor: 'var(--hs-border)',
                  color: 'var(--hs-text)',
                }}
              >
                {effectiveFilename}
              </span>

              <div className="flex flex-wrap items-center gap-1.5">
                {effectiveChecks.length > 0 && (
                  <button
                    type="button"
                    onClick={() => void handleValidateCase()}
                    className="btn btn-emerald btn-sm"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Validar Estudo de Caso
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

            <div className="hs-editor-shell p-3">
              <textarea
                aria-label={`Editor ${effectiveFilename}`}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
                rows={15}
                className="w-full resize-y bg-transparent font-mono text-xs leading-relaxed focus:outline-none"
              />
            </div>

            <div
              className="flex flex-wrap items-center justify-between gap-2 border-t px-3 py-2"
              style={{
                borderColor: 'var(--hs-border)',
                backgroundColor: 'var(--hs-surface)',
              }}
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleRestoreModel}
                  className="btn btn-ghost btn-sm"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restaurar Modelo
                </button>
                {effectiveSolutionCode && (
                  <button
                    type="button"
                    onClick={handleShowRecommendedSolution}
                    className="btn btn-ghost btn-sm text-amber-700 hover:bg-amber-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Ver Solução Recomendada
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
                className="hs-animate-expand-in flex flex-wrap items-center gap-2 border-t px-3 py-2"
                style={{
                  borderColor: 'var(--hs-border)',
                  backgroundColor: 'var(--hs-surface-alt)',
                }}
              >
                <input
                  type="text"
                  value={snippetTitle}
                  onChange={(e) => setSnippetTitle(e.target.value)}
                  placeholder="Título do ADR / Estudo de Caso"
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

          {effectiveChecks.length > 0 && (
            <div className="card p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4
                  className="text-xs font-bold uppercase tracking-wide"
                  style={{ color: 'var(--hs-text-muted)' }}
                >
                  Critérios do Estudo de Caso / ADR
                </h4>
                {challengeSavedMsg && (
                  <span className="text-xs font-semibold text-emerald-700">
                    {challengeSavedMsg}
                  </span>
                )}
              </div>
              <ul className="space-y-1.5">
                {effectiveChecks.map((check) => {
                  const res = evaluation?.results.find((r) => r.id === check.id);
                  return (
                    <li
                      key={check.id}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs transition-colors duration-200 ${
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
        </div>
      )}
    </div>
  );
}
