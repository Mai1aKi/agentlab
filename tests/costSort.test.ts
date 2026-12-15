import { describe, expect, it } from 'vitest';
import type { RunCostEntry } from '../src/agent/costComparison';
import {
  formatCostSortLabel,
  formatCostSortSummary,
  normalizeCostSortMode,
  orderRunCosts,
  sortRunCostsByDuration,
  toggleCostSortMode,
} from '../src/agent/costSort';
import type { RunStats } from '../src/agent/types';

const entry = (label: string, durationMs: number): RunCostEntry => ({
  label,
  stats: { steps: 1, toolCalls: 0, toolErrors: 0, durationMs } as RunStats,
});

describe('cost table sorting (Day 45)', () => {
  it('sorts slowest first without mutating the history', () => {
    const entries = [entry('a', 100), entry('b', 350), entry('c', 250)];
    expect(sortRunCostsByDuration(entries).map((e) => e.label)).toEqual([
      'b',
      'c',
      'a',
    ]);
    expect(entries.map((e) => e.label)).toEqual(['a', 'b', 'c']);
  });

  it('keeps chronological order for ties', () => {
    const entries = [entry('a', 200), entry('b', 300), entry('c', 200)];
    expect(sortRunCostsByDuration(entries).map((e) => e.label)).toEqual([
      'b',
      'a',
      'c',
    ]);
  });

  it('sinks bad durations to the bottom as zero', () => {
    const entries = [
      entry('nan', Number.NaN),
      entry('fast', 10),
      entry('negative', -5),
    ];
    expect(sortRunCostsByDuration(entries).map((e) => e.label)).toEqual([
      'fast',
      'nan',
      'negative',
    ]);
  });

  it('orders by mode, defaulting bad modes to chronological', () => {
    const entries = [entry('a', 100), entry('b', 300)];
    expect(orderRunCosts(entries, 'duration-desc').map((e) => e.label)).toEqual([
      'b',
      'a',
    ]);
    expect(orderRunCosts(entries, 'chronological').map((e) => e.label)).toEqual([
      'a',
      'b',
    ]);
    expect(orderRunCosts(entries, 'nonsense').map((e) => e.label)).toEqual([
      'a',
      'b',
    ]);
    expect(orderRunCosts(null as never, 'duration-desc')).toEqual([]);
    expect(sortRunCostsByDuration(undefined as never)).toEqual([]);
  });

  it('normalizes and toggles the sort mode', () => {
    expect(normalizeCostSortMode('duration-desc')).toBe('duration-desc');
    expect(normalizeCostSortMode(undefined)).toBe('chronological');
    expect(toggleCostSortMode('chronological')).toBe('duration-desc');
    expect(toggleCostSortMode('duration-desc')).toBe('chronological');
    expect(toggleCostSortMode('junk')).toBe('duration-desc');
  });

  it('labels the switch target and summarizes the current order', () => {
    expect(formatCostSortLabel('chronological')).toBe('按耗时从高到低');
    expect(formatCostSortLabel('duration-desc')).toBe('按时间顺序');
    expect(formatCostSortSummary('duration-desc')).toBe('已按耗时从高到低排序');
    expect(formatCostSortSummary('chronological')).toBe('按运行先后顺序');
  });
});
