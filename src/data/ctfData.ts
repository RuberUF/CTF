export type VerificationTier =
  | 'offline-exact'
  | 'offline-toolchain'
  | 'visual-human'
  | 'osint-verified'
  | 'remote-service';

export interface ConflictRecord {
  slug: string;
  distinctCandidates: number;
  agreementSummary: string;
  status: string;
}

export interface ChallengeEntry {
  id: number;
  slug: string;
  title: string;
  category: string;
  platformUrl: string;
  initialValue: number;
  currentPoints: number;
  solveTimeLocal: string;
  solveTimeUtc: string;
  verificationTier: VerificationTier;
  verificationLabel: string;
  verificationNote: string;
  markdown: string;
  summary: string;
}

export interface ArchiveMetadata {
  eventTitle: string;
  placementLabel: string;
  totalSolves: number;
  totalPoints: number;
  verificationDate: string;
  overviewMd: string;
  verificationMd: string;
  conflicts: ConflictRecord[];
  challenges: ChallengeEntry[];
}

const markdownFiles = import.meta.glob('/crate_ctf/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const OFFLINE_EXACT_SLUGS = new Set([
  'komprimeringsalgoritm',
  'kubnyckeln',
  'litet-instruktionsspråk',
  'förhäxande-konst',
  'dolt-budskap',
  'ex-eller-android',
  'owls-and-dragons-i',
]);

const OFFLINE_TOOLCHAIN_SLUGS = new Set(['klappkaos', 'triqode']);
const VISUAL_HUMAN_SLUGS = new Set(['concentric']);
const OSINT_VERIFIED_SLUGS = new Set([
  'det-finns-ett-hus-i',
  'vad-heter-den',
  'tidpunkt',
  'frame',
  'vandraren',
]);

function getVerificationDetails(slug: string): {
  tier: VerificationTier;
  label: string;
  note: string;
} {
  if (OFFLINE_EXACT_SLUGS.has(slug)) {
    return {
      tier: 'offline-exact',
      label: 'Reproducido offline',
      note: 'Re-ejecutado en local contra los archivos del reto; sacó la flag exacta.',
    };
  }
  if (OFFLINE_TOOLCHAIN_SLUGS.has(slug)) {
    return {
      tier: 'offline-toolchain',
      label: 'Toolchain verificada',
      note: 'Verificado en local tras instalar decodificadores/descompresores específicos.',
    };
  }
  if (VISUAL_HUMAN_SLUGS.has(slug)) {
    return {
      tier: 'visual-human',
      label: 'Visual / A ojo',
      note: 'Decodificación visual reproducible a ojo; confirmado por organización.',
    };
  }
  if (OSINT_VERIFIED_SLUGS.has(slug)) {
    return {
      tier: 'osint-verified',
      label: 'OSINT / Plataforma',
      note: 'Confirmado en la plataforma o mediante registro de la organización.',
    };
  }
  return {
    tier: 'remote-service',
    label: 'Servicio remoto',
    note: 'Resuelto contra el servidor vivo del CTF; la flag real vive en remoto.',
  };
}

function extractSummary(md: string): string {
  const lines = md
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => {
      if (!l) return false;
      if (l.startsWith('#')) return false;
      if (l.startsWith('```')) return false;
      if (l.startsWith('![')) return false;
      if (l.startsWith('|')) return false;
      if (l.startsWith('**Categoría')) return false;
      return true;
    });

  for (const line of lines) {
    const cleaned = line
      .replace(/\*\*/g, '')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/^[-*]\s+/, '');
    if (cleaned.length > 30) {
      return cleaned.length > 160 ? `${cleaned.slice(0, 157)}...` : cleaned;
    }
  }
  return 'Notas técnicas de resolución y pruebas en terminal.';
}

function normalizeTitleKey(input: string): string {
  return input
    .toLowerCase()
    .replace(/[?]/g, '')
    .replace(/\s+/g, '-')
    .trim();
}

