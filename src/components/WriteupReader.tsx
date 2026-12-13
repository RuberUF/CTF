import React, { useMemo } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import { ChallengeEntry } from '../data/ctfData';
import { extractHeadings, MarkdownRenderer } from './MarkdownRenderer';

interface WriteupReaderProps {
  challenge: ChallengeEntry;
  onBack: () => void;
  onSelectChallenge: (slug: string) => void;
  prevChallenge: ChallengeEntry | null;
  nextChallenge: ChallengeEntry | null;
}

export function WriteupReader({
  challenge,
  onBack,
  onSelectChallenge,
  prevChallenge,
  nextChallenge,
}: WriteupReaderProps) {
  const headings = useMemo(() => extractHeadings(challenge.markdown), [challenge.markdown]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Barra contextual */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-stone-200 dark:border-stone-800">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white rounded-md border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161920] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Todos los retos</span>
          </button>
          <nav
            aria-label="Ruta del reto"
            className="hidden sm:flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400 truncate"
          >
            <span>{challenge.category}</span>
            <span aria-hidden="true">/</span>
            <span className="text-stone-900 dark:text-stone-200 font-medium truncate">
              {challenge.title}
            </span>
          </nav>
        </div>

        <span className="font-mono text-xs text-stone-500 dark:text-stone-400 whitespace-nowrap shrink-0">
          ESPAÑOL.md
        </span>
      </div>

      {/* Columna principal + panel lateral */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-12 pt-8 items-start">
        <article className="min-w-0 max-w-[74ch]">
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-stone-400 mb-4 font-mono">
            <span>Reto #{challenge.id}</span>
            <span aria-hidden="true">·</span>
            <span>{challenge.category}</span>
            <span aria-hidden="true">·</span>
            <span>{challenge.currentPoints} pts</span>
            <span aria-hidden="true">·</span>
            <span>{challenge.verificationLabel}</span>
          </div>

          <MarkdownRenderer content={challenge.markdown} />

          {/* Navegación anterior / siguiente */}
          <div className="mt-14 pt-8 border-t border-stone-200 dark:border-stone-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {prevChallenge ? (
              <button
                type="button"
                onClick={() => onSelectChallenge(prevChallenge.slug)}
                className="text-left p-4 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161920] hover:border-stone-400 dark:hover:border-stone-600 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400 mb-1">
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Reto anterior</span>
                </div>
                <div className="font-medium text-stone-900 dark:text-stone-100 truncate">
                  {prevChallenge.title}
                </div>
              </button>
            ) : (
              <div />
            )}

            {nextChallenge ? (
              <button
                type="button"
                onClick={() => onSelectChallenge(nextChallenge.slug)}
                className="text-right p-4 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161920] hover:border-stone-400 dark:hover:border-stone-600 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-end gap-1.5 text-xs text-stone-500 dark:text-stone-400 mb-1">
                  <span>Siguiente reto</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
                <div className="font-medium text-stone-900 dark:text-stone-100 truncate">
                  {nextChallenge.title}
                </div>
              </button>
            ) : (
              <div />
            )}
          </div>
        </article>

        {/* Ficha del reto */}
        <aside className="lg:sticky lg:top-24 space-y-8">
          <div className="p-5 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161920]">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-4">
              Ficha del reto
            </h2>
            <dl className="divide-y divide-stone-200/70 dark:divide-stone-800 text-sm">
              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <dt className="text-stone-500 dark:text-stone-400">ID Plataforma</dt>
                <dd className="font-mono font-medium text-stone-900 dark:text-stone-100">
                  #{challenge.id}
                </dd>
              </div>
              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <dt className="text-stone-500 dark:text-stone-400">Categoría</dt>
                <dd className="font-medium text-stone-900 dark:text-stone-100 text-right">
                  {challenge.category}
                </dd>
              </div>
              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <dt className="text-stone-500 dark:text-stone-400">Puntos dinámicos</dt>
                <dd className="font-mono font-medium text-stone-900 dark:text-stone-100">
                  {challenge.currentPoints} pts
                </dd>
              </div>
              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <dt className="text-stone-500 dark:text-stone-400">Valor al resolver</dt>
                <dd className="font-mono text-stone-700 dark:text-stone-300">
                  {challenge.initialValue} pts
                </dd>
              </div>
              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <dt className="text-stone-500 dark:text-stone-400">Resuelto (UTC)</dt>
                <dd className="font-mono text-stone-700 dark:text-stone-300">
                  2026-11-21 {challenge.solveTimeUtc}
                </dd>
              </div>
              <div className="py-2.5 space-y-1">
                <dt className="text-stone-500 dark:text-stone-400">Comprobación</dt>
                <dd className="font-medium text-stone-900 dark:text-stone-100">
                  {challenge.verificationLabel}
                </dd>
                <dd className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                  {challenge.verificationNote}
                </dd>
              </div>
            </dl>

            <div className="mt-4 pt-4 border-t border-stone-200 dark:border-stone-800">
              <a
                href={challenge.platformUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center justify-center gap-2 w-full px-3 py-2 text-xs font-medium rounded-md border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              >
                <span>Ver en Crate CTF</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {headings.length > 0 && (
            <div className="p-5 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161920]">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-3">
                Índice del writeup
              </h2>
              <nav aria-label="Tabla de contenidos" className="space-y-1.5">
                {headings.map((heading) => (
                  <a
                    key={heading.id}
                    href={`#${heading.id}`}
                    className={`block text-[13px] leading-snug text-stone-600 dark:text-stone-400 hover:text-blue-900 dark:hover:text-blue-400 transition-colors ${
                      heading.level === 3 ? 'pl-3' : ''
                    }`}
                  >
                    {heading.text}
                  </a>
                ))}
              </nav>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
