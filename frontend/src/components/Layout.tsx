import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Compass,
  FolderGit2,
  GraduationCap,
  Layers,
  Menu,
  Moon,
  Palette,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { THEMES, useTheme } from '../context/ThemeContext';

type TrackCategoryId = 'desenvolvimento' | 'arquitetura';

interface TrackCategoryGroup {
  id: TrackCategoryId;
  label: string;
  items: { slug: string; label: string }[];
}

const TRACK_CATEGORIES: TrackCategoryGroup[] = [
  {
    id: 'desenvolvimento',
    label: 'Desenvolvimento',
    items: [
      { slug: 'html-css', label: 'HTML & CSS' },
      { slug: 'javascript', label: 'JS' },
      { slug: 'typescript', label: 'TS' },
      { slug: 'nodejs', label: 'Node.js' },
      { slug: 'php', label: 'PHP' },
      { slug: 'python', label: 'Python' },
    ],
  },
  {
    id: 'arquitetura',
    label: 'Arquitetura',
    items: [{ slug: 'arquitetura-software', label: 'Arquitetura de Software' }],
  },
];

export function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, themeMeta, isDark, setTheme, toggleDarkLight } = useTheme();
  const [quickQuery, setQuickQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileTracksOpen, setMobileTracksOpen] = useState(true);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [tracksMenuOpen, setTracksMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<TrackCategoryId | null>(null);

  const themeMenuRef = useRef<HTMLDivElement | null>(null);
  const tracksMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      const target = e.target as Node;
      if (themeMenuRef.current && !themeMenuRef.current.contains(target)) {
        setThemeMenuOpen(false);
      }
      if (tracksMenuRef.current && !tracksMenuRef.current.contains(target)) {
        setTracksMenuOpen(false);
        setActiveCategory(null);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setThemeMenuOpen(false);
        setTracksMenuOpen(false);
        setActiveCategory(null);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    setTracksMenuOpen(false);
    setActiveCategory(null);
    setThemeMenuOpen(false);
  }, [location.pathname]);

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

  const dropdownItemClass = ({ isActive }: { isActive: boolean }) =>
    `flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
      isActive ? 'hs-nav-link-active' : 'hs-nav-link'
    }`;

  const isOnTrackRoute = location.pathname.startsWith('/trilhas/');
  const isCategoryRoute = (cat: TrackCategoryGroup) =>
    cat.items.some((item) => location.pathname.startsWith(`/trilhas/${item.slug}`));

  return (
    <div className="min-h-screen flex flex-col">
      <header className="hs-header sticky top-0 z-30 border-b backdrop-blur">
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

            <nav className="hidden lg:flex items-center gap-1" aria-label="Navegação principal">
              <NavLink to="/" end className={navClass}>
                <BookOpen className="h-4 w-4" />
                Dashboard
              </NavLink>

              {/* Dropdown Aninhado Trilhas -> Desenvolvimento / Arquitetura */}
              <div className="relative" ref={tracksMenuRef}>
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={tracksMenuOpen}
                  aria-label="Trilhas"
                  onClick={() => {
                    setThemeMenuOpen(false);
                    setTracksMenuOpen((prev) => {
                      const next = !prev;
                      if (!next) setActiveCategory(null);
                      return next;
                    });
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs xl:text-sm font-medium transition-colors whitespace-nowrap ${
                    tracksMenuOpen || isOnTrackRoute ? 'hs-nav-link-active' : 'hs-nav-link'
                  }`}
                >
                  <Layers className="h-4 w-4" />
                  <span>Trilhas</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      tracksMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {tracksMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Categorias de trilhas"
                    className="card hs-animate-dropdown-in absolute left-0 top-full mt-2 w-56 p-1.5 shadow-lg z-40 space-y-1"
                  >
                    {TRACK_CATEGORIES.map((cat) => {
                      const isCatActive = activeCategory === cat.id || isCategoryRoute(cat);
                      const CatIcon = cat.id === 'desenvolvimento' ? Code2 : Compass;
                      return (
                        <div
                          key={cat.id}
                          className="relative"
                          onMouseEnter={() => setActiveCategory(cat.id)}
                        >
                          <button
                            type="button"
                            role="menuitem"
                            aria-haspopup="menu"
                            aria-expanded={activeCategory === cat.id}
                            onClick={() => setActiveCategory(cat.id)}
                            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                              isCatActive ? 'hs-nav-link-active' : 'hs-nav-link'
                            }`}
                          >
                            <span className="inline-flex items-center gap-2">
                              <CatIcon className="h-3.5 w-3.5" />
                              <span>{cat.label}</span>
                            </span>
                            <ChevronRight
                              className={`h-3.5 w-3.5 transition-transform duration-150 ${
                                activeCategory === cat.id ? 'translate-x-0.5' : ''
                              }`}
                            />
                          </button>

                          {activeCategory === cat.id && (
                            <div className="absolute left-full top-0 pl-1.5 z-50">
                              <div
                                role="menu"
                                aria-label={`Ferramentas de ${cat.label}`}
                                className="card hs-animate-submenu-in w-60 p-1.5 shadow-lg space-y-0.5"
                              >
                                {cat.items.map((item) => (
                                  <NavLink
                                    key={item.slug}
                                    to={`/trilhas/${item.slug}`}
                                    className={dropdownItemClass}
                                    onClick={() => {
                                      setTracksMenuOpen(false);
                                      setActiveCategory(null);
                                    }}
                                  >
                                    <span>{item.label}</span>
                                  </NavLink>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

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
                onClick={() => {
                  setTracksMenuOpen(false);
                  setActiveCategory(null);
                  setThemeMenuOpen((prev) => !prev);
                }}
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
                  className="card hs-animate-dropdown-in absolute right-0 mt-2 w-60 p-2 shadow-lg z-40 space-y-1"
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
                        {selected && <Check className="h-3.5 w-3.5 hs-animate-pop-in" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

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
          <div className="hs-animate-slide-down border-t border-slate-200 px-4 py-3 lg:hidden space-y-3">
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
                  Playground &amp; Caderno
                </NavLink>
                <NavLink to="/busca" className={navClass} onClick={() => setMobileOpen(false)}>
                  Busca
                </NavLink>
              </div>

              <div
                className="rounded-lg border p-2 space-y-2"
                style={{ borderColor: 'var(--hs-border)' }}
              >
                <button
                  type="button"
                  onClick={() => setMobileTracksOpen((prev) => !prev)}
                  aria-expanded={mobileTracksOpen}
                  className="flex w-full items-center justify-between rounded-md px-2 py-1 text-xs font-semibold hs-nav-link"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5" />
                    Trilhas
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      mobileTracksOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {mobileTracksOpen && (
                  <div className="hs-animate-expand-in space-y-2.5 px-1 pb-1">
                    {TRACK_CATEGORIES.map((cat) => (
                      <div key={cat.id} className="space-y-1">
                        <p
                          className="text-[11px] font-bold uppercase tracking-wider"
                          style={{ color: 'var(--hs-text-muted)' }}
                        >
                          {cat.label}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {cat.items.map((item) => (
                            <NavLink
                              key={item.slug}
                              to={`/trilhas/${item.slug}`}
                              className={({ isActive }) =>
                                `inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                                  isActive ? 'hs-nav-link-active' : 'hs-nav-link'
                                }`
                              }
                              onClick={() => setMobileOpen(false)}
                            >
                              {item.label}
                            </NavLink>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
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
