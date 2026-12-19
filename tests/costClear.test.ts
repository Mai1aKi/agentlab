import { describe, expect, it } from 'vitest';
import {
  canClearRunCosts,
  clearRunCosts,
  clearableCostCount,
  formatCostClearLabel,
  formatCostClearSummary,
} from '../src/agent/costClear';
import type { RunCostEntry } from '../src/agent/costComparison';
import type { RunStats } from '../src/agent/types';

const stats = (over: Partial<RunStats> = {}): RunStats => ({
  steps: 2,
  toolCalls: 1,
  toolErrors: 0,
  durationMs: 100,
  ...over,
});

const entry = (label: string): RunCostEntry => ({ label, stats: stats() });

describe('cost table clearing (Day 49)', () => {
  it('counts only real cost rows and skips bad entries', () => {
    const entries = [entry('a'), entry('b'), null, 'x', {}, { stats: null }];
    expect(clearableCostCount(entries)).toBe(2);
    expect(clearableCostCount([])).toBe(0);
    expect(clearableCostCount(undefined)).toBe(0);
    expect(clearableCostCount('nope')).toBe(0);
  });

  it('decides whether clearing is possible with the same rule', () => {
    expect(canClearRunCosts([entry('a')])).toBe(true);
    expect(canClearRunCosts([])).toBe(false);
    expect(canClearRunCosts([null])).toBe(false);
    expect(canClearRunCosts(undefined)).toBe(false);
  });

  it('clears to a fresh empty history without mutating the input', () => {
    const entries = [entry('a'), entry('b')];
    const cleared = clearRunCosts(entries);
    expect(cleared).toEqual([]);
    expect(entries).toHaveLength(2);
    expect(clearRunCosts([])).toEqual([]);
  });

  it('labels the button with the count, or says nothing to clear', () => {
    expect(formatCostClearLabel([entry('a'), entry('b')])).toBe('清空成本对比（2 次）');
    expect(formatCostClearLabel([])).toBe('暂无成本记录可清空');
    expect(formatCostClearLabel(undefined)).toBe('暂无成本记录可清空');
  });

  it('summarizes a clear and sanitizes a bad cleared count', () => {
    expect(formatCostClearSummary(3)).toBe(
      '已清空成本对比历史（3 次运行），下一次运行会重新开始记录。',
    );
    expect(formatCostClearSummary(2.9)).toContain('（2 次运行）');
    expect(formatCostClearSummary(0)).toBe('暂无运行成本记录，无需清空。');
    expect(formatCostClearSummary(-1)).toBe('暂无运行成本记录，无需清空。');
    expect(formatCostClearSummary(Number.NaN)).toBe('暂无运行成本记录，无需清空。');
    expect(formatCostClearSummary('3')).toBe('暂无运行成本记录，无需清空。');
  });
});
