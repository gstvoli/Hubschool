import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Code2,
  ExternalLink,
  FileText,
  HelpCircle,
  Lightbulb,
  ListChecks,
  NotebookPen,
  PanelRightClose,
  PanelRightOpen,
  Save,
  Target,
  Trophy,
  XCircle,
} from 'lucide-react';
import { api } from '../api/client';
import type { LessonDetailResponse, LessonExercise, LessonStatus } from '../types/hubschool';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { LessonStatusBadge, LevelBadge } from '../components/StatusBadge';
import { WebPlaygroundStudio } from '../components/WebPlaygroundStudio';
import { LocalLabStudio } from '../components/LocalLabStudio';
import { ArchitectureCaseStudio } from '../components/ArchitectureCaseStudio';
import { PageContentGate } from '../components/PageLoader';

type LeftTab = 'content' | 'notes';
type RightTab = 'practice' | 'exercises';

export function LessonStudioPage() {
  const { slug, lessonId } = useParams<{ slug: string; lessonId: string }>();
  const [searchParams] = useSearchParams();
  const [data, setData] = useState<LessonDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [resolvedRouteKey, setResolvedRouteKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [leftTab, setLeftTab] = useState<LeftTab>('content');
  const [rightTab, setRightTab] = useState<RightTab>(
    searchParams.get('tab') === 'exercises' ? 'exercises' : 'practice'
  );
  const [isRightPaneMinimized, setIsRightPaneMinimized] = useState(false);
  const [archRequestedTab, setArchRequestedTab] = useState<
    { tab: 'quiz' | 'case'; nonce: number } | undefined
  >(undefined);
  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [noteFeedback, setNoteFeedback] = useState<string | null>(null);
  const [updatingProgress, setUpdatingProgress] = useState(false);
  const [togglingBookmark, setTogglingBookmark] = useState(false);

  const [activeExercise, setActiveExercise] = useState<LessonExercise | null>(null);
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [draftQuizSelections, setDraftQuizSelections] = useState<Record<string, number>>({});
  const [quizFeedback, setQuizFeedback] = useState<
    Record<string, { correct: boolean; message: string }>
  >({});

  useEffect(() => {
    if (searchParams.get('tab') === 'exercises') {
      setRightTab('exercises');
      setArchRequestedTab({ tab: 'quiz', nonce: Date.now() });
      setIsRightPaneMinimized(false);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!slug || !lessonId) return;
    let active = true;
    const targetKey = `${slug}:${lessonId}`;
    setLoading(true);
    api
      .getLesson(slug, lessonId)
      .then((res) => {
        if (!active) return;
        setData(res);
        setNoteText(res.userState.note ?? '');
        setNoteFeedback(null);
        setActiveExercise(null);
        setOpenHints({});
        setDraftQuizSelections(res.userState.quizAnswers ?? {});
        setQuizFeedback({});
        setLeftTab('content');
        setRightTab(searchParams.get('tab') === 'exercises' ? 'exercises' : 'practice');
        setIsRightPaneMinimized(false);
        setArchRequestedTab(undefined);
        setError(null);
        setResolvedRouteKey(targetKey);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Aula não encontrada.');
        setResolvedRouteKey(targetKey);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, lessonId]);

  async function handleToggleComplete() {
    if (!data) return;
    const nextStatus: LessonStatus =
      data.userState.status === 'concluido' ? 'em_andamento' : 'concluido';
    setUpdatingProgress(true);
    try {
      const updated = await api.updateProgress(data.lesson.id, {
        trackSlug: data.track.slug,
        status: nextStatus,
        challengePassed: data.userState.challengePassed,
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              userState: {
                ...prev.userState,
                status: updated.status,
                challengePassed: updated.challengePassed,
                updatedAt: updated.updatedAt,
              },
            }
          : prev
      );
    } finally {
      setUpdatingProgress(false);
    }
  }

  async function handleChallengePassed() {
    if (!data) return;
    const nextStatus: LessonStatus =
      data.userState.status === 'concluido' ? 'concluido' : 'em_andamento';
    const updated = await api.updateProgress(data.lesson.id, {
      trackSlug: data.track.slug,
      status: nextStatus,
      challengePassed: true,
    });
    setData((prev) =>
      prev
        ? {
            ...prev,
            userState: {
              ...prev.userState,
              status: updated.status,
              challengePassed: updated.challengePassed,
              updatedAt: updated.updatedAt,
            },
          }
        : prev
    );
  }

  async function handleExercisePassed(exerciseId: string) {
    if (!data) return;
    await api.updateExerciseProgress(exerciseId, {
      trackSlug: data.track.slug,
      lessonId: data.lesson.id,
      completed: true,
    });
    setData((prev) => {
      if (!prev) return prev;
      const existing = prev.userState.completedExerciseIds ?? [];
      if (existing.includes(exerciseId)) return prev;
      return {
        ...prev,
        userState: {
          ...prev.userState,
          completedExerciseIds: [...existing, exerciseId],
        },
      };
    });
  }

  async function handleQuizSubmit(exercise: LessonExercise) {
    if (!data) return;
    const selected = draftQuizSelections[exercise.id];
    if (typeof selected !== 'number') return;

    const isCorrect = selected === exercise.correctOptionIndex;
    setQuizFeedback((prev) => ({
      ...prev,
      [exercise.id]: {
        correct: isCorrect,
        message: isCorrect
          ? exercise.explanation || 'Resposta correta!'
          : `Ainda não. ${exercise.explanation || 'Revise o conteúdo da aula e tente novamente.'}`,
      },
    }));

    try {
      await api.updateExerciseProgress(exercise.id, {
        trackSlug: data.track.slug,
        lessonId: data.lesson.id,
        completed: isCorrect,
        selectedOption: selected,
      });
      setData((prev) => {
        if (!prev) return prev;
        const existing = prev.userState.completedExerciseIds ?? [];
        const nextCompleted = isCorrect
          ? existing.includes(exercise.id)
            ? existing
            : [...existing, exercise.id]
          : existing;
        return {
          ...prev,
          userState: {
            ...prev.userState,
            completedExerciseIds: nextCompleted,
            quizAnswers: {
              ...(prev.userState.quizAnswers ?? {}),
              [exercise.id]: selected,
            },
          },
        };
      });
    } catch {
      // keep local feedback visible
    }
  }

  async function handleToggleBookmark() {
    if (!data) return;
    setTogglingBookmark(true);
    try {
      const res = data.userState.isBookmarked
        ? await api.removeBookmark(data.lesson.id)
        : await api.addBookmark(data.lesson.id, data.track.slug);
      setData((prev) =>
        prev
          ? {
              ...prev,
              userState: {
                ...prev.userState,
                isBookmarked: res.isBookmarked,
              },
            }
          : prev
      );
    } finally {
      setTogglingBookmark(false);
    }
  }

  async function handleSaveNote(e: React.FormEvent) {
    e.preventDefault();
    if (!data) return;
    setSavingNote(true);
    setNoteFeedback(null);
    try {
      const saved = await api.saveNote(data.lesson.id, {
        trackSlug: data.track.slug,
        content: noteText,
      });
      setNoteFeedback('Anotação salva!');
      setData((prev) =>
        prev
          ? {
              ...prev,
              userState: {
                ...prev.userState,
                note: saved.content,
              },
            }
          : prev
      );
    } catch {
      setNoteFeedback('Erro ao salvar anotação.');
    } finally {
      setSavingNote(false);
    }
  }

  const routeKey = `${slug ?? ''}:${lessonId ?? ''}`;
  const effectiveLoading = loading || resolvedRouteKey !== routeKey;
  const isDataMatchingRoute = Boolean(
    data && data.lesson.id === lessonId && data.track.slug === slug
  );

  if (!effectiveLoading && (error || !isDataMatchingRoute)) {
    return (
      <div className="card border-rose-200 bg-rose-50 p-6 text-rose-900 space-y-3">
        <h2 className="text-base font-bold">Erro ao carregar aula</h2>
        <p className="text-sm">{error ?? 'Aula não encontrada.'}</p>
        <Link to={slug ? `/trilhas/${slug}` : '/'} className="btn btn-secondary btn-sm">
          <ArrowLeft className="h-4 w-4" />
          Voltar à Trilha
        </Link>
      </div>
    );
  }

  const track = data?.track;
  const module = data?.module;
  const lesson = data?.lesson;
  const userState = data?.userState;
  const navigation = data?.navigation;
  const practice = lesson?.practice;
  const exercises = lesson?.exercises ?? [];
  const completedIds = userState?.completedExerciseIds ?? [];
  const completedCount = exercises.filter((ex) => completedIds.includes(ex.id)).length;

  const isWebMode =
    practice?.mode === 'web-html-css' ||
    practice?.mode === 'web-js' ||
    practice?.mode === 'web-ts';

  return (
    <PageContentGate
      loading={effectiveLoading}
      routeKey={routeKey}
      isDataMatchingRoute={isDataMatchingRoute}
      label="Preparando estúdio da aula..."
    >
      {track && module && lesson && userState && navigation && practice && (
        <div className="space-y-5">
      {/* Top Action Bar */}
      <header className="card p-4">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <Link to={`/trilhas/${track.slug}`} className="hover:text-brand-700 hover:underline">
                {track.name}
              </Link>
              <span>/</span>
              <span>{module.title}</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900">{lesson.title}</h1>
            <div className="flex flex-wrap items-center gap-2">
              <LevelBadge level={lesson.level} />
              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                <Clock className="h-3.5 w-3.5" />
                {lesson.estimatedMinutes} min
              </span>
              <LessonStatusBadge status={userState.status} />
              {userState.challengePassed && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  <Trophy className="h-3 w-3" />
                  Desafio aprovado
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleBookmark}
              disabled={togglingBookmark}
              className={`btn btn-sm ${
                userState.isBookmarked ? 'btn-warning' : 'btn-secondary'
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${userState.isBookmarked ? 'fill-white' : ''}`}
              />
              {userState.isBookmarked ? 'Favoritada' : 'Favoritar'}
            </button>

            <button
              type="button"
              onClick={handleToggleComplete}
              disabled={updatingProgress}
              className={`btn btn-sm ${
                userState.status === 'concluido' ? 'btn-emerald' : 'btn-primary'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {userState.status === 'concluido' ? 'Aula Concluída' : 'Marcar como Concluída'}
            </button>
          </div>
        </div>

        {/* Lesson Prev/Next Navigation */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          {navigation.prev ? (
            <Link
              to={`/trilhas/${track.slug}/aulas/${navigation.prev.id}`}
              className="btn btn-ghost btn-sm"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Anterior: {navigation.prev.title}
            </Link>
          ) : (
            <Link to={`/trilhas/${track.slug}`} className="btn btn-ghost btn-sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              Voltar para Trilha
            </Link>
          )}

          {navigation.next && (
            <Link
              to={`/trilhas/${track.slug}/aulas/${navigation.next.id}`}
              className="btn btn-ghost btn-sm"
            >
              Próxima: {navigation.next.title}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </header>

      {/* Split-Pane Studio */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* Left Pane: Theory & Notes */}
        <section
          className={`${
            isRightPaneMinimized ? 'flex-1' : 'lg:w-[42%] lg:shrink-0'
          } min-w-0 space-y-4 transition-all duration-300 ease-out`}
          aria-label="Conteúdo teórico e anotações"
        >
          <div className="card overflow-hidden">
            <div className="flex border-b border-slate-200 bg-slate-50" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={leftTab === 'content'}
                onClick={() => setLeftTab('content')}
                className={`flex-1 px-3 py-2.5 text-xs font-semibold transition-colors ${
                  leftTab === 'content'
                    ? 'border-b-2 border-brand-600 bg-white text-brand-700'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Conteúdo da Aula
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={leftTab === 'notes'}
                onClick={() => setLeftTab('notes')}
                className={`flex-1 inline-flex items-center justify-center gap-1 px-3 py-2.5 text-xs font-semibold transition-colors ${
                  leftTab === 'notes'
                    ? 'border-b-2 border-brand-600 bg-white text-brand-700'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <NotebookPen className="h-3.5 w-3.5" />
                Minhas Anotações
              </button>
            </div>

            {leftTab === 'content' && (
              <div className="p-5 space-y-6 hs-animate-fade-in">
                {lesson.objectives.length > 0 && (
                  <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-4">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-brand-800">
                      <Target className="h-4 w-4" />
                      Objetivos da Aula
                    </div>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-700">
                      {lesson.objectives.map((obj, idx) => (
                        <li key={idx}>{obj}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <MarkdownRenderer content={lesson.contentMarkdown} />

                {lesson.keyTakeaways.length > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-800">
                      <Lightbulb className="h-4 w-4" />
                      Pontos-Chave (Key Takeaways)
                    </div>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-700">
                      {lesson.keyTakeaways.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {lesson.references && lesson.references.length > 0 && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">
                      Referências & Especificações
                    </h3>
                    <ul className="space-y-1.5">
                      {lesson.references.map((ref, idx) => (
                        <li key={idx}>
                          <a
                            href={ref.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-700 hover:underline"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            {ref.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {leftTab === 'notes' && (
              <form onSubmit={handleSaveNote} className="p-5 space-y-3 hs-animate-fade-in">
                <label htmlFor="lesson-notes-textarea" className="label">
                  Suas anotações pessoais desta aula
                </label>
                <textarea
                  id="lesson-notes-textarea"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  rows={14}
                  placeholder="Anote dúvidas, insights, comandos úteis ou resumos..."
                  className="input font-sans text-sm"
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-emerald-700">
                    {noteFeedback ?? ''}
                  </span>
                  <button type="submit" disabled={savingNote} className="btn btn-primary btn-sm">
                    <Save className="h-3.5 w-3.5" />
                    {savingNote ? 'Salvando...' : 'Salvar Anotação'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>

        {/* Right Pane: Practice Studio & Exercises (Minimizable to Side Menu) */}
        <section
          className={`${
            isRightPaneMinimized
              ? 'w-full lg:w-14 lg:shrink-0'
              : 'flex-1 min-w-0 space-y-3'
          } transition-all duration-300 ease-out`}
          aria-label="Estúdio de prática e exercícios"
        >
          {isRightPaneMinimized && (
            <aside
              aria-label="Menu lateral do painel de prática"
              className="card hs-animate-slide-in-right flex flex-row items-center justify-between gap-2 p-2 lg:sticky lg:top-20 lg:flex-col lg:py-3"
            >
              <button
                type="button"
                onClick={() => setIsRightPaneMinimized(false)}
                aria-label="Restaurar painel lateral"
                title="Restaurar painel lateral"
                className="btn btn-secondary btn-sm px-2"
              >
                <PanelRightOpen className="h-4 w-4" />
                <span className="lg:hidden">Abrir Painel</span>
              </button>

              <div className="flex flex-row items-center gap-1.5 lg:flex-col lg:w-full">
                <button
                  type="button"
                  onClick={() => {
                    setIsRightPaneMinimized(false);
                    if (practice.mode === 'arch-case') {
                      setArchRequestedTab({ tab: 'case', nonce: Date.now() });
                    } else {
                      setRightTab('practice');
                    }
                  }}
                  title={
                    practice.mode === 'arch-case'
                      ? 'Abrir Estudo de Caso & ADR'
                      : 'Abrir Prática da Aula'
                  }
                  aria-label="Abrir Prática"
                  className="btn btn-ghost btn-sm px-2"
                >
                  {practice.mode === 'arch-case' ? (
                    <FileText className="h-4 w-4" />
                  ) : (
                    <Code2 className="h-4 w-4" />
                  )}
                  <span className="text-xs lg:hidden">
                    {practice.mode === 'arch-case' ? 'Estudo de Caso' : 'Prática'}
                  </span>
                </button>

                {exercises.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsRightPaneMinimized(false);
                      if (practice.mode === 'arch-case') {
                        setArchRequestedTab({ tab: 'quiz', nonce: Date.now() });
                      } else {
                        setRightTab('exercises');
                      }
                    }}
                    title={`Abrir Exercícios (${completedCount}/${exercises.length})`}
                    aria-label="Abrir Exercícios"
                    className="btn btn-ghost btn-sm flex-col gap-0.5 px-1.5 py-1.5"
                  >
                    <ListChecks className="h-4 w-4" />
                    <span className="text-[10px] font-bold leading-none">
                      {completedCount}/{exercises.length}
                    </span>
                  </button>
                )}
              </div>

              <span className="hidden select-none text-[10px] font-semibold uppercase tracking-wider text-slate-400 lg:block [writing-mode:vertical-rl] rotate-180 py-2">
                Prática &amp; Exercícios
              </span>
            </aside>
          )}

          {/* Keep right-pane studio mounted while minimized to preserve unsaved user input */}
          <div className={isRightPaneMinimized ? 'hidden' : 'space-y-3 hs-animate-fade-slide-up'}>
            {activeExercise && (
              <div className="card hs-animate-fade-slide-up flex flex-wrap items-center justify-between gap-2 border-brand-300 bg-brand-50 px-4 py-3">
                <div className="text-xs">
                  <span className="font-bold text-brand-800">
                    Praticando Exercício #{activeExercise.number}: {activeExercise.title}
                  </span>
                  <p className="text-slate-600">{activeExercise.prompt}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveExercise(null)}
                  className="btn btn-secondary btn-sm shrink-0"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Voltar para Prática da Aula
                </button>
              </div>
            )}

            {practice.mode === 'arch-case' ? (
              <ArchitectureCaseStudio
                key={activeExercise ? `arch-ex-${activeExercise.id}` : `arch-${lesson.id}`}
                trackSlug={track.slug}
                title={
                  activeExercise
                    ? `Exercício #${activeExercise.number}: ${activeExercise.title}`
                    : practice.title
                }
                instructions={activeExercise ? activeExercise.prompt : practice.instructions}
                filename={activeExercise?.starterFiles?.filename ?? practice.files.filename}
                initialCode={activeExercise?.starterFiles?.code ?? practice.files.code}
                solutionCode={activeExercise ? activeExercise.solutionCode : practice.solutionCode}
                checks={activeExercise ? activeExercise.checks ?? [] : practice.checks}
                defaultTab={activeExercise ? 'case' : undefined}
                requestedTab={archRequestedTab}
                headerAction={
                  <button
                    type="button"
                    onClick={() => setIsRightPaneMinimized(true)}
                    aria-label="Minimizar painel lateral"
                    title="Minimizar painel para expandir leitura"
                    className="btn btn-secondary btn-sm"
                  >
                    <PanelRightClose className="h-3.5 w-3.5" />
                    Minimizar
                  </button>
                }
                exercises={exercises}
                completedExerciseIds={completedIds}
                quizAnswers={userState.quizAnswers ?? {}}
                onSubmitQuiz={async (exercise, selectedOption, isCorrect) => {
                  await api.updateExerciseProgress(exercise.id, {
                    trackSlug: track.slug,
                    lessonId: lesson.id,
                    completed: isCorrect,
                    selectedOption,
                  });
                  setData((prev) => {
                    if (!prev) return prev;
                    const existing = prev.userState.completedExerciseIds ?? [];
                    const nextCompleted = isCorrect
                      ? existing.includes(exercise.id)
                        ? existing
                        : [...existing, exercise.id]
                      : existing;
                    return {
                      ...prev,
                      userState: {
                        ...prev.userState,
                        completedExerciseIds: nextCompleted,
                        quizAnswers: {
                          ...(prev.userState.quizAnswers ?? {}),
                          [exercise.id]: selectedOption,
                        },
                      },
                    };
                  });
                }}
                onCompleteCodeExercise={async (exercise) => {
                  await handleExercisePassed(exercise.id);
                }}
                onChallengePassed={
                  activeExercise
                    ? () => handleExercisePassed(activeExercise.id)
                    : handleChallengePassed
                }
                onSaveSnippet={async (payload) => {
                  await api.createSnippet({
                    trackSlug: track.slug,
                    lessonId: lesson.id,
                    ...payload,
                  });
                }}
              />
            ) : (
              <>
                {/* Right-pane tab bar + Minimize button for Web Playground & Local Lab */}
                <div className="card flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                  <div className="flex flex-wrap items-center gap-2" role="tablist">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={rightTab === 'practice'}
                      onClick={() => setRightTab('practice')}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        rightTab === 'practice'
                          ? 'border-brand-600 bg-brand-50 text-brand-700'
                          : 'border-slate-200 text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Code2 className="h-3.5 w-3.5" />
                      {isWebMode ? 'Playground Prático' : 'Laboratório Guiado'}
                    </button>

                    {exercises.length > 0 && (
                      <button
                        type="button"
                        role="tab"
                        aria-selected={rightTab === 'exercises'}
                        onClick={() => setRightTab('exercises')}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          rightTab === 'exercises'
                            ? 'border-brand-600 bg-brand-50 text-brand-700'
                            : 'border-slate-200 text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <ListChecks className="h-3.5 w-3.5" />
                        Exercícios ({completedCount}/{exercises.length})
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsRightPaneMinimized(true)}
                    aria-label="Minimizar painel lateral"
                    title="Minimizar painel para expandir leitura"
                    className="btn btn-secondary btn-sm"
                  >
                    <PanelRightClose className="h-3.5 w-3.5" />
                    Minimizar
                  </button>
                </div>

                {/* Keep Playground/Lab mounted when switching to Exercises tab */}
                <div className={rightTab === 'practice' ? '' : 'hidden'}>
                  {isWebMode ? (
                    <WebPlaygroundStudio
                      key={activeExercise ? `ex-${activeExercise.id}` : `lesson-${lesson.id}`}
                      mode={practice.mode as 'web-html-css' | 'web-js' | 'web-ts'}
                      trackSlug={track.slug}
                      lessonId={lesson.id}
                      title={
                        activeExercise
                          ? `Exercício #${activeExercise.number}: ${activeExercise.title}`
                          : practice.title
                      }
                      instructions={activeExercise ? activeExercise.prompt : practice.instructions}
                      filename={activeExercise?.starterFiles?.filename ?? practice.files.filename}
                      initialCode={activeExercise?.starterFiles?.code ?? practice.files.code}
                      initialHtml={activeExercise?.starterFiles?.html ?? practice.files.html ?? ''}
                      initialCss={activeExercise?.starterFiles?.css ?? practice.files.css ?? ''}
                      solutionHtml={activeExercise ? activeExercise.solutionHtml : practice.solutionHtml}
                      solutionCss={activeExercise ? activeExercise.solutionCss : practice.solutionCss}
                      solutionCode={activeExercise ? activeExercise.solutionCode : practice.solutionCode}
                      expectedConsoleOutput={activeExercise ? [] : practice.expectedConsoleOutput}
                      checks={activeExercise ? activeExercise.checks ?? [] : practice.checks}
                      onChallengePassed={
                        activeExercise
                          ? () => handleExercisePassed(activeExercise.id)
                          : handleChallengePassed
                      }
                      onSaveSnippet={async (payload) => {
                        await api.createSnippet({
                          trackSlug: track.slug,
                          lessonId: lesson.id,
                          ...payload,
                        });
                      }}
                    />
                  ) : (
                    <LocalLabStudio
                      key={activeExercise ? `ex-${activeExercise.id}` : `lesson-${lesson.id}`}
                      mode={practice.mode as 'local-node' | 'local-php' | 'local-python'}
                      trackSlug={track.slug}
                      lessonId={lesson.id}
                      title={
                        activeExercise
                          ? `Exercício #${activeExercise.number}: ${activeExercise.title}`
                          : practice.title
                      }
                      instructions={activeExercise ? activeExercise.prompt : practice.instructions}
                      filename={activeExercise?.starterFiles?.filename ?? practice.files.filename}
                      initialCode={activeExercise?.starterFiles?.code ?? practice.files.code}
                      solutionCode={activeExercise ? activeExercise.solutionCode : practice.solutionCode}
                      expectedConsoleOutput={activeExercise ? [] : practice.expectedConsoleOutput}
                      checks={activeExercise ? activeExercise.checks ?? [] : practice.checks}
                      localLab={practice.localLab}
                      onChallengePassed={
                        activeExercise
                          ? () => handleExercisePassed(activeExercise.id)
                          : handleChallengePassed
                      }
                      onSaveSnippet={async (payload) => {
                        await api.createSnippet({
                          trackSlug: track.slug,
                          lessonId: lesson.id,
                          ...payload,
                        });
                      }}
                    />
                  )}
                </div>

                {rightTab === 'exercises' && (
                  <div className="card p-4 space-y-4 hs-animate-fade-in">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">
                        Progresso nos Exercícios
                      </span>
                      <span className="font-bold text-brand-700">
                        {completedCount}/{exercises.length} concluídos
                      </span>
                    </div>

                    <ul className="space-y-3">
                      {exercises.map((ex) => {
                        const isDone = completedIds.includes(ex.id);
                        const isPracticing = activeExercise?.id === ex.id;
                        const hintOpen = Boolean(openHints[ex.id]);
                        const selectedOpt = draftQuizSelections[ex.id];
                        const feedback = quizFeedback[ex.id];

                        return (
                          <li
                            key={ex.id}
                            className={`rounded-xl border p-4 space-y-3 transition-colors duration-200 ${
                              isDone
                                ? 'border-emerald-200 bg-emerald-50/40'
                                : 'border-slate-200 bg-white'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                                  #{ex.number}
                                </span>
                                <span className="rounded bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
                                  {ex.kind === 'quiz' ? 'Quiz' : 'Código'}
                                </span>
                                <LevelBadge level={ex.difficulty} />
                              </div>

                              {isDone && (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  Concluído
                                </span>
                              )}
                            </div>

                            <div>
                              <h3 className="text-sm font-bold text-slate-900">{ex.title}</h3>
                              <p className="mt-1 text-xs leading-relaxed text-slate-600">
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
                                  className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline"
                                >
                                  <HelpCircle className="h-3.5 w-3.5" />
                                  {hintOpen ? 'Ocultar dica' : 'Ver dica'}
                                </button>
                                {hintOpen && (
                                  <p className="mt-1.5 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-900 hs-animate-expand-in">
                                    {ex.hint}
                                  </p>
                                )}
                              </div>
                            )}

                            {ex.kind === 'quiz' && ex.options && (
                              <div className="space-y-2">
                                <div className="space-y-1.5" role="radiogroup" aria-label={ex.title}>
                                  {ex.options.map((opt, optIdx) => (
                                    <label
                                      key={optIdx}
                                      className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2 text-xs transition-colors ${
                                        selectedOpt === optIdx
                                          ? 'border-brand-500 bg-brand-50/50'
                                          : 'border-slate-200 hover:bg-slate-50'
                                      }`}
                                    >
                                      <input
                                        type="radio"
                                        name={`quiz-${ex.id}`}
                                        checked={selectedOpt === optIdx}
                                        onChange={() =>
                                          setDraftQuizSelections((prev) => ({
                                            ...prev,
                                            [ex.id]: optIdx,
                                          }))
                                        }
                                        className="mt-0.5"
                                      />
                                      <span>{opt}</span>
                                    </label>
                                  ))}
                                </div>

                                <button
                                  type="button"
                                  disabled={typeof selectedOpt !== 'number'}
                                  onClick={() => void handleQuizSubmit(ex)}
                                  className="btn btn-primary btn-sm"
                                >
                                  Responder Quiz
                                </button>

                                {feedback && (
                                  <div
                                    className={`hs-animate-fade-slide-up flex items-start gap-2 rounded-lg p-2.5 text-xs ${
                                      feedback.correct
                                        ? 'bg-emerald-50 text-emerald-900'
                                        : 'bg-rose-50 text-rose-900'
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
                              <div className="flex items-center justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveExercise(ex);
                                    setRightTab('practice');
                                  }}
                                  className={`btn btn-sm ${
                                    isPracticing ? 'btn-emerald' : 'btn-primary'
                                  }`}
                                >
                                  <Code2 className="h-3.5 w-3.5" />
                                  {isPracticing
                                    ? 'Ativo no Editor'
                                    : isWebMode
                                      ? 'Praticar no Playground'
                                      : 'Praticar no Lab'}
                                </button>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </div>
        </div>
      )}
    </PageContentGate>
  );
}
