import { describe, expect, it } from 'vitest';
import { FSI, PDI } from '../src/bidi/isolate.js';
import {
  graphemeLength,
  graphemes,
  needsTruncation,
  truncateEnd,
  truncateMiddle,
  truncateStart,
} from '../src/bidi/truncate.js';

describe('graphemes', () => {
  it('keeps a letter and its diacritics together', () => {
    expect(graphemes('مَرْحَبًا')).toEqual(['مَ', 'رْ', 'حَ', 'بً', 'ا']);
    expect(graphemeLength('مَرْحَبًا')).toBe(5);
  });

  it('counts a decomposed lam-alef as two codepoints, one shape in the font', () => {
    expect(graphemeLength('لا')).toBe(2);
  });
});

describe('truncation', () => {
  it('cuts at a grapheme boundary and adds one ellipsis', () => {
    const text = 'قاعة الاجتماعات الكبرى في المبنى الجديد';
    const cut = truncateEnd(text, 10);
    expect(cut).toBe('قاعة الاج…');
    expect(graphemeLength(cut)).toBe(10);
  });

  it('never leaves a diacritic detached from its letter', () => {
    const cut = truncateEnd('مَرْحَبًا بِكُمْ فِي الْمَكْتَبِ', 3);
    expect(cut).toBe('مَرْ…');
    expect(graphemeLength(cut)).toBe(3);
  });

  it('returns the text untouched when it already fits', () => {
    expect(truncateEnd('قاعة', 10)).toBe('قاعة');
  });

  it('keeps the end for identifiers', () => {
    expect(truncateStart('reports/2026/12/sales-summary.pdf', 12)).toBe('…summary.pdf');
  });

  it('keeps both ends in the middle cut', () => {
    expect(truncateMiddle('mariam.shebl@sut.edu.eg', 14)).toBe('mariam.…edu.eg');
  });

  it('can wrap the result in an isolate for mixed-direction cells', () => {
    expect(truncateEnd('abcdef', 3, { isolate: true })).toBe(`${FSI}ab…${PDI}`);
  });

  it('returns an empty string for a zero budget', () => {
    expect(truncateEnd('قاعة', 0)).toBe('');
    expect(truncateMiddle('قاعة', 0)).toBe('');
  });

  it('answers whether a cut is needed', () => {
    expect(needsTruncation('قاعة الاجتماعات', 5)).toBe(true);
    expect(needsTruncation('قاعة', 5)).toBe(false);
  });
});
