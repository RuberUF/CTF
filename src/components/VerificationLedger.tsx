import React, { useState } from 'react';
import { ArchiveMetadata, VerificationTier } from '../data/ctfData';
import { MarkdownRenderer } from './MarkdownRenderer';

interface VerificationLedgerProps {
  archive: ArchiveMetadata;
  onSelectChallenge: (slug: string) => void;
}

const TIER_GROUPS: Array<{
  tier: VerificationTier;
  title: string;
  description: string;
}> = [
  {
    tier: 'offline-exact',
    title: 'Re-ejecutados en local contra archivos (7)',
    description:
      'Se volvieron a correr los scripts en local contra los ficheros del reto y sacaron la flag confirmada exacta.',
  },
  {
    tier: 'offline-toolchain',
    title: 'Verificados offline con herramientas extra (2)',
    description:
      'Comprobados en local tras instalar librerías específicas (liblzo2, rzip, lzip, cramjam y zxing-cpp).',
  },
  {
    tier: 'visual-human',
    title: 'Visual / a ojo (1)',
    description:
      'Anillos concéntricos leídos de dentro hacia fuera; frase de Malebolge confirmada por la organización.',
  },
  {
    tier: 'osint-verified',
    title: 'OSINT y confirmados en plataforma (5)',
    description:
      'Contrastados directamente contra respuestas de plataforma y registros de la organización.',
  },
  {
    tier: 'remote-service',
    title: 'Servicios remotos (17)',
    description:
      'La flag vive en el servidor del evento; el writeup deja documentada la secuencia y prueba en terminal.',
  },
];

export function VerificationLedger({ archive, onSelectChallenge }: VerificationLedgerProps) {
  const [showFullAuditDoc, setShowFullAuditDoc] = useState(false);

  return (
    <section className="space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-stone-200 dark:border-stone-800">
        <div>
          <p className="text-xs font-mono text-stone-500 dark:text-stone-400 mb-2">
            Auditoría post-evento · {archive.verificationDate}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-stone-950 dark:text-stone-50 [text-wrap:balance]">
            Comprobación y Desempate de Candidatas
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setShowFullAuditDoc((prev) => !prev)}
          className="px-4 py-2 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#161920] text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
        >
          {showFullAuditDoc ? 'Ver resumen por bloques' : 'Leer README de verificación completo'}
        </button>
      </div>

      {showFullAuditDoc ? (
        <div className="max-w-[76ch]">
          <MarkdownRenderer content={archive.verificationMd} />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {TIER_GROUPS.map((group) => {
              const items = archive.challenges.filter(
                (c) => c.verificationTier === group.tier
              );
              return (
                <div
                  key={group.tier}
                  className="p-6 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161920] flex flex-col justify-between"
                >
                  <div>
                    <h3 className="font-semibold text-stone-900 dark:text-stone-100 text-base mb-2">
                      {group.title}
                    </h3>
                    <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed mb-5">
                      {group.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-x-3 gap-y-1.5 pt-4 border-t border-stone-200/70 dark:border-stone-800 text-xs">
                    {items.map((item) => (
                      <button
                        key={item.slug}
                        type="button"
                        onClick={() => onSelectChallenge(item.slug)}
                        className="font-mono text-blue-900 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        {item.slug}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="font-display text-xl font-semibold text-stone-900 dark:text-stone-100">
                Conflictos resueltos entre ejecuciones
              </h3>
              <p className="text-sm text-stone-600 dark:text-stone-400 mt-1 max-w-3xl">
                22 retos salieron unánimes a la primera. En estos {archive.conflicts.length} donde
                había dudas (letras suecas con diéresis, mayúsculas o falsos positivos de rejillas),
                se contrastó con el validador local o las respuestas confirmadas.
              </p>
            </div>

            <div className="overflow-x-auto rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161920]">
              <table className="w-full text-left border-collapse text-sm">
                <thead className="bg-stone-100/80 dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 text-xs font-medium text-stone-600 dark:text-stone-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Carpeta del reto</th>
                    <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">
                      Candidatas distintas
                    </th>
                    <th className="px-4 py-3 font-semibold">Resolución final</th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200/70 dark:divide-stone-800">
                  {archive.conflicts.map((row) => (
                    <tr
                      key={row.slug}
                      className="hover:bg-stone-50 dark:hover:bg-stone-800/40 transition-colors"
                    >
                      <td className="px-4 py-3 font-mono text-xs">
                        <button
                          type="button"
                          onClick={() => onSelectChallenge(row.slug)}
                          className="text-blue-900 dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          {row.slug}
                        </button>
                      </td>
                      <td className="px-4 py-3 font-mono text-right tabular-nums text-stone-700 dark:text-stone-300">
                        {row.distinctCandidates}
                      </td>
                      <td className="px-4 py-3 text-stone-700 dark:text-stone-300">
                        {row.agreementSummary}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-medium text-emerald-800 dark:text-emerald-400 whitespace-nowrap">
                        {row.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
