import { describe, expect, it } from 'vitest';
import {
  countTraceEvents,
  formatTraceEventCount,
  hasTraceEvents,
} from '../src/agent/traceEventCount';

describe('trace event count (Day 44)', () => {
  it('counts every event in the trace', () => {
    const trace = [
      { type: 'user', content: '计算 3 + 4' },
      { type: 'modelReply', step: 1 },
      { type: 'toolResult', name: 'calculator' },
      { type: 'final', content: '7' },
    ];
    expect(countTraceEvents(trace)).toBe(4);
    expect(hasTraceEvents(trace)).toBe(true);
  });

  it('counts an empty trace as zero', () => {
    expect(countTraceEvents([])).toBe(0);
    expect(hasTraceEvents([])).toBe(false);
  });

  it('treats non-array values as an empty trace', () => {
    expect(countTraceEvents(undefined)).toBe(0);
    expect(countTraceEvents(null)).toBe(0);
    expect(countTraceEvents('user')).toBe(0);
    expect(countTraceEvents(42)).toBe(0);
    expect(hasTraceEvents(undefined)).toBe(false);
  });

  it('skips entries that are not events with a type', () => {
    const trace = [
      { type: 'user', content: 'hi' },
      null,
      'final',
      42,
      {},
      { type: '' },
      { type: '   ' },
      { type: 7 },
      { type: 'final', content: 'done' },
    ];
    expect(countTraceEvents(trace)).toBe(2);
  });

  it('does not mutate the trace it counts', () => {
    const trace = [{ type: 'user', content: 'hi' }, { type: 'final', content: 'ok' }];
    const snapshot = JSON.stringify(trace);
    countTraceEvents(trace);
    formatTraceEventCount(trace);
    expect(JSON.stringify(trace)).toBe(snapshot);
  });

  it('formats a one-line total, or notes an empty trace', () => {
    expect(formatTraceEventCount([{ type: 'user' }])).toBe('轨迹事件：共 1 个');
    expect(
      formatTraceEventCount([{ type: 'user' }, { type: 'final' }, { type: 'runStats' }]),
    ).toBe('轨迹事件：共 3 个');
    expect(formatTraceEventCount([])).toBe('轨迹事件：暂无');
    expect(formatTraceEventCount(undefined)).toBe('轨迹事件：暂无');
  });
});
