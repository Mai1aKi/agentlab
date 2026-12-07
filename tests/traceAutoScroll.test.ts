import { describe, expect, it } from 'vitest';
import {
  formatAutoScrollSummary,
  normalizeAutoScroll,
  shouldAutoScroll,
  toggleAutoScroll,
} from '../src/agent/traceAutoScroll';

describe('trace auto-scroll (Day 37)', () => {
  it('is on by default and only an explicit false turns it off', () => {
    expect(normalizeAutoScroll(true)).toBe(true);
    expect(normalizeAutoScroll(false)).toBe(false);
    expect(normalizeAutoScroll(undefined)).toBe(true);
    expect(normalizeAutoScroll(null)).toBe(true);
    expect(normalizeAutoScroll('off')).toBe(true);
    expect(normalizeAutoScroll(0)).toBe(true);
  });

  it('decides whether a new trace item scrolls into view', () => {
    expect(shouldAutoScroll(true)).toBe(true);
    expect(shouldAutoScroll(false)).toBe(false);
    expect(shouldAutoScroll(undefined)).toBe(true);
  });

  it('toggles immutably in effect: on to off and off to on, bad values count as on', () => {
    expect(toggleAutoScroll(true)).toBe(false);
    expect(toggleAutoScroll(false)).toBe(true);
    expect(toggleAutoScroll(undefined)).toBe(false);
    expect(toggleAutoScroll(toggleAutoScroll(true))).toBe(true);
  });

  it('formats a one-line summary for both states', () => {
    expect(formatAutoScrollSummary(true)).toBe('自动滚动：开 · 新轨迹会自动滚到底部');
    expect(formatAutoScrollSummary(false)).toBe('自动滚动：关 · 面板停在当前位置');
    expect(formatAutoScrollSummary('x')).toBe('自动滚动：开 · 新轨迹会自动滚到底部');
  });
});