function parseRootReadme(raw: string): {
  solveRows: Map<
    string,
    {
      title: string;
      platformUrl: string;
      category: string;
      initialValue: number;
      solveTimeLocal: string;
    }
  >;
} {
  const solveRows = new Map<
    string,
    {
      title: string;
      platformUrl: string;
      category: string;
      initialValue: number;
      solveTimeLocal: string;
    }
  >();

  const lines = raw.split('\n');
  let inSolves = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('## Retos resueltos')) {
      inSolves = true;
      continue;
    }
    if (trimmed.startsWith('---')) {
      inSolves = false;
      continue;
    }

    if (
      !inSolves ||
      !trimmed.startsWith('|') ||
      trimmed.startsWith('|---') ||
      trimmed.startsWith('| Reto')
    ) {
      continue;
    }

    const cells = trimmed
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim());

    if (cells.length >= 4) {
      const linkMatch = cells[0].match(/\[([^\]]+)\]\(([^)]+)\)/);
      if (linkMatch) {
        const title = linkMatch[1];
        const platformUrl = linkMatch[2];
        solveRows.set(normalizeTitleKey(title), {
          title,
          platformUrl,
          category: cells[1],
          initialValue: Number(cells[2]) || 0,
          solveTimeLocal: cells[3],
        });
      }
    }
  }

  return { solveRows };
}

function parseVerifiedReadme(raw: string): {
  platformRows: Array<{
    id: number;
    title: string;
    currentPoints: number;
    solveTimeUtc: string;
    slug: string;
  }>;
  conflicts: ConflictRecord[];
} {
  const platformRows: Array<{
    id: number;
    title: string;
    currentPoints: number;
    solveTimeUtc: string;
    slug: string;
  }> = [];
  const conflicts: ConflictRecord[] = [];

  const lines = raw.split('\n');
  let section: 'none' | 'platform' | 'conflicts' = 'none';

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('### Estado por reto')) {
      section = 'platform';
      continue;
    }
    if (trimmed.startsWith('## Conflictos entre candidatas')) {
      section = 'conflicts';
      continue;
    }

    if (
      !trimmed.startsWith('|') ||
      trimmed.startsWith('|---') ||
      trimmed.startsWith('| ID') ||
      trimmed.startsWith('| Reto')
    ) {
      continue;
    }

    const cells = trimmed
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim());

    if (section === 'platform' && cells.length >= 5) {
      platformRows.push({
        id: Number(cells[0]) || 0,
        title: cells[1],
        currentPoints: Number(cells[2]) || 0,
        solveTimeUtc: cells[3],
        slug: cells[4].replace(/`/g, ''),
      });
    }

    if (section === 'conflicts' && cells.length >= 4) {
      conflicts.push({
        slug: cells[0].replace(/`/g, ''),
        distinctCandidates: Number(cells[1]) || 0,
        agreementSummary: cells[2].replace(/\*\*/g, ''),
        status: cells[3].replace(/\*\*/g, ''),
      });
    }
  }

  return { platformRows, conflicts };
}

function buildArchiveData(): ArchiveMetadata {
  const overviewMd = markdownFiles['/crate_ctf/README.md'] ?? '';
  const verificationMd = markdownFiles['/crate_ctf/verified solves/README.md'] ?? '';

  const { solveRows } = parseRootReadme(overviewMd);
  const { platformRows, conflicts } = parseVerifiedReadme(verificationMd);

  const challenges: ChallengeEntry[] = platformRows.map((row) => {
    const esPath = `/crate_ctf/verified solves/${row.slug}/ESPAÑOL.md`;
    const markdown = markdownFiles[esPath] ?? '';

    const rootMeta =
      solveRows.get(row.slug) ??
      solveRows.get(normalizeTitleKey(row.title)) ?? {
        title: row.title,
        platformUrl: `https://ctf.crate.foi.se/challenges#${encodeURIComponent(row.title)}-${row.id}`,
        category: 'Otros',
        initialValue: 100,
        solveTimeLocal: row.solveTimeUtc,
      };

    const verification = getVerificationDetails(row.slug);

    return {
      id: row.id,
      slug: row.slug,
      title: rootMeta.title || row.title,
      category: rootMeta.category,
      platformUrl: rootMeta.platformUrl,
      initialValue: rootMeta.initialValue,
      currentPoints: row.currentPoints,
      solveTimeLocal: rootMeta.solveTimeLocal,
      solveTimeUtc: row.solveTimeUtc,
      verificationTier: verification.tier,
      verificationLabel: verification.label,
      verificationNote: verification.note,
      markdown,
      summary: extractSummary(markdown),
    };
  });

  challenges.sort((a, b) => b.solveTimeLocal.localeCompare(a.solveTimeLocal));

  return {
    eventTitle: 'Crate CTF 2026',
    placementLabel: '2.º puesto · Categoría Gymnasium',
    totalSolves: challenges.length,
    totalPoints: 8792,
    verificationDate: '2026-11-21',
    overviewMd,
    verificationMd,
    conflicts,
    challenges,
  };
}

export const archiveData: ArchiveMetadata = buildArchiveData();
