import { describe, expect, it } from 'vitest';
import {
  MAX_TOOL_PREVIEW_CHARS,
  collectToolCallPreviews,
  formatToolArgValue,
  formatToolCallPreview,
  formatToolPreviewSummary,
} from '../src/agent/toolPreview';
import type { TraceEvent } from '../src/agent/types';

describe('tool call preview (Day 31)', () => {
  it('formats argument values compactly and clips long ones', () => {
    expect(formatToolArgValue('  计算\n 3 + 4 ')).toBe('计算 3 + 4');
    expect(formatToolArgValue('')).toBe('(空)');
    expect(formatToolArgValue(42)).toBe('42');
    expect(formatToolArgValue(true)).toBe('true');
    expect(formatToolArgValue(null)).toBe('null');
    expect(formatToolArgValue([1, 2])).toBe('[1,2]');
    expect(formatToolArgValue({ a: 1 })).toBe('{"a":1}');
    expect(formatToolArgValue(undefined)).toBe('—');
    expect(formatToolArgValue(Number.NaN)).toBe('—');
    expect(formatToolArgValue('x'.repeat(100)).length).toBe(24);
    expect(formatToolArgValue('x'.repeat(100))).toContain('…');
  });

  it('renders one line per call with its arguments in order', () => {
    expect(
      formatToolCallPreview({ id: '1', name: 'calculator', args: { expression: '3 + 4' } }),
    ).toBe('calculator(expression=3 + 4)');
    expect(
      formatToolCallPreview({
        id: '2',
        name: 'kb_search',
        args: { query: '什么是 RAG', limit: 3 },
      }),
    ).toBe('kb_search(query=什么是 RAG, limit=3)');
  });

  it('says no arguments explicitly and falls back for a bad name or args bag', () => {
    expect(formatToolCallPreview({ id: '1', name: 'clock', args: {} })).toBe('clock(无参数)');
    expect(formatToolCallPreview({ id: '1', name: '  ', args: {} })).toBe('未知工具(无参数)');
    expect(formatToolCallPreview(null)).toBe('未知工具(无参数)');
    expect(formatToolCallPreview({ name: 'clock', args: 'oops' })).toBe('clock(无参数)');
  });

  it('caps the preview line at the maximum length', () => {
    const preview = formatToolCallPreview({
      id: '1',
      name: 'kb_search',
      args: { a: 'x'.repeat(50), b: 'y'.repeat(50), c: 'z'.repeat(50) },
    });
    expect(preview.length).toBe(MAX_TOOL_PREVIEW_CHARS);
    expect(preview).toContain('…');
  });

  it('collects previews from a trace in order, one per call', () => {
    const events: TraceEvent[] = [
      { type: 'user', content: '算一下，再查一下' },
      {
        type: 'modelReply',
        step: 1,
        reply: {
          type: 'toolCalls',
          calls: [
            { id: '1', name: 'calculator', args: { expression: '3 + 4' } },
            { id: '2', name: 'clock', args: {} },
          ],
        },
      },
      { type: 'modelReply', step: 2, reply: { type: 'text', content: '好了' } },
      {
        type: 'modelReply',
        step: 3,
        reply: { type: 'toolCall', call: { id: '3', name: 'kb_search', args: { query: 'RAG' } } },
      },
    ];
    expect(collectToolCallPreviews(events)).toEqual([
      'calculator(expression=3 + 4)',
      'clock(无参数)',
      'kb_search(query=RAG)',
    ]);
    expect(collectToolCallPreviews([])).toEqual([]);
  });

  it('summarizes previews on one line, with an explicit no-call case', () => {
    const events: TraceEvent[] = [
      {
        type: 'modelReply',
        step: 1,
        reply: { type: 'toolCall', call: { id: '1', name: 'clock', args: {} } },
      },
    ];
    expect(formatToolPreviewSummary(events)).toBe('工具参数预览：clock(无参数)');
    expect(formatToolPreviewSummary([])).toBe('工具参数预览：本次运行没有工具调用');
  });
});
