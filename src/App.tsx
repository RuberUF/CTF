import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { archiveData, ChallengeEntry, VerificationTier } from './data/ctfData';
import { WriteupReader } from './components/WriteupReader';
import { VerificationLedger } from './components/VerificationLedger';

type ActiveSection = 'overview' | 'challenges' | 'verification';
type SortField = 'time' | 'title' | 'category' | 'points' | 'verification';
type SortDir = 'asc' | 'desc';

const CATEGORIES = [
  'Todas',
  'Explotación',
  'Forense',
  'Criptografía',
  'Reversing',
  'Web',
  'OSINT',
  'Otros',
];

const VERIFICATION_FILTERS: Array<{ id: 'all' | VerificationTier; label: string }> = [
  { id: 'all', label: 'Todos los métodos' },
  { id: 'offline-exact', label: 'Reproducido offline' },
  { id: 'offline-toolchain', label: 'Toolchain verificada' },
  { id: 'visual-human', label: 'Visual / A ojo' },
  { id: 'osint-verified', label: 'OSINT / Plataforma' },
  { id: 'remote-service', label: 'Servicio remoto' },
];

export function App() {
  const [isDark, setIsDark] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<ActiveSection>('overview');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [selectedTier, setSelectedTier] = useState<'all' | VerificationTier>('all');
  const [sortField, setSortField] = useState<SortField>('time');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const challengesSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#challenge/')) {
        const slug = decodeURIComponent(hash.replace('#challenge/', ''));
        const exists = archiveData.challenges.some((c) => c.slug === slug);
        if (exists) {
          setSelectedSlug(slug);
          window.scrollTo({ top: 0, behavior: 'auto' });
          return;
        }
      }
      setSelectedSlug(null);
      if (hash === '#verification') setActiveSection('verification');
      else if (hash === '#challenges') setActiveSection('challenges');
      else setActiveSection('overview');
    };

    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const openChallenge = (slug: string) => {
    setSelectedSlug(slug);
    window.location.hash = `challenge/${encodeURIComponent(slug)}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeChallenge = () => {
    setSelectedSlug(null);
    window.location.hash = 'challenges';
  };

  const navigateToSection = (section: ActiveSection, focusSearch = false) => {
    setSelectedSlug(null);
    setActiveSection(section);
    window.location.hash = section;

    if (section === 'challenges' && challengesSectionRef.current) {
      window.setTimeout(() => {
        challengesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (focusSearch) {
          searchInputRef.current?.focus();
        }
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'points' || field === 'time' ? 'desc' : 'asc');
    }
  };

  const filteredChallenges = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = archiveData.challenges.filter((c) => {
      if (selectedCategory !== 'Todas' && c.category !== selectedCategory) return false;
      if (selectedTier !== 'all' && c.verificationTier !== selectedTier) return false;

      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.markdown.toLowerCase().includes(q)
      );
    });

    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'time':
          cmp = a.solveTimeLocal.localeCompare(b.solveTimeLocal);
          break;
        case 'title':
          cmp = a.title.localeCompare(b.title);
          break;
        case 'category':
          cmp = a.category.localeCompare(b.category);
          break;
        case 'points':
          cmp = a.currentPoints - b.currentPoints;
          break;
        case 'verification':
          cmp = a.verificationLabel.localeCompare(b.verificationLabel);
          break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return sorted;
  }, [searchQuery, selectedCategory, selectedTier, sortField, sortDir]);

  const activeChallenge: ChallengeEntry | null = useMemo(() => {
    if (!selectedSlug) return null;
    return archiveData.challenges.find((c) => c.slug === selectedSlug) ?? null;
  }, [selectedSlug]);

  const { prevChallenge, nextChallenge } = useMemo(() => {
    if (!activeChallenge) return { prevChallenge: null, nextChallenge: null };
    const list = filteredChallenges.some((c) => c.slug === activeChallenge.slug)
      ? filteredChallenges
      : archiveData.challenges;
    const idx = list.findIndex((c) => c.slug === activeChallenge.slug);
    return {
      prevChallenge: idx > 0 ? list[idx - 1] : null,
      nextChallenge: idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null,
    };
  }, [activeChallenge, filteredChallenges]);

  const offlineCount = useMemo(
    () =>
      archiveData.challenges.filter(
        (c) =>
          c.verificationTier === 'offline-exact' ||
          c.verificationTier === 'offline-toolchain'
      ).length,
    []
  );

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="w-3.5 h-3.5 opacity-40" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-blue-900 dark:text-blue-400" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-blue-900 dark:text-blue-400" />
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-stone-900 dark:bg-[#0F1115] dark:text-stone-100 transition-colors duration-200">
      {/* Barra superior 3 zonas */}
      <header className="sticky top-0 z-30 border-b border-stone-200 dark:border-stone-800 bg-[#FAF9F6]/95 dark:bg-[#0F1115]/95 backdrop-blur-sm">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigateToSection('overview')}
            className="font-display text-lg sm:text-xl font-semibold tracking-tight text-stone-950 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Crate CTF 2026
          </button>

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600 dark:text-stone-400"
          >
            <button
              type="button"
              onClick={() => navigateToSection('overview')}
              className={`hover:text-stone-950 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !selectedSlug && activeSection === 'overview'
                  ? 'text-stone-950 dark:text-white underline'
                  : ''
              }`}
            >
              Resumen
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('challenges')}
              className={`hover:text-stone-950 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedSlug || activeSection === 'challenges'
                  ? 'text-stone-950 dark:text-white underline'
                  : ''
              }`}
            >
              Retos
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('verification')}
              className={`hover:text-stone-950 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !selectedSlug && activeSection === 'verification'
                  ? 'text-stone-950 dark:text-white underline'
                  : ''
              }`}
            >
              Verificación
            </button>
          </nav>

          <button
            type="button"
            onClick={() => navigateToSection('challenges', true)}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Explorar Writeups
          </button>
        </div>
      </header>

      <main className="flex-1">
        {activeChallenge ? (
          <WriteupReader
            challenge={activeChallenge}
            onBack={closeChallenge}
            onSelectChallenge={openChallenge}
            prevChallenge={prevChallenge}
            nextChallenge={nextChallenge}
          />
        ) : (
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
            {(activeSection === 'overview' || activeSection === 'challenges') && (
              <>
                <section className="space-y-10">
                  <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-10 items-start">
                    <div className="space-y-5">
                      <p className="text-xs font-mono text-stone-500 dark:text-stone-400">
                        {archiveData.placementLabel} · Archivo en Español · Flags censuradas
                      </p>
                      <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-stone-950 dark:text-white leading-[1.1] [text-wrap:balance]">
                        Writeups del Crate CTF 2026
                      </h1>
                      <p className="text-base sm:text-lg text-stone-600 dark:text-stone-400 leading-relaxed max-w-2xl">
                        Apuntes directos de los 32 retos resueltos en el Crate CTF 2026 (2.º puesto
                        en categoría Gymnasium con 8.792 puntos). Explicados sin rodeos, con los
                        comandos reales y capturas de terminal sobre fondo transparente para
                        reproducirlos sin perder el tiempo.
                      </p>
                    </div>

                    <div className="p-6 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161920] space-y-3">
                      <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                        Cómo se sacó todo
                      </h2>
                      <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                        Automatizando lo pesado en paralelo por NFS y validando siempre en local o
                        a mano antes de mandar la flag, sobre todo en los retos de estego visual,
                        audio y OSINT con letras suecas.
                      </p>
                    </div>
                  </div>

                  {/* Métricas en fila completa */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-stone-200 dark:border-stone-800 divide-y lg:divide-y-0 lg:divide-x divide-stone-200 dark:divide-stone-800 bg-white dark:bg-[#161920] rounded-lg border">
                    <div className="p-6">
                      <div className="text-xs text-stone-500 dark:text-stone-400 mb-1">
                        Retos resueltos
                      </div>
                      <div className="font-mono text-2xl sm:text-3xl font-semibold text-stone-950 dark:text-white tabular-nums">
                        {archiveData.totalSolves} / 32
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="text-xs text-stone-500 dark:text-stone-400 mb-1">
                        Puesto (Gymnasium)
                      </div>
                      <div className="font-mono text-2xl sm:text-3xl font-semibold text-stone-950 dark:text-white tabular-nums">
                        2.º
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="text-xs text-stone-500 dark:text-stone-400 mb-1">
                        Puntos totales
                      </div>
                      <div className="font-mono text-2xl sm:text-3xl font-semibold text-stone-950 dark:text-white tabular-nums">
                        {archiveData.totalPoints.toLocaleString('es-ES')}
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="text-xs text-stone-500 dark:text-stone-400 mb-1">
                        Reproducidos offline
                      </div>
                      <div className="font-mono text-2xl sm:text-3xl font-semibold text-stone-950 dark:text-white tabular-nums">
                        {offlineCount}
                      </div>
                    </div>
                  </div>
                </section>

                {/* Catálogo de retos */}
                <section ref={challengesSectionRef} id="challenges" className="space-y-6 scroll-mt-24">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-stone-950 dark:text-white">
                        Índice de Retos
                      </h2>
                      <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
                        Mostrando {filteredChallenges.length} de {archiveData.challenges.length}{' '}
                        writeups en español (`ESPAÑOL.md`).
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsDark((prev) => !prev)}
                      aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                      className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161920] text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
                    >
                      {isDark ? (
                        <>
                          <Sun className="w-3.5 h-3.5" />
                          <span>Modo claro</span>
                        </>
                      ) : (
                        <>
                          <Moon className="w-3.5 h-3.5" />
                          <span>Modo oscuro</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Buscador y filtros */}
                  <div className="space-y-4 p-4 sm:p-5 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161920]">
                    <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_220px] gap-3">
                      <div className="relative">
                        <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          ref={searchInputRef}
                          type="search"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Buscar por reto, herramienta, offset o contenido del writeup..."
                          aria-label="Buscar retos y writeups"
                          className="w-full pl-10 pr-9 py-2.5 text-sm rounded-md border border-stone-200 dark:border-stone-700 bg-[#FAF9F6] dark:bg-[#0F1115] text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-blue-900/30 dark:focus:ring-blue-500/40"
                        />
                        {searchQuery && (
                          <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            aria-label="Limpiar búsqueda"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <select
                        value={selectedTier}
                        onChange={(e) =>
                          setSelectedTier(e.target.value as 'all' | VerificationTier)
                        }
                        aria-label="Filtrar por método de verificación"
                        className="px-3 py-2.5 text-sm rounded-md border border-stone-200 dark:border-stone-700 bg-[#FAF9F6] dark:bg-[#0F1115] text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-blue-900/30"
                      >
                        {VERIFICATION_FILTERS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                      {CATEGORIES.map((category) => {
                        const count =
                          category === 'Todas'
                            ? archiveData.challenges.length
                            : archiveData.challenges.filter((c) => c.category === category)
                                .length;
                        const active = selectedCategory === category;
                        return (
                          <button
                            key={category}
                            type="button"
                            onClick={() => setSelectedCategory(category)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              active
                                ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950'
                                : 'bg-stone-100 dark:bg-stone-800/70 text-stone-600 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white'
                            }`}
                          >
                            {category} ({count})
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Tabla de retos */}
                  {filteredChallenges.length === 0 ? (
                    <div className="p-12 text-center rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161920] space-y-3">
                      <p className="text-base font-medium text-stone-900 dark:text-stone-100">
                        Ningún reto coincide con esos filtros.
                      </p>
                      <p className="text-sm text-stone-500 dark:text-stone-400">
                        Prueba borrando la búsqueda o volviendo a Todas las categorías.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedCategory('Todas');
                          setSelectedTier('all');
                        }}
                        className="mt-2 px-4 py-2 text-xs font-medium rounded-md bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950 cursor-pointer"
                      >
                        Reiniciar filtros
                      </button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161920]">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead className="bg-stone-100/80 dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 text-xs font-medium text-stone-600 dark:text-stone-400">
                          <tr>
                            <th className="px-4 py-3 font-semibold">
                              <button
                                type="button"
                                onClick={() => handleSort('title')}
                                className="inline-flex items-center gap-1.5 hover:text-stone-950 dark:hover:text-white cursor-pointer whitespace-nowrap"
                              >
                                <span>Reto</span>
                                {renderSortIcon('title')}
                              </button>
                            </th>
                            <th className="px-4 py-3 font-semibold">
                              <button
                                type="button"
                                onClick={() => handleSort('category')}
                                className="inline-flex items-center gap-1.5 hover:text-stone-950 dark:hover:text-white cursor-pointer whitespace-nowrap"
                              >
                                <span>Categoría</span>
                                {renderSortIcon('category')}
                              </button>
                            </th>
                            <th className="px-4 py-3 font-semibold">
                              <button
                                type="button"
                                onClick={() => handleSort('verification')}
                                className="inline-flex items-center gap-1.5 hover:text-stone-950 dark:hover:text-white cursor-pointer whitespace-nowrap"
                              >
                                <span>Verificación</span>
                                {renderSortIcon('verification')}
                              </button>
                            </th>
                            <th className="px-4 py-3 font-semibold text-right">
                              <button
                                type="button"
                                onClick={() => handleSort('points')}
                                className="inline-flex items-center justify-end gap-1.5 hover:text-stone-950 dark:hover:text-white cursor-pointer whitespace-nowrap"
                              >
                                <span>Puntos</span>
                                {renderSortIcon('points')}
                              </button>
                            </th>
                            <th className="px-4 py-3 font-semibold text-right">
                              <button
                                type="button"
                                onClick={() => handleSort('time')}
                                className="inline-flex items-center justify-end gap-1.5 hover:text-stone-950 dark:hover:text-white cursor-pointer whitespace-nowrap"
                              >
                                <span>Hora</span>
                                {renderSortIcon('time')}
                              </button>
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-200/70 dark:divide-stone-800">
                          {filteredChallenges.map((c) => (
                            <tr
                              key={c.slug}
                              onClick={() => openChallenge(c.slug)}
                              className="group hover:bg-stone-50 dark:hover:bg-stone-800/40 transition-colors cursor-pointer"
                            >
                              <td className="px-4 py-3.5 max-w-md">
                                <div className="font-medium text-stone-950 dark:text-stone-100 group-hover:text-blue-900 dark:group-hover:text-blue-400 transition-colors">
                                  {c.title}
                                </div>
                                <div className="text-xs text-stone-500 dark:text-stone-400 truncate mt-0.5">
                                  {c.summary}
                                </div>
                              </td>
                              <td className="px-4 py-3.5 whitespace-nowrap text-stone-700 dark:text-stone-300">
                                {c.category}
                              </td>
                              <td className="px-4 py-3.5 whitespace-nowrap text-xs font-mono text-stone-600 dark:text-stone-400">
                                {c.verificationLabel}
                              </td>
                              <td className="px-4 py-3.5 text-right font-mono tabular-nums text-stone-900 dark:text-stone-100 whitespace-nowrap">
                                {c.currentPoints}
                              </td>
                              <td className="px-4 py-3.5 text-right font-mono tabular-nums text-stone-500 dark:text-stone-400 whitespace-nowrap">
                                {c.solveTimeLocal}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </>
            )}

            {(activeSection === 'overview' || activeSection === 'verification') && (
              <VerificationLedger
                archive={archiveData}
                onSelectChallenge={openChallenge}
              />
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-stone-200 dark:border-stone-800 mt-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-stone-500 dark:text-stone-400">
          <p>
            Crate CTF 2026 · 2.º puesto categoría Gymnasium · Writeups de un CTF terminado, flags
            censuradas.
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => navigateToSection('overview')}
              className="hover:text-stone-900 dark:hover:text-stone-200 cursor-pointer"
            >
              Resumen
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('verification')}
              className="hover:text-stone-900 dark:hover:text-stone-200 cursor-pointer"
            >
              Verificación
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
