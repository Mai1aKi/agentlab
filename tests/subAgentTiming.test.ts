import { describe, expect, it } from 'vitest';
import { runMultiAgent } from '../src/agent/multiAgent';
import {
  collectSubAgentDurations,
  formatSubAgentDuration,
  formatSubAgentTimingSummary,
  measureSubAgentDuration,
  sanitizeSubAgentDuration,
} from '../src/agent/subAgentTiming';
import type { TraceEvent } from '../src/agent/types';

describe('sub-agent timing (Day 34)', () => {
  it('sanitizes durations: floors fractions, bad values become 0', () => {
    expect(sanitizeSubAgentDuration(12.9)).toBe(12);
    expect(sanitizeSubAgentDuration(0)).toBe(0);
    expect(sanitizeSubAgentDuration(-5)).toBe(0);
    expect(sanitizeSubAgentDuration(Number.NaN)).toBe(0);
    expect(sanitizeSubAgentDuration(Number.POSITIVE_INFINITY)).toBe(0);
    expect(sanitizeSubAgentDuration('30')).toBe(0);
    expect(sanitizeSubAgentDuration(undefined)).toBe(0);
  });

  it('measures elapsed time and treats a backwards clock as 0', () => {
    expect(measureSubAgentDuration(100, 145)).toBe(45);
    expect(measureSubAgentDuration(100, 90)).toBe(0);
    expect(measureSubAgentDuration('x', 90)).toBe(0);
  });

  it('formats one duration, with a missing duration as 0 ms', () => {
    expect(formatSubAgentDuration(30)).toBe('耗时 30 ms');
    expect(formatSubAgentDuration(undefined)).toBe('耗时 0 ms');
    expect(formatSubAgentDuration(-1)).toBe('耗时 0 ms');
  });

  it('collects only completed sub-agent durations, in trace order', () => {
    const trace: TraceEvent[] = [
      { type: 'subAgentStarted', role: 'researcher', instruction: '检索' },
      { type: 'subAgentDone', role: 'researcher', summary: '找到 1 条资料', durationMs: 30.7 },
      { type: 'subAgentStarted', role: 'writer', instruction: '成文' },
      { type: 'subAgentDone', role: 'writer', summary: '已成文 10 字' },
      { type: 'final', content: 'done' },
    ];
    expect(collectSubAgentDurations(trace)).toEqual([
      { role: 'researcher', durationMs: 30 },
      { role: 'writer', durationMs: 0 },
    ]);
    expect(collectSubAgentDurations([])).toEqual([]);
  });

  it('renders a one-line timing summary, plainly when none finished', () => {
    const trace: TraceEvent[] = [
      { type: 'subAgentDone', role: 'researcher', summary: '找到 1 条资料', durationMs: 30 },
      { type: 'subAgentDone', role: 'writer', summary: '已成文 10 字', durationMs: 50 },
    ];
    expect(formatSubAgentTimingSummary(trace)).toBe(
      '子 Agent 耗时：researcher 耗时 30 ms · writer 耗时 50 ms',
    );
    expect(formatSubAgentTimingSummary([])).toBe('子 Agent 耗时：暂无已完成的子 Agent');
  });

  it('stamps each subAgentDone with its measured duration under an injected clock', async () => {
    const readings = [0, 30, 30, 80];
    const events: TraceEvent[] = [];
    await runMultiAgent(
      'RAG',
      (e) => events.push(e),
      () => [{ title: 'RAG（检索增强生成）', text: '先检索再生成。' }],
      () => readings.shift() ?? 80,
    );
    const done = events.filter((e) => e.type === 'subAgentDone');
    expect(done).toEqual([
      { type: 'subAgentDone', role: 'researcher', summary: '找到 1 条资料', durationMs: 30 },
      { type: 'subAgentDone', role: 'writer', summary: expect.stringContaining('已成文'), durationMs: 50 },
    ]);
    expect(formatSubAgentTimingSummary(events)).toBe(
      '子 Agent 耗时：researcher 耗时 30 ms · writer 耗时 50 ms',
    );
  });
});
