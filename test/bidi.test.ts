import { describe, expect, it } from 'vitest';
import {
  FSI,
  LRI,
  PDI,
  RLI,
  balanceIsolates,
  detectDirection,
  isolate,
  isolateLtrRuns,
  isolateNumbers,
  stripBidiControls,
  visibleLength,
} from '../src/bidi/isolate.js';

describe('detectDirection', () => {
  it('follows the first strong character, like dir="auto"', () => {
    expect(detectDirection('قاعة الاجتماعات')).toBe('rtl');
    expect(detectDirection('Meeting room')).toBe('ltr');
    expect(detectDirection('١٢٣٤')).toBe('neutral');
    expect(detectDirection('')).toBe('neutral');
  });

  it('ignores leading numbers and punctuation', () => {
    expect(detectDirection('123 — قاعة')).toBe('rtl');
    expect(detectDirection('123 - Room')).toBe('ltr');
  });
});

describe('isolating mixed content', () => {
  it('wraps text in the isolate that matches its direction', () => {
    expect(isolate('مرحبا')).toBe(`${RLI}مرحبا${PDI}`);
    expect(isolate('hello')).toBe(`${LRI}hello${PDI}`);
    expect(isolate('123')).toBe(`${FSI}123${PDI}`);
  });

  it('wraps Latin runs inside an Arabic sentence so they keep their order', () => {
    expect(isolateLtrRuns('رقم الطلب INV-2026-14 تم')).toBe(`رقم الطلب ${LRI}INV-2026-14${PDI} تم`);
  });

  it('wraps numbers inside an Arabic sentence', () => {
    expect(isolateNumbers('الطلب ١٢٣٤٥ اتسجل')).toBe(`الطلب ${LRI}١٢٣٤٥${PDI} اتسجل`);
  });

  it('leaves a pure Arabic string alone', () => {
    expect(isolateLtrRuns('قاعة الاجتماعات')).toBe('قاعة الاجتماعات');
  });
});

describe('housekeeping', () => {
  it('strips the invisible controls so a string can be measured or compared', () => {
    expect(stripBidiControls(`${RLI}مرحبا${PDI}`)).toBe('مرحبا');
  });

  it('counts what a reader sees, not the controls', () => {
    expect(visibleLength(`${RLI}مرحبا${PDI}`)).toBe(5);
  });

  it('closes isolates that were left open', () => {
    expect(balanceIsolates(`${RLI}مرحبا`)).toBe(`${RLI}مرحبا${PDI}`);
    expect(balanceIsolates(`${RLI}مرحبا${PDI}`)).toBe(`${RLI}مرحبا${PDI}`);
  });
});
