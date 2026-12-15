import { FSI, PDI, balanceIsolates, stripBidiControls, visibleLength } from './isolate.js';

// Cutting Arabic text by character count is where truncation gets ugly: the cut
// can land between a letter and its hamza, or inside a diacritic cluster, and the
// browser then shows a broken glyph or an ellipsis that looks like a letter.
// Truncation happens on grapheme clusters, and never inside an isolate.

const segmenter =
  typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('ar', { granularity: 'grapheme' })
    : null;

export function graphemes(text: string): string[] {
  if (segmenter) {
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

export function graphemeLength(text: string): number {
  return graphemes(text).length;
}

export interface TruncateOptions {
  /** Default … (U+2026). Use '' for a hard cut. */
  ellipsis?: string;
  /** Wrap the result in a first-strong isolate so it stays in the right direction. */
  isolate?: boolean;
}

function finish(text: string, options: TruncateOptions): string {
  return options.isolate ? `${FSI}${text}${PDI}` : balanceIsolates(text);
}

/** Keep the start: "قاعة الاجتماعات الك…". */
export function truncateEnd(text: string, maxGraphemes: number, options: TruncateOptions = {}): string {
  const { ellipsis = '…' } = options;
  if (maxGraphemes <= 0) return '';
  const parts = graphemes(text);
  if (parts.length <= maxGraphemes) return finish(text, options);
  // The budget is the length of the result, so the ellipsis is paid for first.
  const keep = Math.max(0, maxGraphemes - graphemeLength(ellipsis));
  return finish(parts.slice(0, keep).join('') + ellipsis, options);
}

/** Keep the end: useful for file paths and emails. */
export function truncateStart(text: string, maxGraphemes: number, options: TruncateOptions = {}): string {
  const { ellipsis = '…' } = options;
  if (maxGraphemes <= 0) return '';
  const parts = graphemes(text);
  if (parts.length <= maxGraphemes) return finish(text, options);
  const keep = Math.max(0, maxGraphemes - graphemeLength(ellipsis));
  return finish(ellipsis + parts.slice(parts.length - keep).join(''), options);
}

/** Keep both ends: "محمد أ…@example.com" style, for identifiers in a table cell. */
export function truncateMiddle(text: string, maxGraphemes: number, options: TruncateOptions = {}): string {
  const { ellipsis = '…' } = options;
  if (maxGraphemes <= 0) return '';
  const parts = graphemes(text);
  if (parts.length <= maxGraphemes) return finish(text, options);
  const budget = maxGraphemes - graphemeLength(ellipsis);
  if (budget <= 1) return finish(ellipsis, options);
  const head = Math.ceil(budget / 2);
  const tail = budget - head;
  return finish(parts.slice(0, head).join('') + ellipsis + parts.slice(parts.length - tail).join(''), options);
}

/** Does this string need truncating at this budget, counting graphemes? */
export function needsTruncation(text: string, maxGraphemes: number): boolean {
  return graphemeLength(text) > maxGraphemes;
}

export function truncate(text: string, maxGraphemes: number, options: TruncateOptions = {}): string {
  return truncateEnd(text, maxGraphemes, options);
}

export { visibleLength, stripBidiControls };
