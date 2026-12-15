// Mixed Arabic and Latin text breaks in one specific way: the bidi algorithm
// reorders the runs around a number, so "رقم ١٢٣٤٥" can render as ٥٤٣٢١ and a
// phone number in a sentence can jump to the wrong end. The fix is not to fight
// the algorithm, it is to tell it where each run starts and ends.

export const LRI = '\u2066'; // left-to-right isolate
export const RLI = '\u2067'; // right-to-left isolate
export const FSI = '\u2068'; // first-strong isolate: decides the direction itself
export const PDI = '\u2069'; // pop directional isolate
export const LRM = '\u200E';
export const RLM = '\u200F';

export type Direction = 'rtl' | 'ltr' | 'neutral';

const RTL_RANGES = /[\u0590-\u05ff\u0600-\u06ff\u0700-\u074f\u0750-\u077f\u0780-\u07bf\ufb1d-\ufdff\ufe70-\ufefe]/;
const LTR_RANGES = /[A-Za-z\u00c0-\u02b8\u0370-\u058f\u1e00-\u1eff]/;

// Digits, Arabic punctuation and the tatweel are weak: they take the direction
// around them, so they never decide it.
const WEAK = /[\d\u0660-\u0669\u06f0-\u06f9\u060c\u061b\u061f\u066a-\u066d\u0640\s]/;

/** Same rule the browser uses for dir="auto": the first strong character wins. */
export function detectDirection(text: string): Direction {
  for (const char of text) {
    if (WEAK.test(char)) continue;
    if (RTL_RANGES.test(char)) return 'rtl';
    if (LTR_RANGES.test(char)) return 'ltr';
  }
  return 'neutral';
}

export function isolate(text: string, direction?: Direction): string {
  if (text === '') return '';
  const resolved = direction ?? detectDirection(text);
  if (resolved === 'rtl') return `${RLI}${text}${PDI}`;
  if (resolved === 'ltr') return `${LRI}${text}${PDI}`;
  return `${FSI}${text}${PDI}`;
}

/**
 * Wrap every Latin/number run inside Arabic text in its own isolate. Use this for
 * strings built at runtime: order numbers, emails, IBANs, mixed labels.
 */
export function isolateLtrRuns(text: string): string {
  const runs = /([A-Za-z0-9][A-Za-z0-9@._:/+\-#]*[A-Za-z0-9]|[A-Za-z0-9])/g;
  let out = '';
  let lastIndex = 0;
  for (const match of text.matchAll(runs)) {
    const index = match.index ?? 0;
    const value = match[0];
    out += text.slice(lastIndex, index);
    out += `${LRI}${value}${PDI}`;
    lastIndex = index + value.length;
  }
  out += text.slice(lastIndex);
  return out;
}

/**
 * Keep a number's digits in reading order inside an Arabic sentence without
 * wrapping the whole string. `١٢٣٤٥` stays `١٢٣٤٥` instead of flipping.
 */
export function isolateNumbers(text: string): string {
  const runs = /([\d\u0660-\u0669\u06f0-\u06f9][\d\u0660-\u0669\u06f0-\u06f9.,\u066b\u066c]*[\d\u0660-\u0669\u06f0-\u06f9]|[\d\u0660-\u0669\u06f0-\u06f9])/g;
  let out = '';
  let lastIndex = 0;
  for (const match of text.matchAll(runs)) {
    const index = match.index ?? 0;
    const value = match[0];
    out += text.slice(lastIndex, index);
    out += `${LRI}${value}${PDI}`;
    lastIndex = index + value.length;
  }
  out += text.slice(lastIndex);
  return out;
}

export function stripBidiControls(text: string): string {
  return text.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\u061c]/g, '');
}

/** Character length as a reader sees it, with the invisible controls removed. */
export function visibleLength(text: string): number {
  return [...stripBidiControls(text)].length;
}

/** Balanced isolates: useful when a string is cut in the middle elsewhere. */
export function balanceIsolates(text: string): string {
  let depth = 0;
  for (const char of text) {
    if (char === LRI || char === RLI || char === FSI) depth += 1;
    else if (char === PDI) depth = Math.max(0, depth - 1);
  }
  return depth === 0 ? text : text + PDI.repeat(depth);
}
