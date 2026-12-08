import { describe, expect, it } from 'vitest';
import {
  canCopyAnswer,
  copyableAnswerText,
  formatAnswerCopyLabel,
  formatAnswerCopySummary,
} from '../src/agent/answerCopy';

describe('answer copy (Day 38)', () => {
  it('returns the original text verbatim, Markdown and padding intact', () => {
    const text = '  # 标题\n\n| a | b |\n\n```ts\nconst x = 1;\n```  ';
    expect(copyableAnswerText(text)).toBe(text);
  });

  it('treats empty, whitespace-only and non-string values as not copyable', () => {
    expect(copyableAnswerText('')).toBeNull();
    expect(copyableAnswerText('  \n ')).toBeNull();
    expect(copyableAnswerText(undefined)).toBeNull();
    expect(copyableAnswerText(null)).toBeNull();
    expect(copyableAnswerText(42)).toBeNull();
    expect(copyableAnswerText({ text: 'hi' })).toBeNull();
  });

  it('reports copyability consistently', () => {
    expect(canCopyAnswer('你好')).toBe(true);
    expect(canCopyAnswer('')).toBe(false);
    expect(canCopyAnswer(undefined)).toBe(false);
  });

  it('labels the copy button for both states', () => {
    expect(formatAnswerCopyLabel('答案')).toBe('复制回答');
    expect(formatAnswerCopyLabel('')).toBe('复制回答（暂无内容）');
    expect(formatAnswerCopyLabel(null)).toBe('复制回答（暂无内容）');
  });

  it('formats a one-line summary with the character count', () => {
    expect(formatAnswerCopySummary('abcde')).toBe('已复制回答 · 5 字');
    expect(formatAnswerCopySummary('')).toBe('暂无可复制的回答');
    expect(formatAnswerCopySummary(undefined)).toBe('暂无可复制的回答');
  });
});
