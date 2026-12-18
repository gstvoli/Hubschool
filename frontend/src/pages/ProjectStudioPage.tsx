import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  ListChecks,
  Target,
  Trophy,
} from 'lucide-react';
import { api } from '../api/client';
import type { LessonStatus, ProjectDetailResponse } from '../types/hubschool';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { LessonStatusBadge, LevelBadge } from '../components/StatusBadge';
import { WebPlaygroundStudio } from '../components/WebPlaygroundStudio';
import { LocalLabStudio } from '../components/LocalLabStudio';
import { ArchitectureCaseStudio } from '../components/ArchitectureCaseStudio';
import { PageContentGate } from '../components/PageLoader';

export function ProjectStudioPage() {
  const { slug, projectId } = useParams<{ slug: string; projectId: string }>();
  const [data, setData] = useState<ProjectDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [resolvedRouteKey, setResolvedRouteKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savingProgress, setSavingProgress] = useState(false);

  useEffect(() => {
    if (!slug || !projectId) return;
    let active = true;
    const targetKey = `${slug}:${projectId}`;
    setLoading(true);
    api
      .getProject(slug, projectId)
      .then((res) => {
        if (!active) return;
        setData(res);
        setError(null);
        setResolvedRouteKey(targetKey);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Projeto não encontrado.');
        setResolvedRouteKey(targetKey);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, projectId]);

  async function syncProgress(next: {
    status: LessonStatus;
    completedStepIds: string[];
    challengePassed: boolean;
  }) {
    if (!data) return;
    setSavingProgress(true);
    try {
      const updated = await api.updateProjectProgress(data.project.id, {
        trackSlug: data.track.slug,
        status: next.status,
        completedStepIds: next.completedStepIds,
        challengePassed: next.challengePassed,
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              userState: {
                status: updated.status,
                completedStepIds: updated.completedStepIds,
                challengePassed: updated.challengePassed,
                updatedAt: updated.updatedAt,
              },
            }
          : prev
      );
    } finally {
      setSavingProgress(false);
    }
  }

  async function handleToggleStep(stepId: string) {
    if (!data) return;
    const currentSteps = data.userState.completedStepIds ?? [];
    const exists = currentSteps.includes(stepId);
    const nextSteps = exists
      ? currentSteps.filter((id) => id !== stepId)
      : [...currentSteps, stepId];
    const nextStatus: LessonStatus =
      nextSteps.length > 0 && data.userState.status === 'nao_iniciado'
        ? 'em_andamento'
        : data.userState.status;

    await syncProgress({
      status: nextStatus,
      completedStepIds: nextSteps,
      challengePassed: data.userState.challengePassed,
    });
  }

  async function handleToggleComplete() {
    if (!data) return;
    const nextStatus: LessonStatus =
      data.userState.status === 'concluido' ? 'em_andamento' : 'concluido';
    await syncProgress({
      status: nextStatus,
      completedStepIds: data.userState.completedStepIds,
      challengePassed: data.userState.challengePassed,
    });
  }

  async function handleProjectChallengePassed() {
    if (!data) return;
    const nextStatus: LessonStatus =
      data.userState.status === 'concluido' ? 'concluido' : 'em_andamento';
    await syncProgress({
      status: nextStatus,
      completedStepIds: data.userState.completedStepIds,
      challengePassed: true,
    });
  }

  const routeKey = `${slug ?? ''}:${projectId ?? ''}`;
  const effectiveLoading = loading || resolvedRouteKey !== routeKey;
  const isDataMatchingRoute = Boolean(
    data && data.project.id === projectId && data.track.slug === slug
  );

  if (!effectiveLoading && (error || !isDataMatchingRoute)) {
    return (
      <div className="card border-rose-200 bg-rose-50 p-6 text-rose-900 space-y-3">
        <h2 className="text-base font-bold">Erro ao carregar projeto</h2>
        <p className="text-sm">{error ?? 'Projeto não encontrado.'}</p>
        <Link to="/projetos" className="btn btn-secondary btn-sm">
          <ArrowLeft className="h-4 w-4" />
          Voltar ao Catálogo
        </Link>
      </div>
    );
  }

  const track = data?.track;
  const project = data?.project;
  const userState = data?.userState;
  const practice = project?.practice;
  const isWebMode =
    practice?.mode === 'web-html-css' ||
    practice?.mode === 'web-js' ||
    practice?.mode === 'web-ts';

  return (
    <PageContentGate
      loading={effectiveLoading}
      routeKey={routeKey}
      isDataMatchingRoute={isDataMatchingRoute}
      label="Preparando estúdio do projeto..."
    >
      {track && project && userState && practice && (
        <div className="space-y-5">
      <header className="card p-4">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <Link to="/projetos" className="hover:text-brand-700 hover:underline">
                Projetos
              </Link>
              <span>/</span>
              <Link
                to={`/trilhas/${track.slug}?tab=projects`}
                className="hover:text-brand-700 hover:underline"
              >
                {track.name}
              </Link>
            </div>
            <h1 className="text-xl font-bold text-slate-900">{project.title}</h1>
            <p className="text-xs text-slate-600">{project.tagline}</p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <LevelBadge level={project.difficulty} />
              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                <Clock className="h-3.5 w-3.5" />
                {project.estimatedHours}h estimadas
              </span>
              <LessonStatusBadge status={userState.status} />
              {userState.challengePassed && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  <Trophy className="h-3 w-3" />
                  Código validado
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleComplete}
            disabled={savingProgress}
            className={`btn btn-sm ${
              userState.status === 'concluido' ? 'btn-emerald' : 'btn-primary'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {userState.status === 'concluido' ? 'Projeto Concluído' : 'Concluir Projeto'}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Pane: Spec, Steps & References */}
        <section className="lg:col-span-5 space-y-4" aria-label="Especificação do projeto">
          <div className="card p-5 space-y-5">
            <div className="flex flex-wrap gap-1.5">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700"
                >
                  {tech}
                </span>
              ))}
            </div>

            <MarkdownRenderer content={project.overviewMarkdown} />

            {project.learningOutcomes.length > 0 && (
              <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-brand-800">
                  <Target className="h-4 w-4" />
                  O que você vai praticar
                </div>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-700">
                  {project.learningOutcomes.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Interactive Steps Checklist */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-700">
                  <ListChecks className="h-4 w-4 text-brand-600" />
                  Roteiro de Construção ({userState.completedStepIds.length}/{project.steps.length})
                </span>
              </div>

              <ul className="space-y-2">
                {project.steps.map((step, idx) => {
                  const checked = userState.completedStepIds.includes(step.id);
                  return (
                    <li
                      key={step.id}
                      className={`rounded-xl border p-3 transition-colors ${
                        checked
                          ? 'border-emerald-200 bg-emerald-50/40'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <label className="flex cursor-pointer items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => void handleToggleStep(step.id)}
                          className="mt-1"
                        />
                        <div className="space-y-1 text-xs">
                          <span className="font-bold text-slate-900">
                            Passo {idx + 1}: {step.title}
                          </span>
                          <p className="text-slate-600">{step.descriptionMarkdown}</p>
                          <p className="font-medium text-brand-700">
                            Entregável: {step.deliverable}
                          </p>
                        </div>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>

            {project.references.length > 0 && (
              <div className="border-t border-slate-100 pt-3 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Referências Técnicas
                </h3>
                <ul className="space-y-1">
                  {project.references.map((ref, idx) => (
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
        </section>

        {/* Right Pane: Studio */}
        <section className="lg:col-span-7" aria-label="Estúdio do projeto">
          {practice.mode === 'arch-case' ? (
            <ArchitectureCaseStudio
              trackSlug={track.slug}
              title={practice.title}
              instructions={practice.instructions}
              filename={practice.files.filename}
              initialCode={practice.files.code}
              solutionCode={practice.solutionCode}
              checks={practice.checks}
              defaultTab="case"
              onChallengePassed={handleProjectChallengePassed}
              onSaveSnippet={async (payload) => {
                await api.createSnippet({
                  trackSlug: track.slug,
                  lessonId: null,
                  ...payload,
                });
              }}
            />
          ) : isWebMode ? (
            <WebPlaygroundStudio
              mode={practice.mode as 'web-html-css' | 'web-js' | 'web-ts'}
              trackSlug={track.slug}
              title={practice.title}
              instructions={practice.instructions}
              filename={practice.files.filename}
              initialCode={practice.files.code}
              initialHtml={practice.files.html ?? ''}
              initialCss={practice.files.css ?? ''}
              solutionHtml={practice.solutionHtml}
              solutionCss={practice.solutionCss}
              solutionCode={practice.solutionCode}
              expectedConsoleOutput={practice.expectedConsoleOutput}
              checks={practice.checks}
              onChallengePassed={handleProjectChallengePassed}
              onSaveSnippet={async (payload) => {
                await api.createSnippet({
                  trackSlug: track.slug,
                  lessonId: null,
                  ...payload,
                });
              }}
            />
          ) : (
            <LocalLabStudio
              mode={practice.mode as 'local-node' | 'local-php' | 'local-python'}
              trackSlug={track.slug}
              title={practice.title}
              instructions={practice.instructions}
              filename={practice.files.filename}
              initialCode={practice.files.code}
              solutionCode={practice.solutionCode}
              expectedConsoleOutput={practice.expectedConsoleOutput}
              checks={practice.checks}
              localLab={practice.localLab}
              onChallengePassed={handleProjectChallengePassed}
              onSaveSnippet={async (payload) => {
                await api.createSnippet({
                  trackSlug: track.slug,
                  lessonId: null,
                  ...payload,
                });
              }}
            />
          )}
        </section>
      </div>
        </div>
      )}
    </PageContentGate>
  );
}
