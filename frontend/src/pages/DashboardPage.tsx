import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Code2,
  Compass,
  FolderGit2,
  Layers,
  ListChecks,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { api } from '../api/client';
import type { DashboardResponse } from '../types/hubschool';
import { ExecutionModeBadge, LessonStatusBadge } from '../components/StatusBadge';
import { PageContentGate } from '../components/PageLoader';

export function DashboardPage() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getDashboard()
      .then((res) => {
        if (!active) return;
        setData(res);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Falha ao carregar o dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!loading && (error || !data)) {
    return (
      <div className="card border-rose-200 bg-rose-50 p-6 text-rose-900">
        <h2 className="text-base font-bold">Erro ao carregar o Dashboard</h2>
        <p className="mt-1 text-sm">{error ?? 'Resposta inválida do servidor.'}</p>
      </div>
    );
  }

  const totals = data?.totals;
  const tracks = data?.tracks ?? [];
  const recentProgress = data?.recentProgress ?? [];
  const bookmarkedLessons = data?.bookmarkedLessons ?? [];

  return (
    <PageContentGate
      loading={loading}
      routeKey="dashboard"
      isDataMatchingRoute={Boolean(data)}
      label="Carregando dashboard..."
    >
      {totals && (
        <div className="space-y-8">
      {/* Hero */}
      <section className="card hs-hero overflow-hidden border-brand-200/80 bg-gradient-to-br from-white via-brand-50/40 to-emerald-50/40 p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-800">
              <Sparkles className="h-3.5 w-3.5" />
              Estúdio Local de Programação v2.0
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Hubschool — Trilhas de Desenvolvimento Web & Backend
            </h1>
            <p className="max-w-2xl text-sm text-slate-600">
              Domine HTML5, CSS3, JavaScript e TypeScript no Playground Web isolado e pratique Node.js e PHP com Laboratórios Guiados no PC, exercícios e projetos práticos.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/projetos" className="btn btn-primary">
              <FolderGit2 className="h-4 w-4" />
              Projetos Práticos
            </Link>
            <Link to="/playground" className="btn btn-secondary">
              <Code2 className="h-4 w-4" />
              Playground Livre
            </Link>
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section
        aria-label="Métricas gerais"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
      >
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Aulas Concluídas
            </span>
            <BookOpen className="h-4 w-4 text-brand-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {totals.completedLessons}{' '}
            <span className="text-sm font-normal text-slate-500">/ {totals.lessons}</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">{totals.tracks} trilhas</p>
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Exercícios
            </span>
            <ListChecks className="h-4 w-4 text-brand-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {totals.completedExercises ?? 0}{' '}
            <span className="text-sm font-normal text-slate-500">
              / {totals.exercises ?? 0}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500">Código & quizzes</p>
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Projetos
            </span>
            <FolderGit2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {totals.completedProjects ?? 0}{' '}
            <span className="text-sm font-normal text-slate-500">
              / {totals.projects ?? 0}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500">Aplicações completas</p>
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Desafios Aprovados
            </span>
            <Trophy className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{totals.challengesPassed}</p>
          <p className="mt-1 text-xs text-slate-500">Práticas verificadas</p>
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Snippets Salvos
            </span>
            <Code2 className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{totals.savedSnippets}</p>
          <p className="mt-1 text-xs text-slate-500">Caderno de Código</p>
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Aulas Favoritas
            </span>
            <Bookmark className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{totals.bookmarks}</p>
          <p className="mt-1 text-xs text-slate-500">Revisão rápida</p>
        </div>
      </section>

      {/* Prerequisite Visual Path */}
      <section className="card p-5" aria-label="Trilha visual de pré-requisitos">
        <div className="flex items-center gap-2">
          <Compass className="h-5 w-5 text-brand-600" />
          <h2 className="text-base font-bold text-slate-900">
            Rota Recomendada & Pré-requisitos
          </h2>
        </div>
        <p className="mt-1 text-xs text-slate-600">
          Siga a sequência pedagógica sugerida para construir base sólida de interface, lógica, tipagem estática e servidores.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
              Fluxo Web & Ecossistema JS/TS
            </span>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold">
              <Link
                to="/trilhas/html-css"
                className="rounded-lg border border-indigo-300 bg-white px-3 py-2 text-indigo-900 shadow-sm hover:border-indigo-500"
              >
                1. HTML5 & CSS3
              </Link>
              <ArrowRight className="h-4 w-4 text-indigo-500" />
              <Link
                to="/trilhas/javascript"
                className="rounded-lg border border-indigo-300 bg-white px-3 py-2 text-indigo-900 shadow-sm hover:border-indigo-500"
              >
                2. JavaScript
              </Link>
              <ArrowRight className="h-4 w-4 text-indigo-500" />
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to="/trilhas/typescript"
                  className="rounded-lg border border-indigo-300 bg-white px-3 py-2 text-indigo-900 shadow-sm hover:border-indigo-500"
                >
                  3. TypeScript
                </Link>
                <span className="text-slate-400">&</span>
                <Link
                  to="/trilhas/nodejs"
                  className="rounded-lg border border-emerald-300 bg-white px-3 py-2 text-emerald-900 shadow-sm hover:border-emerald-500"
                >
                  4. Node.js
                </Link>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              Fluxo Web & Backend Clássico Moderno
            </span>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold">
              <Link
                to="/trilhas/html-css"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-700 shadow-sm hover:border-emerald-500"
              >
                Base Web (HTML5, CSS3 & HTTP)
              </Link>
              <ArrowRight className="h-4 w-4 text-emerald-600" />
              <Link
                to="/trilhas/php"
                className="rounded-lg border border-emerald-300 bg-white px-3 py-2 text-emerald-900 shadow-sm hover:border-emerald-500"
              >
                5. PHP 8.3–8.5
              </Link>
              <span className="text-slate-400">&</span>
              <Link
                to="/trilhas/python"
                className="rounded-lg border border-emerald-300 bg-white px-3 py-2 text-emerald-900 shadow-sm hover:border-emerald-500"
              >
                6. Python 3.12–3.13
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-purple-200 bg-purple-50 p-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
              Consolidação &amp; Design de Sistemas
            </span>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-700">
                JS / TS / Backend
              </span>
              <ArrowRight className="h-4 w-4 text-purple-700" />
              <Link
                to="/trilhas/arquitetura-software"
                className="rounded-lg border border-purple-300 bg-white px-3 py-2 text-purple-800 shadow-sm hover:border-brand-300"
              >
                7. Arquitetura de Software
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Track Cards separated by Category */}
      <section aria-label="Trilhas de estudo" className="space-y-8">
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Desenvolvimento Web &amp; Backend</h2>
            <span className="text-xs text-slate-500">Ordenadas por recomendação</span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {tracks
              .filter((t) => (t.category ?? (t.slug === 'arquitetura-software' ? 'arquitetura' : 'desenvolvimento')) !== 'arquitetura')
              .map((track) => {
                const totalExercises = track.exercises ?? track.exercisesCount ?? 0;
                const doneExercises = track.completedExercises ?? track.completedExercisesCount ?? 0;
                const totalProjects = track.projects ?? track.projectsCount ?? 0;
                const doneProjects = track.completedProjects ?? track.completedProjectsCount ?? 0;

                return (
                  <article
                    key={track.slug}
                    className="card flex flex-col justify-between p-5 transition-shadow hover:shadow-md"
                  >
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <span className="text-xs font-semibold text-slate-500">
                            {track.versionFocus}
                          </span>
                          <h3 className="text-xl font-bold text-slate-900">{track.name}</h3>
                        </div>
                        <ExecutionModeBadge mode={track.executionMode} />
                      </div>

                      <p className="mt-2 text-sm text-slate-600">{track.tagline}</p>

                      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Layers className="h-3.5 w-3.5 text-slate-400" />
                          {track.modulesCount} módulos
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                          {track.lessonsCount} aulas
                        </span>
                        {totalExercises > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <ListChecks className="h-3.5 w-3.5 text-brand-500" />
                            {doneExercises}/{totalExercises} exercícios
                          </span>
                        )}
                        {totalProjects > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <FolderGit2 className="h-3.5 w-3.5 text-emerald-500" />
                            {doneProjects}/{totalProjects} projetos
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                      <div>
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-600">
                            Progresso ({track.completedLessons}/{track.lessonsCount})
                          </span>
                          <span className="font-bold text-slate-900">{track.progressPercent}%</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-brand-600 transition-all"
                            style={{ width: `${track.progressPercent}%` }}
                          />
                        </div>
                      </div>

                      <Link
                        to={`/trilhas/${track.slug}`}
                        className="btn btn-primary w-full justify-between"
                      >
                        <span>Abrir Raio-X, Aulas &amp; Projetos</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </article>
                );
              })}
          </div>
        </div>

        {tracks.some(
          (t) => (t.category ?? (t.slug === 'arquitetura-software' ? 'arquitetura' : 'desenvolvimento')) === 'arquitetura'
        ) && (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Arquitetura &amp; Engenharia de Software
              </h2>
              <span className="text-xs text-slate-500">
                Trade-offs, Design Patterns, DDD, Sistemas Distribuídos &amp; ADRs
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {tracks
                .filter(
                  (t) => (t.category ?? (t.slug === 'arquitetura-software' ? 'arquitetura' : 'desenvolvimento')) === 'arquitetura'
                )
                .map((track) => {
                  const totalExercises = track.exercises ?? track.exercisesCount ?? 0;
                  const doneExercises = track.completedExercises ?? track.completedExercisesCount ?? 0;
                  const totalProjects = track.projects ?? track.projectsCount ?? 0;
                  const doneProjects = track.completedProjects ?? track.completedProjectsCount ?? 0;

                  return (
                    <article
                      key={track.slug}
                      className="card flex flex-col justify-between p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div>
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <span className="text-xs font-semibold text-slate-500">
                              {track.versionFocus}
                            </span>
                            <h3 className="text-xl font-bold text-slate-900">{track.name}</h3>
                          </div>
                          <ExecutionModeBadge mode={track.executionMode} />
                        </div>

                        <p className="mt-2 text-sm text-slate-600">{track.tagline}</p>

                        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <Layers className="h-3.5 w-3.5 text-slate-400" />
                            {track.modulesCount} módulos
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                            {track.lessonsCount} aulas
                          </span>
                          {totalExercises > 0 && (
                            <span className="inline-flex items-center gap-1">
                              <ListChecks className="h-3.5 w-3.5 text-brand-500" />
                              {doneExercises}/{totalExercises} questões &amp; casos
                            </span>
                          )}
                          {totalProjects > 0 && (
                            <span className="inline-flex items-center gap-1">
                              <FolderGit2 className="h-3.5 w-3.5 text-emerald-500" />
                              {doneProjects}/{totalProjects} projetos
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                        <div>
                          <div className="mb-1 flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-600">
                              Progresso ({track.completedLessons}/{track.lessonsCount})
                            </span>
                            <span className="font-bold text-slate-900">{track.progressPercent}%</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-brand-600 transition-all"
                              style={{ width: `${track.progressPercent}%` }}
                            />
                          </div>
                        </div>

                        <Link
                          to={`/trilhas/${track.slug}`}
                          className="btn btn-primary w-full justify-between"
                        >
                          <span>Abrir Estúdio de Arquitetura</span>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
            </div>
          </div>
        )}
      </section>

      {/* Bookmarks & Recent Progress */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Aulas Favoritas</h2>
            <Bookmark className="h-4 w-4 text-amber-500" />
          </div>
          {bookmarkedLessons.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              Nenhuma aula favoritada ainda. Marque aulas importantes dentro do estúdio para acessá-las rapidamente aqui.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {bookmarkedLessons.map((item) => (
                <li key={item.lessonId} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <Link
                      to={`/trilhas/${item.trackSlug}/aulas/${item.lessonId}`}
                      className="text-sm font-medium text-brand-700 hover:underline"
                    >
                      {item.lessonTitle}
                    </Link>
                    <p className="text-xs text-slate-500">{item.trackName}</p>
                  </div>
                  <Link
                    to={`/trilhas/${item.trackSlug}/aulas/${item.lessonId}`}
                    className="btn btn-ghost btn-sm"
                  >
                    Abrir
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Atividade Recente</h2>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          {recentProgress.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              Você ainda não iniciou nenhuma aula. Escolha uma trilha acima para começar!
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {recentProgress.map((item) => (
                <li key={item.lessonId} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <Link
                      to={`/trilhas/${item.trackSlug}/aulas/${item.lessonId}`}
                      className="text-sm font-medium text-slate-900 hover:text-brand-700 hover:underline"
                    >
                      {item.lessonTitle}
                    </Link>
                    <p className="text-xs text-slate-500">{item.trackName}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.challengePassed && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                        Desafio OK
                      </span>
                    )}
                    <LessonStatusBadge status={item.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
        </div>
      )}
    </PageContentGate>
  );
}
