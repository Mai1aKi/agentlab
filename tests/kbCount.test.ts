import { afterEach, describe, expect, it } from 'vitest';
import { countKbDocuments, formatKbCountSummary } from '../src/agent/kbCount';
import { chunkText } from '../src/agent/rag';
import {
  KNOWLEDGE_BASE,
  clearCustomKnowledge,
  importKnowledgeDocument,
  listCustomKnowledge,
} from '../src/agent/builtinTools';

afterEach(() => clearCustomKnowledge());

describe('countKbDocuments', () => {
  it('counts documents and chunks on both sides with totals', () => {
    const long = '长句。'.repeat(80); // splits into more than one chunk
    const count = countKbDocuments(
      [{ content: '短文档' }, { content: long }],
      [{ content: '导入的一篇' }],
    );
    expect(count.builtinDocs).toBe(2);
    expect(count.customDocs).toBe(1);
    expect(count.totalDocs).toBe(3);
    expect(count.builtinChunks).toBe(1 + chunkText(long).length);
    expect(count.builtinChunks).toBeGreaterThan(2);
    expect(count.customChunks).toBe(1);
    expect(count.totalChunks).toBe(count.builtinChunks + count.customChunks);
  });

  it('accepts text-shaped documents as well as content-shaped ones', () => {
    const count = countKbDocuments([{ text: 'RAG 文档' }], []);
    expect(count.builtinDocs).toBe(1);
    expect(count.builtinChunks).toBe(1);
  });

  it('skips bad entries and non-array sides instead of counting garbage', () => {
    const count = countKbDocuments(
      [null, 'x', {}, { content: 42 }, { content: '有效' }],
      'not-an-array',
    );
    expect(count.builtinDocs).toBe(1);
    expect(count.builtinChunks).toBe(1);
    expect(count.customDocs).toBe(0);
    expect(count.totalDocs).toBe(1);
  });

  it('counts empty sides as zero', () => {
    expect(countKbDocuments([], [])).toEqual({
      builtinDocs: 0,
      customDocs: 0,
      totalDocs: 0,
      builtinChunks: 0,
      customChunks: 0,
      totalChunks: 0,
    });
    expect(countKbDocuments(undefined, null).totalChunks).toBe(0);
  });

  it('counts the real knowledge base and imported documents', () => {
    const before = countKbDocuments(KNOWLEDGE_BASE, listCustomKnowledge());
    expect(before.builtinDocs).toBe(KNOWLEDGE_BASE.length);
    expect(before.builtinChunks).toBe(
      KNOWLEDGE_BASE.reduce((sum, e) => sum + chunkText(e.content).length, 0),
    );
    expect(before.customDocs).toBe(0);
    importKnowledgeDocument('计数笔记', '这是一篇用来验证文档计数的导入文档。');
    const after = countKbDocuments(KNOWLEDGE_BASE, listCustomKnowledge());
    expect(after.customDocs).toBe(1);
    expect(after.customChunks).toBe(1);
    expect(after.totalDocs).toBe(before.totalDocs + 1);
    expect(after.totalChunks).toBe(before.totalChunks + 1);
  });
});

describe('formatKbCountSummary', () => {
  it('renders one line with both sides and the totals', () => {
    const count = countKbDocuments([{ content: '甲' }], [{ content: '乙' }]);
    expect(formatKbCountSummary(count)).toBe(
      '知识库：内置 1 篇（1 个片段） · 导入 1 篇（1 个片段） · 共 2 篇 / 2 个片段',
    );
  });

  it('renders an empty knowledge base plainly', () => {
    expect(formatKbCountSummary(countKbDocuments([], []))).toContain('共 0 篇 / 0 个片段');
  });
});
