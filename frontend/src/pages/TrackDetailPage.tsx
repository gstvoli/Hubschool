import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  Cpu,
  ExternalLink,
  FolderGit2,
  ListChecks,
  Search,
  Terminal,
  Trophy,
  Wrench,
} from 'lucide-react';
import { api } from '../api/client';
import type { TrackDetailResponse } from '../types/hubschool';
import {
  ExecutionModeBadge,
  LessonStatusBadge,
  LevelBadge,
} from '../components/StatusBadge';
import { CopyButton } from '../components/CopyButton';
import { PageContentGate } from '../components/PageLoader';

type TrackTab = 'modules' | 'projects' | 'overview' | 'setup' | 'pitfalls' | 'cheatsheet';

const VALID_TABS: TrackTab[] = [
  'modules',
  'projects',
  'overview',
  'setup',
  'pitfalls',
  'cheatsheet',
];

export function TrackDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTabParam = searchParams.get('tab') as TrackTab | null;
  const [activeTab, setActiveTab] = useState<TrackTab>(
    initialTabParam && VALID_TABS.includes(initialTabParam) ? initialTabParam : 'modules'
  );

  const [data, setData] = useState<TrackDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [resolvedSlug, setResolvedSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [referenceFilter, setReferenceFilter] = useState('');

  useEffect(() => {
    const paramTab = searchParams.get('tab') as TrackTab | null;
    if (paramTab && VALID_TABS.includes(paramTab)) {
      setActiveTab(paramTab);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    api
      .getTrack(slug)
      .then((res) => {
        if (!active) return;
        setData(res);
        setError(null);
        setResolvedSlug(slug);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Trilha não encontrada.');
        setResolvedSlug(slug);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  function selectTab(tab: TrackTab) {
    setActiveTab(tab);
    setSearchParams(tab === 'modules' ? {} : { tab });
  }

  const filteredCheatsheet = useMemo(() => {
    if (!data) return [];
    const term = referenceFilter.trim().toLowerCase();
    if (!term) return data.track.cheatsheet;
    return data.track.cheatsheet
      .map((cat) => ({
        ...cat,
        items: cat.items.filter(
          (item) =>
            cat.category.toLowerCase().includes(term) ||
            item.label.toLowerCase().includes(term) ||
            item.snippet.toLowerCase().includes(term) ||
            item.note.toLowerCase().includes(term)
        ),
      }))
      .filter((cat) => cat.items.length > 0);
  }, [data, referenceFilter]);

  const filteredGlossary = useMemo(() => {
    if (!data) return [];
    const term = referenceFilter.trim().toLowerCase();
    if (!term) return data.track.glossary;
    return data.track.glossary.filter(
      (entry) =>
        entry.term.toLowerCase().includes(term) ||
        entry.definition.toLowerCase().includes(term)
    );
  }, [data, referenceFilter]);

  const effectiveLoading = loading || resolvedSlug !== (slug ?? null);
  const isDataMatchingRoute = Boolean(data && data.track.slug === slug);

  if (!effectiveLoading && (error || !isDataMatchingRoute)) {
    return (
      <div className="card border-rose-200 bg-rose-50 p-6 text-rose-900 space-y-3">
        <h2 className="text-base font-bold">Erro ao carregar trilha</h2>
        <p className="text-sm">{error ?? 'Trilha não encontrada.'}</p>
        <Link to="/" className="btn btn-secondary btn-sm">
          <ArrowLeft className="h-4 w-4" />
          Voltar ao Dashboard
        </Link>
      </div>
    );
  }

  const track = data?.track;
  const stats = data?.stats;
  const projects = track?.projects ?? [];

  const tabs: { id: TrackTab; label: string }[] = [
    { id: 'modules', label: 'Módulos & Aulas' },
    { id: 'projects', label: `Projetos Práticos (${projects.length})` },
    { id: 'overview', label: 'Como Funciona & Ecossistema' },
    { id: 'setup', label: 'Guia de Setup no PC' },
    { id: 'pitfalls', label: 'Armadilhas Comuns' },
    { id: 'cheatsheet', label: 'Cheatsheet & Glossário' },
  ];

  return (
    <PageContentGate
      loading={effectiveLoading}
      routeKey={slug ?? ''}
      isDataMatchingRoute={isDataMatchingRoute}
      label="Carregando trilha..."
    >
      {track && stats && (
        <div className="space-y-6">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar ao Dashboard
        </Link>
      </div>

      {/* Track Header */}
      <section className="card p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <ExecutionModeBadge mode={track.executionMode} />
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {track.versionFocus}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{track.name}</h1>
            <p className="max-w-3xl text-sm text-slate-600">{track.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
            <div>
              <span className="block text-slate-500">Progresso</span>
              <span className="text-base font-bold text-slate-900">
                {stats.completedLessons}/{stats.lessonsCount} ({stats.progressPercent}%)
              </span>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div>
              <span className="block text-slate-500">Desafios</span>
              <span className="text-base font-bold text-emerald-700">
                {stats.challengesPassed} aprovados
              </span>
            </div>
            {typeof stats.exercisesCount === 'number' && (
              <>
                <div className="h-8 w-px bg-slate-200" />
                <div>
                  <span className="block text-slate-500">Exercícios</span>
                  <span className="text-base font-bold text-brand-700">
                    {stats.completedExercises ?? stats.completedExercisesCount ?? 0}/{stats.exercisesCount}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <nav
          className="-mb-px flex flex-wrap gap-2"
          role="tablist"
          aria-label="Seções do Raio-X da trilha"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectTab(tab.id)}
                className={`border-b-2 px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'border-brand-600 text-brand-700'
                    : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Panels */}
      {activeTab === 'modules' && (
        <section className="space-y-5 hs-animate-fade-in" aria-label="Módulos e aulas">
          {track.modules.map((mod, modIdx) => (
            <div key={mod.id} className="card overflow-hidden">
              <div className="border-b border-slate-200 bg-slate-50 px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-brand-100 px-2 py-0.5 text-xs font-bold text-brand-800">
                      Módulo {modIdx + 1}
                    </span>
                    <h2 className="text-base font-bold text-slate-900">{mod.title}</h2>
                  </div>
                  <LevelBadge level={mod.level} />
                </div>
                <p className="mt-1 text-xs text-slate-600">{mod.description}</p>
              </div>

              <ul className="divide-y divide-slate-100">
                {mod.lessons.map((lesson) => (
                  <li
                    key={lesson.id}
                    className="flex flex-col justify-between gap-3 px-5 py-4 hover:bg-slate-50/70 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/trilhas/${track.slug}/aulas/${lesson.id}`}
                          className="text-sm font-semibold text-slate-900 hover:text-brand-700 hover:underline"
                        >
                          {lesson.title}
                        </Link>
                        {lesson.isBookmarked && (
                          <span
                            title="Aula favoritada"
                            className="inline-flex items-center text-amber-500"
                          >
                            <Bookmark className="h-3.5 w-3.5 fill-amber-400" />
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <LevelBadge level={lesson.level} />
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {lesson.estimatedMinutes} min
                        </span>
                        <LessonStatusBadge status={lesson.status} />
                        {typeof lesson.exercisesCount === 'number' && lesson.exercisesCount > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
                            <ListChecks className="h-3 w-3" />
                            {lesson.completedExercisesCount ?? 0}/{lesson.exercisesCount} exercícios
                          </span>
                        )}
                        {lesson.challengePassed && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                            <Trophy className="h-3 w-3" />
                            Desafio aprovado
                          </span>
                        )}
                      </div>
                    </div>

                    <Link
                      to={`/trilhas/${track.slug}/aulas/${lesson.id}`}
                      className="btn btn-secondary btn-sm shrink-0"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Estudar Aula
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {activeTab === 'projects' && (
        <section className="space-y-4" aria-label="Projetos práticos da trilha">
          {projects.length === 0 ? (
            <div className="card p-6 text-sm text-slate-500">
              Nenhum projeto cadastrado para esta trilha ainda.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {projects.map((proj) => (
                <article
                  key={proj.id}
                  className="card flex flex-col justify-between p-5 space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <LevelBadge level={proj.difficulty} />
                      <LessonStatusBadge status={proj.status ?? 'nao_iniciado'} />
                    </div>
                    <h2 className="text-base font-bold text-slate-900">{proj.title}</h2>
                    <p className="text-xs leading-relaxed text-slate-600">{proj.tagline}</p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {proj.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {proj.estimatedHours}h
                      </span>
                      {typeof proj.stepsCount === 'number' && (
                        <span>
                          {proj.completedStepsCount ?? 0}/{proj.stepsCount} passos
                        </span>
                      )}
                    </div>
                    <Link
                      to={`/trilhas/${track.slug}/projetos/${proj.id}`}
                      className="btn btn-primary btn-sm"
                    >
                      <FolderGit2 className="h-3.5 w-3.5" />
                      Abrir Estúdio
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === 'overview' && (
        <section className="space-y-6" aria-label="Como funciona e ecossistema">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="card p-5 space-y-3">
              <h2 className="text-base font-bold text-slate-900">Visão Geral</h2>
              <p className="text-sm leading-relaxed text-slate-700">{track.overview.summary}</p>
              <div className="pt-2">
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Pré-requisitos
                </h3>
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-slate-700">
                  {track.overview.prerequisites.map((req, idx) => (
                    <li key={idx}>{req}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="card p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-brand-600" />
                <h2 className="text-base font-bold text-slate-900">
                  Como Funciona por Baixo dos Panos
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                {track.overview.howItWorks}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="card p-5">
              <h3 className="text-sm font-bold text-emerald-800">Quando Usar (Casos Ideais)</h3>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                {track.overview.useCases.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="card p-5">
              <h3 className="text-sm font-bold text-rose-800">Quando Evitar / Limitações</h3>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                {track.overview.whenNotToUse.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Wrench className="h-4 w-4 text-brand-600" />
                <h2 className="text-base font-bold text-slate-900">Ecossistema & Ferramentas</h2>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="rounded bg-slate-100 px-2.5 py-1 font-mono text-slate-700">
                  Gerenciador: {track.overview.ecosystem.packageManager}
                </span>
                <a
                  href={track.overview.ecosystem.officialDocsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-brand-700 hover:underline"
                >
                  Documentação Oficial
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {track.overview.ecosystem.keyTools.map((tool, idx) => (
                <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900">{tool.name}</span>
                    <span className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200">
                      {tool.category}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">{tool.description}</p>
                </div>
              ))}
            </div>

            {track.overview.officialReferences &&
              track.overview.officialReferences.length > 0 && (
                <div className="border-t border-slate-100 pt-3">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Referências Oficiais Verificadas
                  </h3>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {track.overview.officialReferences.map((ref, idx) => (
                      <li key={idx}>
                        <a
                          href={ref.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-brand-700 hover:underline"
                        >
                          {ref.title}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
          </div>

          {track.roadmap.length > 0 && (
            <div className="card p-5 space-y-4">
              <h2 className="text-base font-bold text-slate-900">Roadmap de Evolução</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {track.roadmap.map((stage, idx) => (
                  <div key={idx} className="rounded-lg border border-slate-200 p-4 space-y-2">
                    <LevelBadge level={stage.level} />
                    <h3 className="text-sm font-bold text-slate-900">{stage.title}</h3>
                    <ul className="list-disc space-y-1 pl-4 text-xs text-slate-600">
                      {stage.milestones.map((m, mIdx) => (
                        <li key={mIdx}>{m}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {activeTab === 'setup' && (
        <section className="space-y-6" aria-label="Guia de setup no PC">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">Windows (PowerShell)</h2>
                <CopyButton
                  text={track.localSetupGuide.windows.join('\n')}
                  label="Copiar passos"
                />
              </div>
              <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
                {track.localSetupGuide.windows.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">Linux / macOS</h2>
                <CopyButton
                  text={track.localSetupGuide.linuxMac.join('\n')}
                  label="Copiar passos"
                />
              </div>
              <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
                {track.localSetupGuide.linuxMac.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>
          </div>

          <div className="card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-emerald-600" />
                <h2 className="text-base font-bold text-slate-900">Comando de Verificação</h2>
              </div>
              <CopyButton text={track.localSetupGuide.verifyCommand} label="Copiar comando" />
            </div>
            <pre className="rounded-lg bg-slate-950 p-3 font-mono text-xs text-emerald-300 overflow-x-auto">
              {track.localSetupGuide.verifyCommand}
            </pre>
            <div className="pt-1">
              <span className="text-xs font-semibold text-slate-600">
                IDEs & Extensões Recomendadas:{' '}
              </span>
              <span className="text-xs text-slate-700">
                {track.localSetupGuide.ideRecommendations.join(' • ')}
              </span>
            </div>
          </div>

          <div className="card p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900">Erros Comuns de Instalação</h2>
            <div className="space-y-3">
              {track.localSetupGuide.commonSetupErrors.map((errItem, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-amber-200 bg-amber-50/50 p-3 text-sm"
                >
                  <p className="font-semibold text-amber-900">{errItem.problem}</p>
                  <p className="mt-1 text-xs text-slate-700">{errItem.fix}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {activeTab === 'pitfalls' && (
        <section className="space-y-4" aria-label="Armadilhas comuns">
          {track.commonPitfalls.map((pitfall, idx) => (
            <article key={idx} className="card p-5 space-y-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                <h2 className="text-base font-bold text-slate-900">{pitfall.title}</h2>
              </div>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="rounded-lg border border-rose-200 bg-rose-50/50 overflow-hidden">
                  <div className="border-b border-rose-200 bg-rose-100/60 px-3 py-1.5 text-xs font-bold text-rose-800">
                    Evite (Armadilha)
                  </div>
                  <pre className="overflow-x-auto p-3 font-mono text-xs text-rose-950">
                    <code>{pitfall.badExample}</code>
                  </pre>
                </div>
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 overflow-hidden">
                  <div className="border-b border-emerald-200 bg-emerald-100/60 px-3 py-1.5 text-xs font-bold text-emerald-800 flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Prefira (Boas Práticas)
                  </div>
                  <pre className="overflow-x-auto p-3 font-mono text-xs text-emerald-950">
                    <code>{pitfall.goodExample}</code>
                  </pre>
                </div>
              </div>
              <p className="text-sm text-slate-700">{pitfall.explanation}</p>
            </article>
          ))}
        </section>
      )}

      {activeTab === 'cheatsheet' && (
        <section className="space-y-6" aria-label="Cheatsheet e glossário">
          <div className="card p-4">
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={referenceFilter}
                onChange={(e) => setReferenceFilter(e.target.value)}
                placeholder="Filtrar cheatsheet e glossário..."
                aria-label="Filtrar cheatsheet e glossário"
                className="input pl-9"
              />
            </div>
          </div>

          <div className="space-y-5">
            <h2 className="text-lg font-bold text-slate-900">Cheatsheet Rápido</h2>
            {filteredCheatsheet.length === 0 ? (
              <p className="text-sm text-slate-500">
                Nenhum item de cheatsheet encontrado para o filtro.
              </p>
            ) : (
              filteredCheatsheet.map((cat, idx) => (
                <div key={idx} className="card p-5 space-y-3">
                  <h3 className="text-sm font-bold uppercase tracking-wide text-brand-700">
                    {cat.category}
                  </h3>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {cat.items.map((item, itemIdx) => (
                      <div
                        key={itemIdx}
                        className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900">{item.label}</span>
                          <CopyButton text={item.snippet} />
                        </div>
                        <pre className="overflow-x-auto rounded bg-slate-950 p-2.5 font-mono text-xs text-slate-100">
                          <code>{item.snippet}</code>
                        </pre>
                        <p className="text-xs text-slate-600">{item.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Glossário Técnico</h2>
            {filteredGlossary.length === 0 ? (
              <p className="text-sm text-slate-500">Nenhum termo encontrado para o filtro.</p>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {filteredGlossary.map((entry, idx) => (
                  <div key={idx} className="card p-4">
                    <dt className="text-sm font-bold text-slate-900">{entry.term}</dt>
                    <dd className="mt-1 text-xs leading-relaxed text-slate-600">
                      {entry.definition}
                    </dd>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
        </div>
      )}
    </PageContentGate>
  );
}
