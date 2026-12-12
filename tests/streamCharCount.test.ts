import { describe, expect, it } from 'vitest';
import {
  advanceStreamCharCount,
  countStreamChars,
  formatStreamCharCount,
  normalizeStreamCharTotal,
} from '../src/agent/streamCharCount';

describe('stream character count (Day 42)', () => {
  it('counts characters in a fragment, whitespace included', () => {
    expect(countStreamChars('你好，世界')).toBe(5);
    expect(countStreamChars(' a b ')).toBe(5);
    expect(countStreamChars('')).toBe(0);
  });

  it('counts by code point, so emoji and rare CJK are one character', () => {
    expect(countStreamChars('😀')).toBe(1);
    expect(countStreamChars('a😀b')).toBe(3);
    expect(countStreamChars('𐀀')).toBe(1);
  });

  it('counts non-strings as zero instead of throwing', () => {
    expect(countStreamChars(42)).toBe(0);
    expect(countStreamChars(null)).toBe(0);
    expect(countStreamChars(undefined)).toBe(0);
    expect(countStreamChars(['你', '好'])).toBe(0);
  });

  it('sanitizes a running total carried between fragments', () => {
    expect(normalizeStreamCharTotal(12)).toBe(12);
    expect(normalizeStreamCharTotal(12.9)).toBe(12);
    expect(normalizeStreamCharTotal(0)).toBe(0);
    expect(normalizeStreamCharTotal(-3)).toBe(0);
    expect(normalizeStreamCharTotal(Number.NaN)).toBe(0);
    expect(normalizeStreamCharTotal(Number.POSITIVE_INFINITY)).toBe(0);
    expect(normalizeStreamCharTotal('12')).toBe(0);
    expect(normalizeStreamCharTotal(undefined)).toBe(0);
  });

  it('advances the cumulative total fragment by fragment', () => {
    let total = 0;
    const seen: string[] = [];
    for (const delta of ['你', '好呀', '', '！']) {
      const count = advanceStreamCharCount(total, delta);
      total = count.totalChars;
      seen.push(formatStreamCharCount(count));
    }
    expect(seen).toEqual([
      '本片 1 字 · 已生成 1 字',
      '本片 2 字 · 已生成 3 字',
      '本片 0 字 · 已生成 3 字',
      '本片 1 字 · 已生成 4 字',
    ]);
    expect(total).toBe(4);
  });

  it('restarts from zero when the previous total is garbage', () => {
    expect(advanceStreamCharCount('oops', '你好')).toEqual({
      chunkChars: 2,
      totalChars: 2,
    });
    expect(advanceStreamCharCount(-10, '你好')).toEqual({
      chunkChars: 2,
      totalChars: 2,
    });
    expect(formatStreamCharCount({ chunkChars: -1, totalChars: Number.NaN })).toBe(
      '本片 0 字 · 已生成 0 字',
    );
  });
});
