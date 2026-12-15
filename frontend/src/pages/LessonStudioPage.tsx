import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Lightbulb,
  NotebookPen,
  Save,
  Target,
  Trophy,
} from 'lucide-react';
import { api } from '../api/client';
import type { LessonDetailResponse, LessonStatus } from '../types/hubschool';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { LessonStatusBadge, LevelBadge } from '../components/StatusBadge';
import { WebPlaygroundStudio } from '../components/WebPlaygroundStudio';
import { LocalLabStudio } from '../components/LocalLabStudio';

export function LessonStudioPage() {
  const { slug, lessonId } = useParams<{ slug: string; lessonId: string }>();
  const [data, setData] = useState<LessonDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [leftTab, setLeftTab] = useState<'content' | 'notes'>('content');
  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [noteFeedback, setNoteFeedback] = useState<string | null>(null);
  const [updatingProgress, setUpdatingProgress] = useState(false);
  const [togglingBookmark, setTogglingBookmark] = useState(false);

  useEffect(() => {
    if (!slug || !lessonId) return;
    let active = true;
    setLoading(true);
    api
      .getLesson(slug, lessonId)
      .then((res) => {
        if (!active) return;
        setData(res);
        setNoteText(res.userState.note ?? '');
        setNoteFeedback(null);
        setLeftTab('content');
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Aula não encontrada.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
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

  if (loading) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-20 animate-pulse rounded-xl bg-slate-200" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-96 animate-pulse rounded-xl bg-slate-200" />
          <div className="h-96 animate-pulse rounded-xl bg-slate-200" />
        </div>
      </div>
    );
  }

  if (error || !data) {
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

  const { track, module, lesson, userState, navigation } = data;
  const { practice } = lesson;

  return (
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
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Pane: Theory & Notes */}
        <section className="lg:col-span-5 space-y-4" aria-label="Conteúdo teórico e anotações">
          <div className="card overflow-hidden">
            <div className="flex border-b border-slate-200 bg-slate-50" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={leftTab === 'content'}
                onClick={() => setLeftTab('content')}
                className={`flex-1 px-4 py-2.5 text-xs font-semibold transition-colors ${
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
                className={`flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold transition-colors ${
                  leftTab === 'notes'
                    ? 'border-b-2 border-brand-600 bg-white text-brand-700'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <NotebookPen className="h-3.5 w-3.5" />
                Minhas Anotações
              </button>
            </div>

            {leftTab === 'content' ? (
              <div className="p-5 space-y-6">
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
              </div>
            ) : (
              <form onSubmit={handleSaveNote} className="p-5 space-y-3">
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

        {/* Right Pane: Practice Studio */}
        <section className="lg:col-span-7" aria-label="Estúdio de prática">
          {practice.mode === 'web-js' || practice.mode === 'web-ts' ? (
            <WebPlaygroundStudio
              mode={practice.mode}
              trackSlug={track.slug}
              lessonId={lesson.id}
              title={practice.title}
              instructions={practice.instructions}
              filename={practice.files.filename}
              initialCode={practice.files.code}
              initialHtml={practice.files.html ?? ''}
              initialCss={practice.files.css ?? ''}
              solutionCode={practice.solutionCode}
              expectedConsoleOutput={practice.expectedConsoleOutput}
              checks={practice.checks}
              onChallengePassed={handleChallengePassed}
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
              mode={practice.mode}
              trackSlug={track.slug}
              lessonId={lesson.id}
              title={practice.title}
              instructions={practice.instructions}
              filename={practice.files.filename}
              initialCode={practice.files.code}
              solutionCode={practice.solutionCode}
              expectedConsoleOutput={practice.expectedConsoleOutput}
              checks={practice.checks}
              localLab={practice.localLab}
              onChallengePassed={handleChallengePassed}
              onSaveSnippet={async (payload) => {
                await api.createSnippet({
                  trackSlug: track.slug,
                  lessonId: lesson.id,
                  ...payload,
                });
              }}
            />
          )}
        </section>
      </div>
    </div>
  );
}
