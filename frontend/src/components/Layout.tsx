import { useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BookOpen, Code2, GraduationCap, Search, Menu, X } from 'lucide-react';

const NAV_TRACKS = [
  { slug: 'javascript', label: 'JS' },
  { slug: 'typescript', label: 'TS' },
  { slug: 'nodejs', label: 'Node.js' },
  { slug: 'php', label: 'PHP' },
];

export function Layout() {
  const navigate = useNavigate();
  const [quickQuery, setQuickQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleQuickSearch(event: FormEvent) {
    event.preventDefault();
    const trimmed = quickQuery.trim();
    if (!trimmed) {
      navigate('/busca');
      return;
    }
    navigate(`/busca?q=${encodeURIComponent(trimmed)}`);
    setMobileOpen(false);
  }

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-brand-50 text-brand-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className="flex items-center gap-2.5 text-slate-900 hover:opacity-90"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <span className="block text-base font-bold tracking-tight">Hubschool</span>
                <span className="hidden sm:block text-[11px] font-medium text-slate-500">
                  Estúdio Local de Programação
                </span>
              </div>
            </Link>

            <nav className="hidden lg:flex items-center gap-1" aria-label="Navegação principal">
              <NavLink to="/" end className={navClass}>
                <BookOpen className="h-4 w-4" />
                Dashboard
              </NavLink>
              <div className="mx-1 h-4 w-px bg-slate-200" />
              {NAV_TRACKS.map((track) => (
                <NavLink
                  key={track.slug}
                  to={`/trilhas/${track.slug}`}
                  className={navClass}
                >
                  {track.label}
                </NavLink>
              ))}
              <div className="mx-1 h-4 w-px bg-slate-200" />
              <NavLink to="/playground" className={navClass}>
                <Code2 className="h-4 w-4" />
                Playground & Caderno
              </NavLink>
              <NavLink to="/busca" className={navClass}>
                <Search className="h-4 w-4" />
                Busca
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <form onSubmit={handleQuickSearch} className="hidden md:flex items-center relative">
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Buscar aula, conceito..."
                aria-label="Busca rápida"
                className="w-56 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </form>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="btn btn-ghost p-2 lg:hidden"
              aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden space-y-3">
            <form onSubmit={handleQuickSearch} className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Buscar aula, conceito..."
                className="input pl-9"
              />
            </form>
            <nav className="flex flex-wrap gap-1.5" aria-label="Menu mobile">
              <NavLink to="/" end className={navClass} onClick={() => setMobileOpen(false)}>
                Dashboard
              </NavLink>
              {NAV_TRACKS.map((track) => (
                <NavLink
                  key={track.slug}
                  to={`/trilhas/${track.slug}`}
                  className={navClass}
                  onClick={() => setMobileOpen(false)}
                >
                  {track.label}
                </NavLink>
              ))}
              <NavLink
                to="/playground"
                className={navClass}
                onClick={() => setMobileOpen(false)}
              >
                Playground & Caderno
              </NavLink>
              <NavLink to="/busca" className={navClass} onClick={() => setMobileOpen(false)}>
                Busca
              </NavLink>
            </nav>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
