import { describe, expect, it } from 'vitest';
import { evaluateRun } from '../src/agent/eval';
import { filterEvalResults } from '../src/agent/evalFocus';
import {
  evalResultSearchText,
  formatEvalSearchSummary,
  matchesEvalSearch,
  normalizeEvalQuery,
  searchEvalResults,
} from '../src/agent/evalSearch';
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
      { id: 'kb', prompt: '什么是 Embedding？', expectedTools: ['kb_search'], maxSteps: 1 },
      toolTrace('kb_search'),
      2,
    ),
  ];
}

describe('eval result search (Day 41)', () => {
  it('normalizes queries: trim, collapse whitespace, lowercase, non-strings empty', () => {
    expect(normalizeEvalQuery('  Calculator  ')).toBe('calculator');
    expect(normalizeEvalQuery('kb   search')).toBe('kb search');
    expect(normalizeEvalQuery('')).toBe('');
    expect(normalizeEvalQuery(undefined)).toBe('');
    expect(normalizeEvalQuery(42)).toBe('');
  });

  it('searchable text carries id, prompt, tools and pass/fail wording', () => {
    const [calc, clock] = sampleBatch();
    expect(evalResultSearchText(calc)).toContain('calc');
    expect(evalResultSearchText(calc)).toContain('计算 12 * 8');
    expect(evalResultSearchText(calc)).toContain('calculator');
    expect(evalResultSearchText(calc)).toContain('通过');
    expect(evalResultSearchText(clock)).toContain('未通过');
    expect(evalResultSearchText(clock)).toContain('kb_search');
  });

  it('matches case-insensitively by prompt, tool and id; empty query matches all', () => {
    const results = sampleBatch();
    expect(searchEvalResults(results, 'CALCULATOR').map((r) => r.id)).toEqual(['calc']);
    expect(searchEvalResults(results, 'embedding').map((r) => r.id)).toEqual(['kb']);
    expect(searchEvalResults(results, '几点了').map((r) => r.id)).toEqual(['clock']);
    expect(searchEvalResults(results, '  ')).toHaveLength(3);
    expect(searchEvalResults(results, null)).toHaveLength(3);
    expect(matchesEvalSearch(results[0], '不存在的词')).toBe(false);
  });

  it('keeps original order, never mutates the batch, and stacks with failure focus', () => {
    const results = sampleBatch();
    const hits = searchEvalResults(results, 'kb_search');
    expect(hits.map((r) => r.id)).toEqual(['clock', 'kb']);
    expect(results).toHaveLength(3);
    expect(hits).not.toBe(results);
    const focused = searchEvalResults(filterEvalResults(results, 'failed'), 'kb_search');
    expect(focused.map((r) => r.id)).toEqual(['clock', 'kb']);
    expect(searchEvalResults(filterEvalResults(results, 'failed'), 'calculator')).toEqual([]);
  });

  it('over-step-limit wording is searchable', () => {
    const results = sampleBatch();
    expect(results[2].overStepLimit).toBe(true);
    expect(searchEvalResults(results, '超过步数上限').map((r) => r.id)).toEqual(['kb']);
  });

  it('formats one-line summaries for no query, hits, no hits and empty batch', () => {
    const results = sampleBatch();
    expect(formatEvalSearchSummary(results, '')).toContain('显示全部 3 个任务');
    expect(formatEvalSearchSummary(results, 'kb_search')).toContain('2/3');
    expect(formatEvalSearchSummary(results, '不存在')).toContain('没有任务命中');
    expect(formatEvalSearchSummary([], 'kb')).toContain('暂无评测结果');
  });
});
