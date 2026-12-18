import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, FolderGit2, Trophy } from 'lucide-react';
import { api } from '../api/client';
import type { LessonLevel, TrackProjectSummary, TrackSlug } from '../types/hubschool';
import { LessonStatusBadge, LevelBadge } from '../components/StatusBadge';
import { PageContentGate } from '../components/PageLoader';

export function ProjectsCatalogPage() {
  const [projects, setProjects] = useState<
    (TrackProjectSummary & { trackSlug: TrackSlug; trackName: string })[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [trackFilter, setTrackFilter] = useState<string>('');
  const [difficultyFilter, setDifficultyFilter] = useState<LessonLevel | ''>('');
  const [techFilter, setTechFilter] = useState<string>('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getProjects()
      .then((res) => {
        if (!active) return;
        setProjects(res.projects);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Erro ao carregar projetos.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const allTechnologies = useMemo(() => {
    const set = new Set<string>();
    for (const proj of projects) {
      for (const tech of proj.technologies) {
        set.add(tech);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((proj) => {
      if (trackFilter && proj.trackSlug !== trackFilter) return false;
      if (difficultyFilter && proj.difficulty !== difficultyFilter) return false;
      if (
        techFilter &&
        !proj.technologies.some((t) => t.toLowerCase() === techFilter.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [projects, trackFilter, difficultyFilter, techFilter]);

  return (
    <PageContentGate
      loading={loading}
      routeKey="projects-catalog"
      isDataMatchingRoute={!loading}
      label="Carregando catálogo de projetos..."
    >
      <div className="space-y-6">
      <section className="card p-6 space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <FolderGit2 className="h-5 w-5 text-brand-600" />
              <h1 className="text-xl font-bold text-slate-900">
                Catálogo de Projetos Práticos ({projects.length})
              </h1>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Construa aplicações completas integrando HTML5, CSS3, JavaScript, TypeScript, Node.js e PHP com roteiro passo a passo.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="proj-track-filter" className="label">
              Trilha
            </label>
            <select
              id="proj-track-filter"
              value={trackFilter}
              onChange={(e) => setTrackFilter(e.target.value)}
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

          <div>
            <label htmlFor="proj-difficulty-filter" className="label">
              Dificuldade
            </label>
            <select
              id="proj-difficulty-filter"
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as LessonLevel | '')}
              className="input text-xs"
            >
              <option value="">Todos os níveis</option>
              <option value="iniciante">Iniciante</option>
              <option value="intermediario">Intermediário</option>
              <option value="avancado">Avançado</option>
            </select>
          </div>

          <div>
            <label htmlFor="proj-tech-filter" className="label">
              Tecnologia
            </label>
            <select
              id="proj-tech-filter"
              value={techFilter}
              onChange={(e) => setTechFilter(e.target.value)}
              className="input text-xs"
            >
              <option value="">Todas as tecnologias</option>
              {allTechnologies.map((tech) => (
                <option key={tech} value={tech}>
                  {tech}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {error && (
        <div className="card border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {filteredProjects.length === 0 ? (
        <div className="card p-6 text-center text-sm text-slate-500">
          Nenhum projeto corresponde aos filtros selecionados.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredProjects.map((proj) => (
            <article key={proj.id} className="card flex flex-col justify-between p-5 space-y-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
                      {proj.trackName}
                    </span>
                    <LevelBadge level={proj.difficulty} />
                  </div>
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
                  {proj.challengePassed && (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <Trophy className="h-3.5 w-3.5" />
                      Validado
                    </span>
                  )}
                </div>
                <Link
                  to={`/trilhas/${proj.trackSlug}/projetos/${proj.id}`}
                  className="btn btn-primary btn-sm"
                >
                  Abrir Projeto
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
      </div>
    </PageContentGate>
  );
}
