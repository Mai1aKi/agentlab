import { describe, expect, it } from 'vitest';
import {
  canCopySubAgentSummary,
  copyableSubAgentSummary,
  formatSubAgentCopyLabel,
  formatSubAgentCopySummary,
  normalizeSubAgentCopyRole,
} from '../src/agent/subAgentCopy';

describe('sub-agent result copy (Day 43)', () => {
  it('returns the summary verbatim, Markdown and padding intact', () => {
    const text = '  ## 检索结果\n\n- RAG 是检索增强生成  ';
    expect(copyableSubAgentSummary(text)).toBe(text);
  });

  it('treats empty, whitespace-only and non-string values as not copyable', () => {
    expect(copyableSubAgentSummary('')).toBeNull();
    expect(copyableSubAgentSummary('  \n ')).toBeNull();
    expect(copyableSubAgentSummary(undefined)).toBeNull();
    expect(copyableSubAgentSummary(null)).toBeNull();
    expect(copyableSubAgentSummary(42)).toBeNull();
    expect(copyableSubAgentSummary({ summary: 'hi' })).toBeNull();
  });

  it('reports copyability consistently', () => {
    expect(canCopySubAgentSummary('小结')).toBe(true);
    expect(canCopySubAgentSummary('')).toBe(false);
    expect(canCopySubAgentSummary(undefined)).toBe(false);
  });

  it('normalizes the role for labels, with a fallback for bad roles', () => {
    expect(normalizeSubAgentCopyRole(' researcher ')).toBe('researcher');
    expect(normalizeSubAgentCopyRole('')).toBe('子 Agent');
    expect(normalizeSubAgentCopyRole('   ')).toBe('子 Agent');
    expect(normalizeSubAgentCopyRole(undefined)).toBe('子 Agent');
    expect(normalizeSubAgentCopyRole(7)).toBe('子 Agent');
  });

  it('labels the copy button with the role, or notes no content', () => {
    expect(formatSubAgentCopyLabel('writer', '短文')).toBe('复制 writer 小结');
    expect(formatSubAgentCopyLabel('', '短文')).toBe('复制 子 Agent 小结');
    expect(formatSubAgentCopyLabel('writer', '')).toBe('复制小结（暂无内容）');
    expect(formatSubAgentCopyLabel('writer', null)).toBe('复制小结（暂无内容）');
  });

  it('formats a one-line summary with role and character count', () => {
    expect(formatSubAgentCopySummary('researcher', 'abcde')).toBe(
      '已复制 researcher 小结 · 5 字',
    );
    expect(formatSubAgentCopySummary('', 'abc')).toBe('已复制 子 Agent 小结 · 3 字');
    expect(formatSubAgentCopySummary('writer', '')).toBe('暂无可复制的子 Agent 小结');
    expect(formatSubAgentCopySummary('writer', undefined)).toBe(
      '暂无可复制的子 Agent 小结',
    );
  });
});
