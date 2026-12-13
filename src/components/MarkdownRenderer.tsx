import React, { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Check, Copy, Eye, Terminal } from 'lucide-react';

import waifuRainy from '../assets/images/waifu_terminal_bg_rainy_1797122623566.jpg';
import waifuCyber from '../assets/images/waifu_terminal_bg_cyber_1797122625294.jpg';
import waifuShrine from '../assets/images/waifu_terminal_bg_shrine_1797122624122.jpg';
import waifuRooftop from '../assets/images/waifu_terminal_bg_rooftop_1797122626128.jpg';
import waifuCafe from '../assets/images/waifu_terminal_bg_cafe_1797122626025.jpg';

const WAIFU_WALLPAPERS: Record<string, string> = {
  '/capturas/waifu_rainy.jpg': waifuRainy,
  '/capturas/waifu_cyber.jpg': waifuCyber,
  '/capturas/waifu_shrine.jpg': waifuShrine,
  '/capturas/waifu_rooftop.jpg': waifuRooftop,
  '/capturas/waifu_cafe.jpg': waifuCafe,
};

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-');
}

export function extractHeadings(markdown: string): TocItem[] {
  const items: TocItem[] = [];
  const lines = markdown.split('\n');
  let inCodeBlock = false;

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const match = line.match(/^(#{2,3})\s+(.+)$/);
    if (match) {
      const level = match[1].length;
      const rawText = match[2].replace(/`/g, '').replace(/\*\*/g, '').trim();
      items.push({
        id: slugifyHeading(rawText),
        text: rawText,
        level,
      });
    }
  }
  return items;
}

interface ParsedSegment {
  type: 'markdown' | 'terminal-capture';
  content: string;
  caption?: string;
  wallpaperPath?: string;
}

/**
 * Empareja automáticamente cualquier imagen `![Terminal transparente...](...)`
 * seguida por un bloque ```console para renderizar una captura real de terminal
 * semitransparente flotando sobre el wallpaper waifu.
 */
function splitTerminalCaptures(markdown: string): ParsedSegment[] {
  const pattern =
    /!\[(Terminal transparente[^\]]*)\]\(([^)]+)\)\s*\n+```console\n([\s\S]*?)```/g;
  const segments: ParsedSegment[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(markdown)) !== null) {
    if (match.index > lastIdx) {
      segments.push({
        type: 'markdown',
        content: markdown.slice(lastIdx, match.index),
      });
    }
    segments.push({
      type: 'terminal-capture',
      caption: match[1],
      wallpaperPath: match[2],
      content: match[3].replace(/\n$/, ''),
    });
    lastIdx = pattern.lastIndex;
  }

  if (lastIdx < markdown.length) {
    segments.push({
      type: 'markdown',
      content: markdown.slice(lastIdx),
    });
  }

  return segments;
}

function WaifuTerminalScreenshot({
  caption,
  wallpaperPath,
  commandOutput,
}: {
  caption: string;
  wallpaperPath: string;
  commandOutput: string;
}) {
  const [copied, setCopied] = useState(false);
  const [glassMode, setGlassMode] = useState<'translucent' | 'clear'>('translucent');

  const resolvedBg = WAIFU_WALLPAPERS[wallpaperPath] ?? waifuRainy;
  const lines = commandOutput.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(commandOutput);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <figure className="my-7">
      <div className="relative rounded-xl overflow-hidden border border-stone-300 dark:border-stone-700 shadow-lg bg-[#0B0D14]">
        {/* Fondo anime waifu */}
        <img
          src={resolvedBg}
          alt={caption}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
        />

        {/* Sutil viñeta de contraste para legibilidad sin tapar el fondo */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/20 to-black/35 pointer-events-none"
        />

        {/* Ventana de terminal transparente flotando encima */}
        <div className="relative p-4 sm:p-6 lg:p-8">
          <div
            className={`rounded-xl border border-white/20 shadow-2xl overflow-hidden transition-colors duration-200 ${
              glassMode === 'translucent'
                ? 'bg-[#090B12]/68 backdrop-blur-md'
                : 'bg-[#090B12]/42 backdrop-blur-[2px]'
            }`}
          >
            {/* Barra superior de la terminal */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-white/15 bg-black/35">
              <div className="flex items-center gap-2 min-w-0">
                <Terminal className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                <span className="font-mono text-[11px] text-stone-200 truncate">
                  alacritty — zsh · prueba en terminal
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setGlassMode((prev) =>
                      prev === 'translucent' ? 'clear' : 'translucent'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-stone-200 hover:text-white bg-white/10 hover:bg-white/20 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Eye className="w-3 h-3" />
                  <span>{glassMode === 'translucent' ? 'Más transparente' : 'Normal'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-stone-200 hover:text-white bg-white/10 hover:bg-white/20 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  aria-label="Copiar salida de terminal"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Contenido de la terminal */}
            <pre className="p-4 sm:p-5 overflow-x-auto text-[12.5px] sm:text-[13px] leading-relaxed font-mono text-stone-100">
              {lines.map((line, i) => {
                const promptMatch = line.match(/^(~\/[^\s]+\s+\$\s)(.*)$/);
                if (promptMatch) {
                  return (
                    <div key={i} className="whitespace-pre">
                      <span className="text-sky-300 font-medium">{promptMatch[1]}</span>
                      <span className="text-white">{promptMatch[2]}</span>
                    </div>
                  );
                }
                if (line.startsWith('cratectf{') || line.includes('cratectf{')) {
                  return (
                    <div key={i} className="whitespace-pre text-emerald-300 font-medium">
                      {line}
                    </div>
                  );
                }
                if (line.startsWith('[!]') || line.startsWith('[+]')) {
                  return (
                    <div key={i} className="whitespace-pre text-amber-200">
                      {line}
                    </div>
                  );
                }
                return (
                  <div key={i} className="whitespace-pre text-stone-200/95">
                    {line || ' '}
                  </div>
                );
              })}
            </pre>
          </div>
        </div>
      </div>
      <figcaption className="mt-2 text-xs text-stone-500 dark:text-stone-400 font-mono">
        {caption}
      </figcaption>
    </figure>
  );
}

function CodeBlock({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  const codeText = String(children ?? '').replace(/\n$/, '');
  const langMatch = className?.match(/language-([\w-]+)/);
  const language = langMatch ? langMatch[1] : 'texto';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="my-6 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-[#161920] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-stone-200 dark:border-stone-800 bg-stone-100/70 dark:bg-[#1B1F27]">
        <span className="font-mono text-[11px] uppercase tracking-wider text-stone-500 dark:text-stone-400">
          {language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white rounded transition-colors cursor-pointer"
          aria-label="Copiar bloque de código"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Copiado</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copiar</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-[13px] leading-relaxed font-mono text-stone-800 dark:text-stone-200">
        <code>{codeText}</code>
      </pre>
    </div>
  );
}

function getNodeText(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(getNodeText).join('');
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return getNodeText(node.props.children);
  }
  return '';
}

export function MarkdownRenderer({ content }: { content: string }) {
  const segments = useMemo(() => splitTerminalCaptures(content), [content]);

  return (
    <div className="text-[15.5px] leading-[1.75] text-stone-800 dark:text-stone-200 space-y-4">
      {segments.map((seg, idx) => {
        if (seg.type === 'terminal-capture') {
          return (
            <WaifuTerminalScreenshot
              key={`term-${idx}`}
              caption={seg.caption ?? 'Captura de terminal'}
              wallpaperPath={seg.wallpaperPath ?? '/capturas/waifu_rainy.jpg'}
              commandOutput={seg.content}
            />
          );
        }

        return (
          <ReactMarkdown
            key={`md-${idx}`}
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ children }) => (
                <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-stone-950 dark:text-stone-50 mb-6 leading-tight [text-wrap:balance]">
                  {children}
                </h1>
              ),
              h2: ({ children }) => {
                const id = slugifyHeading(getNodeText(children));
                return (
                  <h2
                    id={id}
                    className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 pt-8 pb-2 border-b border-stone-200 dark:border-stone-800 scroll-mt-24 [text-wrap:balance]"
                  >
                    {children}
                  </h2>
                );
              },
              h3: ({ children }) => {
                const id = slugifyHeading(getNodeText(children));
                return (
                  <h3
                    id={id}
                    className="text-base sm:text-lg font-semibold text-stone-900 dark:text-stone-100 pt-5 scroll-mt-24"
                  >
                    {children}
                  </h3>
                );
              },
              p: ({ children }) => <p className="leading-[1.75]">{children}</p>,
              a: ({ href, children }) => (
                <a
                  href={href}
                  target={href?.startsWith('http') ? '_blank' : undefined}
                  rel={href?.startsWith('http') ? 'noreferrer noopener' : undefined}
                  className="text-blue-900 dark:text-blue-400 underline decoration-stone-300 dark:decoration-stone-700 underline-offset-4 hover:decoration-blue-900 dark:hover:decoration-blue-400 transition-colors"
                >
                  {children}
                </a>
              ),
              ul: ({ children }) => (
                <ul className="list-disc pl-6 space-y-2 marker:text-stone-400 dark:marker:text-stone-500">
                  {children}
                </ul>
              ),
              ol: ({ children }) => (
                <ol className="list-decimal pl-6 space-y-2 marker:text-stone-500 dark:marker:text-stone-400 marker:font-mono marker:text-sm">
                  {children}
                </ol>
              ),
              li: ({ children }) => <li className="leading-relaxed pl-1">{children}</li>,
              blockquote: ({ children }) => (
                <blockquote className="my-5 px-5 py-4 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-100/70 dark:bg-stone-900/60 text-stone-700 dark:text-stone-300 text-[15px]">
                  {children}
                </blockquote>
              ),
              hr: () => <hr className="my-8 border-stone-200 dark:border-stone-800" />,
              pre: ({ children }) => <>{children}</>,
              code: ({ className, children, ...props }) => {
                const isBlock = Boolean(className) || String(children).includes('\n');
                if (isBlock) {
                  return <CodeBlock className={className}>{children}</CodeBlock>;
                }
                return (
                  <code
                    className="font-mono text-[13px] px-1.5 py-0.5 rounded bg-stone-200/70 dark:bg-stone-800 text-stone-900 dark:text-stone-100 break-words"
                    {...props}
                  >
                    {children}
                  </code>
                );
              },
              table: ({ children }) => (
                <div className="my-6 overflow-x-auto rounded-lg border border-stone-200 dark:border-stone-800">
                  <table className="w-full text-left border-collapse text-sm">{children}</table>
                </div>
              ),
              thead: ({ children }) => (
                <thead className="bg-stone-100/80 dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 text-xs font-medium text-stone-600 dark:text-stone-400">
                  {children}
                </thead>
              ),
              th: ({ children }) => (
                <th className="px-4 py-3 font-semibold whitespace-nowrap">{children}</th>
              ),
              td: ({ children }) => (
                <td className="px-4 py-2.5 border-b border-stone-200/70 dark:border-stone-800/70 align-top font-sans">
                  {children}
                </td>
              ),
              strong: ({ children }) => (
                <strong className="font-semibold text-stone-950 dark:text-white">{children}</strong>
              ),
            }}
          >
            {seg.content}
          </ReactMarkdown>
        );
      })}
    </div>
  );
}
