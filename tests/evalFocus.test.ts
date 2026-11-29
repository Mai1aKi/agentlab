import { describe, expect, it } from 'vitest';
import { evaluateRun, summarizeEval } from '../src/agent/eval';
import {
  EVAL_FOCUS_MODES,
  countFailedEvalResults,
  filterEvalResults,
  formatEvalFocusSummary,
  normalizeEvalFocus,
} from '../src/agent/evalFocus';
import type { TraceEvent } from '../src/agent/types';

function toolTrace(...names: string[]): TraceEvent[] {
  return names.map((name, i) => ({
    type: 'toolResult' as const,
    call: { id: `call_${i + 1}`, name, args: {} },
    result: 'ok',
    isError: false,
  }));
}

function sampleBatch() {
  return [
    evaluateRun(
      { id: 'calc', prompt: '计算 12 * 8', expectedTools: ['calculator'] },
      toolTrace('calculator'),
      2,
    ),
    evaluateRun(
      { id: 'clock', prompt: '现在几点了？', expectedTools: ['clock'] },
      toolTrace('kb_search'),
      3,
    ),
    evaluateRun(
      { id: 'direct', prompt: '你好', expectedTools: [] },
      toolTrace('clock'),
      1,
    ),
  ];
}

describe('eval failure focus (Day 29)', () => {
  it('lists the all / failed modes with labels', () => {
    expect(EVAL_FOCUS_MODES.map((m) => m.mode)).toEqual(['all', 'failed']);
    expect(EVAL_FOCUS_MODES.every((m) => m.label.length > 0)).toBe(true);
  });

  it('normalizes unknown modes to all', () => {
    expect(normalizeEvalFocus('failed')).toBe('failed');
    expect(normalizeEvalFocus('all')).toBe('all');
    expect(normalizeEvalFocus('nope')).toBe('all');
    expect(normalizeEvalFocus(undefined)).toBe('all');
    expect(normalizeEvalFocus(null)).toBe('all');
  });

  it('counts only the tasks that did not pass', () => {
    expect(countFailedEvalResults(sampleBatch())).toBe(2);
    expect(countFailedEvalResults([])).toBe(0);
  });

  it('failed mode keeps only failed tasks in order and never mutates the batch', () => {
    const results = sampleBatch();
    const failed = filterEvalResults(results, 'failed');
    expect(failed.map((r) => r.id)).toEqual(['clock', 'direct']);
    expect(results).toHaveLength(3);
    expect(failed).not.toBe(results);
  });

  it('all mode (and a bad mode) keeps every task', () => {
    const results = sampleBatch();
    expect(filterEvalResults(results, 'all').map((r) => r.id)).toEqual([
      'calc',
      'clock',
      'direct',
    ]);
    expect(filterEvalResults(results, 'bogus')).toHaveLength(3);
    expect(filterEvalResults([], 'failed')).toEqual([]);
  });

  it('formats one-line summaries for all, failed, all-passed and empty batches', () => {
    const results = sampleBatch();
    expect(formatEvalFocusSummary(results, 'all')).toContain('全部 3 个任务');
    expect(formatEvalFocusSummary(results, 'all')).toContain('未通过 2 个');
    expect(formatEvalFocusSummary(results, 'failed')).toContain('只看未通过 2/3');
    const passed = [
      evaluateRun(
        { id: 'calc', prompt: '计算 12 * 8', expectedTools: ['calculator'] },
        toolTrace('calculator'),
        2,
      ),
    ];
    expect(summarizeEval(passed).passed).toBe(1);
    expect(formatEvalFocusSummary(passed, 'failed')).toContain('均已通过');
    expect(formatEvalFocusSummary([], 'failed')).toContain('暂无评测结果');
  });
});
