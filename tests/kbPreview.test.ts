import { describe, expect, it } from 'vitest';
import {
  MAX_KB_PREVIEW_CHARS,
  formatKbPreviewSummary,
  isKbHitExpanded,
  kbHitPreviewKey,
  makeKbPreview,
  sanitizeKbPreviewChars,
  toggleKbHitExpanded,
} from '../src/agent/kbPreview';
import type { RagHit } from '../src/agent/rag';
import { searchKnowledgeChunks } from '../src/agent/builtinTools';

const hit: RagHit = {
  title: 'RAG（检索增强生成）',
  chunkIndex: 2,
  text: '片段原文',
  score: 0.42,
};

describe('sanitizeKbPreviewChars / makeKbPreview', () => {
  it('passes short fragments through untouched and says not truncated', () => {
    const preview = makeKbPreview('短片段');
    expect(preview).toEqual({ preview: '短片段', fullText: '短片段', truncated: false, totalChars: 3 });
    expect(makeKbPreview('x'.repeat(MAX_KB_PREVIEW_CHARS)).truncated).toBe(false);
  });

  it('clips long fragments to the limit with an ellipsis and keeps the full text', () => {
    const text = '长'.repeat(MAX_KB_PREVIEW_CHARS + 10);
    const preview = makeKbPreview(text);
    expect(preview.truncated).toBe(true);
    expect(preview.preview).toBe(`${'长'.repeat(MAX_KB_PREVIEW_CHARS)}…`);
    expect(preview.fullText).toBe(text);
    expect(preview.totalChars).toBe(text.length);
  });

  it('sanitizes bad limits to the default and non-string text to empty', () => {
    expect(sanitizeKbPreviewChars(10.9)).toBe(10);
    expect(sanitizeKbPreviewChars(0)).toBe(MAX_KB_PREVIEW_CHARS);
    expect(sanitizeKbPreviewChars(-3)).toBe(MAX_KB_PREVIEW_CHARS);
    expect(sanitizeKbPreviewChars('20')).toBe(MAX_KB_PREVIEW_CHARS);
    expect(sanitizeKbPreviewChars(Number.NaN)).toBe(MAX_KB_PREVIEW_CHARS);
    expect(makeKbPreview(undefined)).toEqual({ preview: '', fullText: '', truncated: false, totalChars: 0 });
    expect(makeKbPreview('abcdef', 3).preview).toBe('abc…');
  });
});

describe('expand state', () => {
  it('builds a stable 1-based key for a hit and falls back for bad titles', () => {
    expect(kbHitPreviewKey(hit)).toBe('RAG（检索增强生成）#3');
    expect(kbHitPreviewKey({ ...hit, title: ' ', chunkIndex: -1 })).toBe('未知文档#1');
  });

  it('toggles keys immutably and ignores blank keys', () => {
    const start: string[] = [];
    const opened = toggleKbHitExpanded(start, '文档#1');
    expect(opened).toEqual(['文档#1']);
    expect(start).toEqual([]);
    expect(isKbHitExpanded(opened, '文档#1')).toBe(true);
    expect(toggleKbHitExpanded(opened, '文档#1')).toEqual([]);
    expect(toggleKbHitExpanded(opened, '')).toBe(opened);
    expect(isKbHitExpanded(opened, '')).toBe(false);
  });
});

describe('formatKbPreviewSummary', () => {
  it('renders the expandable and already-full states on one line', () => {
    expect(formatKbPreviewSummary(makeKbPreview('短片段'))).toBe('片段预览：全文 3 字（已完整显示）');
    const long = formatKbPreviewSummary(makeKbPreview('长'.repeat(70)));
    expect(long).toContain('可展开看全文');
    expect(long).toContain('共 70 字');
  });
});

describe('kb_search hits preview end to end', () => {
  it('real kb_search hits can be previewed and expanded back to the full fragment', () => {
    const hits = searchKnowledgeChunks('什么是 RAG 检索');
    expect(hits.length).toBeGreaterThan(0);
    for (const h of hits) {
      const preview = makeKbPreview(h.text, 20);
      expect(preview.fullText).toBe(h.text);
      expect(kbHitPreviewKey(h)).toContain('#');
      if (h.text.length > 20) expect(preview.truncated).toBe(true);
    }
  });
});
