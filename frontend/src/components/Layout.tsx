import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Check,
  Code2,
  Compass,
  FolderGit2,
  GraduationCap,
  Menu,
  Moon,
  Palette,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { THEMES, useTheme } from '../context/ThemeContext';

const DEV_TRACKS = [
  { slug: 'html-css', label: 'HTML & CSS' },
  { slug: 'javascript', label: 'JS' },
  { slug: 'typescript', label: 'TS' },
  { slug: 'nodejs', label: 'Node.js' },
  { slug: 'php', label: 'PHP' },
];

const ARCH_TRACKS = [
  { slug: 'arquitetura-software', label: 'Arquitetura de Software' },
];

export function Layout() {
  const navigate = useNavigate();
  const { theme, themeMeta, isDark, setTheme, toggleDarkLight } = useTheme();
  const [quickQuery, setQuickQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const themeMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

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
    `inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs xl:text-sm font-medium transition-colors whitespace-nowrap ${
      isActive ? 'hs-nav-link-active' : 'hs-nav-link'
    }`;

  const subNavClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
      isActive ? 'hs-nav-link-active' : 'hs-nav-link'
    }`;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="hs-header sticky top-0 z-30 border-b backdrop-blur">
        {/* Linha principal do cabeçalho */}
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4 min-w-0">
            <Link
              to="/"
              className="flex items-center gap-2.5 hover:opacity-90 shrink-0"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <span className="block text-base font-bold tracking-tight">Hubschool</span>
                <span className="hidden sm:block text-[11px] font-medium text-slate-500">
                  Estúdio Local v2.1
                </span>
              </div>
            </Link>

            <nav className="hidden xl:flex items-center gap-1" aria-label="Navegação principal">
              <NavLink to="/" end className={navClass}>
                <BookOpen className="h-4 w-4" />
                Dashboard
              </NavLink>
              <NavLink to="/projetos" className={navClass}>
                <FolderGit2 className="h-4 w-4" />
                Projetos
              </NavLink>
              <NavLink to="/playground" className={navClass}>
                <Code2 className="h-4 w-4" />
                Playground
              </NavLink>
              <NavLink to="/busca" className={navClass}>
                <Search className="h-4 w-4" />
                Busca
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <form onSubmit={handleQuickSearch} className="hidden lg:flex items-center relative">
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Buscar aula, projeto..."
                aria-label="Busca rápida"
                className="input w-48 py-1.5 pl-9 pr-3 text-xs"
              />
            </form>

            {/* Quick Light/Dark Toggle */}
            <button
              type="button"
              onClick={toggleDarkLight}
              aria-label="Alternar modo claro e escuro"
              title={isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
              className="btn btn-secondary btn-sm px-2.5"
            >
              {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
              <span className="hidden sm:inline">{isDark ? 'Claro' : 'Escuro'}</span>
            </button>

            {/* 7-Theme Picker */}
            <div className="relative" ref={themeMenuRef}>
              <button
                type="button"
                onClick={() => setThemeMenuOpen((prev) => !prev)}
                aria-label="Selecionar tema"
                aria-expanded={themeMenuOpen}
                className="btn btn-secondary btn-sm px-2.5"
              >
                <Palette className="h-4 w-4" />
                <span className="hidden md:inline">{themeMeta.label}</span>
              </button>

              {themeMenuOpen && (
                <div
                  role="menu"
                  aria-label="Temas disponíveis"
                  className="card absolute right-0 mt-2 w-60 p-2 shadow-lg z-40 space-y-1"
                >
                  <p className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Tema da Interface (7)
                  </p>
                  {THEMES.map((item) => {
                    const selected = theme === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={selected}
                        onClick={() => {
                          setTheme(item.id);
                          setThemeMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                          selected ? 'hs-nav-link-active' : 'hs-nav-link'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span className="flex items-center -space-x-1" aria-hidden="true">
                            {item.swatches.map((hex, idx) => (
                              <span
                                key={idx}
                                className="h-3.5 w-3.5 rounded-full border border-slate-400/50"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </span>
                          <span>{item.label}</span>
                        </span>
                        {selected && <Check className="h-3.5 w-3.5" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="btn btn-ghost p-2 xl:hidden"
              aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Segunda faixa: categorias Desenvolvimento vs Arquitetura */}
        <div
          className="hidden xl:block border-t"
          style={{
            borderColor: 'var(--hs-border)',
            backgroundColor: 'var(--hs-surface-alt)',
          }}
        >
          <nav
            aria-label="Trilhas por categoria"
            className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-1.5 sm:px-6"
          >
            <div className="flex items-center gap-2" role="group" aria-label="Desenvolvimento">
              <span
                className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider"
                style={{ color: 'var(--hs-text-muted)' }}
              >
                <Code2 className="h-3.5 w-3.5" />
                Desenvolvimento
              </span>
              <div className="flex items-center gap-1">
                {DEV_TRACKS.map((track) => (
                  <NavLink
                    key={track.slug}
                    to={`/trilhas/${track.slug}`}
                    className={subNavClass}
                  >
                    {track.label}
                  </NavLink>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2" role="group" aria-label="Arquitetura">
              <span
                className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider"
                style={{ color: 'var(--hs-text-muted)' }}
              >
                <Compass className="h-3.5 w-3.5" />
                Arquitetura
              </span>
              <div className="flex items-center gap-1">
                {ARCH_TRACKS.map((track) => (
                  <NavLink
                    key={track.slug}
                    to={`/trilhas/${track.slug}`}
                    className={subNavClass}
                  >
                    {track.label}
                  </NavLink>
                ))}
              </div>
            </div>
          </nav>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 px-4 py-3 xl:hidden space-y-3">
            <form onSubmit={handleQuickSearch} className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Buscar aula, projeto..."
                className="input pl-9"
              />
            </form>
            <nav className="space-y-3" aria-label="Menu mobile">
              <div className="flex flex-wrap gap-1.5">
                <NavLink to="/" end className={navClass} onClick={() => setMobileOpen(false)}>
                  Dashboard
                </NavLink>
                <NavLink
                  to="/projetos"
                  className={navClass}
                  onClick={() => setMobileOpen(false)}
                >
                  Projetos
                </NavLink>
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
              </div>

              <div className="space-y-1.5">
                <p
                  className="text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: 'var(--hs-text-muted)' }}
                >
                  Desenvolvimento
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {DEV_TRACKS.map((track) => (
                    <NavLink
                      key={track.slug}
                      to={`/trilhas/${track.slug}`}
                      className={subNavClass}
                      onClick={() => setMobileOpen(false)}
                    >
                      {track.label}
                    </NavLink>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <p
                  className="text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: 'var(--hs-text-muted)' }}
                >
                  Arquitetura
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {ARCH_TRACKS.map((track) => (
                    <NavLink
                      key={track.slug}
                      to={`/trilhas/${track.slug}`}
                      className={subNavClass}
                      onClick={() => setMobileOpen(false)}
                    >
                      {track.label}
                    </NavLink>
                  ))}
                </div>
              </div>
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
