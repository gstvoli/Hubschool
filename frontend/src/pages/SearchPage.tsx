import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { api } from '../api/client';
import type { SearchResultItem, TrackSlug } from '../types/hubschool';
import { PageLoader } from '../components/PageLoader';

const TYPE_META: Record<
  SearchResultItem['type'],
  { label: string; badgeClass: string; tab?: string }
> = {
  lesson: {
    label: 'Aula',
    badgeClass: 'bg-brand-100 text-brand-800',
  },
  exercise: {
    label: 'Exercício',
    badgeClass: 'bg-purple-100 text-purple-800',
  },
  project: {
    label: 'Projeto',
    badgeClass: 'bg-sky-100 text-sky-800',
  },
  cheatsheet: {
    label: 'Cheatsheet',
    badgeClass: 'bg-indigo-100 text-indigo-800',
    tab: 'cheatsheet',
  },
  pitfall: {
    label: 'Armadilha',
    badgeClass: 'bg-amber-100 text-amber-800',
    tab: 'pitfalls',
  },
  glossary: {
    label: 'Glossário',
    badgeClass: 'bg-emerald-100 text-emerald-800',
    tab: 'cheatsheet',
  },
};

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') ?? '';
  const urlTrack = (searchParams.get('track') ?? '') as TrackSlug | '';

  const [queryInput, setQueryInput] = useState(urlQuery);
  const [trackFilter, setTrackFilter] = useState<TrackSlug | ''>(urlTrack);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    setQueryInput(urlQuery);
    setTrackFilter(urlTrack);

    const trimmed = urlQuery.trim();
    if (!trimmed) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    let active = true;
    setLoading(true);
    setHasSearched(true);
    api
      .search(trimmed, urlTrack || undefined)
      .then((res) => {
        if (!active) return;
        setResults(res.results);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Erro ao executar busca.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [urlQuery, urlTrack]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = queryInput.trim();
    if (!trimmed) return;
    const next: Record<string, string> = { q: trimmed };
    if (trackFilter) next.track = trackFilter;
    setSearchParams(next);
  }

  function buildResultLink(item: SearchResultItem): string {
    if (item.type === 'lesson' && item.lessonId) {
      return `/trilhas/${item.trackSlug}/aulas/${item.lessonId}`;
    }
    if (item.type === 'exercise' && item.lessonId) {
      return `/trilhas/${item.trackSlug}/aulas/${item.lessonId}?tab=exercises`;
    }
    if (item.type === 'project' && item.projectId) {
      return `/trilhas/${item.trackSlug}/projetos/${item.projectId}`;
    }
    const tab = TYPE_META[item.type].tab;
    return tab ? `/trilhas/${item.trackSlug}?tab=${tab}` : `/trilhas/${item.trackSlug}`;
  }

  return (
    <div className="space-y-6">
      <section className="card p-6 space-y-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Busca Global no Hubschool</h1>
          <p className="mt-1 text-xs text-slate-600">
            Pesquise por aulas, exercícios, projetos, cheatsheets, armadilhas comuns e termos do glossário em todas as trilhas.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Ex.: grid, event loop, strict_types, generics, pdo..."
              aria-label="Termo de busca"
              className="input pl-9"
              required
            />
          </div>

          <select
            value={trackFilter}
            onChange={(e) => setTrackFilter(e.target.value as TrackSlug | '')}
            aria-label="Filtrar trilha na busca"
            className="input sm:w-48"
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

          <button type="submit" className="btn btn-primary shrink-0">
            <Search className="h-4 w-4" />
            Buscar
          </button>
        </form>
      </section>

      {error && (
        <div className="card border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading && <PageLoader compact label="Buscando conteúdos..." />}

      {!loading && hasSearched && (
        <section aria-label="Resultados da busca" className="space-y-3">
          <p className="text-xs font-medium text-slate-500">
            {results.length} resultado(s) para &quot;{urlQuery}&quot;
          </p>

          {results.length === 0 ? (
            <div className="card p-6 text-center text-sm text-slate-500">
              Nenhum conteúdo encontrado. Tente palavras-chave mais amplas ou remova o filtro de trilha.
            </div>
          ) : (
            <ul className="space-y-3">
              {results.map((item, idx) => {
                const meta = TYPE_META[item.type] ?? TYPE_META.lesson;
                return (
                  <li key={`${item.trackSlug}-${item.type}-${idx}`} className="card p-4">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                          <span className="text-xs font-medium text-slate-500">
                            {item.trackName}
                          </span>
                        </div>
                        <Link
                          to={buildResultLink(item)}
                          className="block text-sm font-bold text-slate-900 hover:text-brand-700 hover:underline"
                        >
                          {item.title}
                        </Link>
                        <p className="text-xs text-slate-600">{item.excerpt}</p>
                      </div>

                      <Link
                        to={buildResultLink(item)}
                        className="btn btn-secondary btn-sm shrink-0"
                      >
                        Abrir
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
