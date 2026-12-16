import { afterEach, describe, expect, it } from 'vitest';
import {
  canClearCustomKnowledge,
  clearableCustomCount,
  formatKbClearLabel,
  formatKbClearSummary,
} from '../src/agent/kbClear';
import {
  KNOWLEDGE_BASE,
  clearCustomKnowledge,
  importKnowledgeDocument,
  listCustomKnowledge,
  searchKnowledgeBase,
} from '../src/agent/builtinTools';

afterEach(() => clearCustomKnowledge());

describe('clearableCustomCount', () => {
  it('counts imported documents in both content and text shapes', () => {
    expect(
      clearableCustomCount([{ content: '导入一' }, { text: '导入二' }]),
    ).toBe(2);
  });

  it('skips entries without usable text and non-array sides', () => {
    expect(
      clearableCustomCount([{ content: '真文档' }, {}, null, 'junk', 42]),
    ).toBe(1);
    expect(clearableCustomCount(undefined)).toBe(0);
    expect(clearableCustomCount('not an array')).toBe(0);
    expect(clearableCustomCount([])).toBe(0);
  });

  it('does not mutate the imported list', () => {
    const custom = [{ content: '导入一' }];
    clearableCustomCount(custom);
    expect(custom).toEqual([{ content: '导入一' }]);
  });
});

describe('canClearCustomKnowledge / formatKbClearLabel', () => {
  it('enables clearing only when something is imported', () => {
    expect(canClearCustomKnowledge([{ content: '导入一' }])).toBe(true);
    expect(canClearCustomKnowledge([])).toBe(false);
    expect(canClearCustomKnowledge(undefined)).toBe(false);
  });

  it('labels the button with the count, or says nothing to clear', () => {
    expect(formatKbClearLabel([{ content: '一' }, { content: '二' }])).toBe(
      '清空导入文档（2 篇）',
    );
    expect(formatKbClearLabel([])).toBe('暂无导入文档可清空');
    expect(formatKbClearLabel(undefined)).toBe('暂无导入文档可清空');
  });
});

describe('formatKbClearSummary', () => {
  it('reports the cleared count and that built-ins are untouched', () => {
    expect(formatKbClearSummary(3)).toBe(
      '已清空导入的 3 篇自定义文档，内置知识库不受影响。',
    );
    expect(formatKbClearSummary(0)).toBe('没有导入的自定义文档，无需清空。');
  });

  it('sanitises bad cleared counts instead of printing them', () => {
    expect(formatKbClearSummary(2.9)).toContain('2 篇');
    expect(formatKbClearSummary(-1)).toBe('没有导入的自定义文档，无需清空。');
    expect(formatKbClearSummary(Number.NaN)).toBe(
      '没有导入的自定义文档，无需清空。',
    );
    expect(formatKbClearSummary('3')).toBe('没有导入的自定义文档，无需清空。');
  });
});

describe('clearing the real custom store', () => {
  it('removes imported documents, reports how many, keeps built-ins', () => {
    importKnowledgeDocument('自定义甲', 'xylophonequartz 紫水晶矿脉的分布记录，只在导入文档里出现。');
    importKnowledgeDocument('自定义乙', '另一篇导入文档，讲青铜器修复。');
    expect(canClearCustomKnowledge(listCustomKnowledge())).toBe(true);
    expect(searchKnowledgeBase('xylophonequartz').length).toBeGreaterThan(0);

    const cleared = clearCustomKnowledge();
    expect(cleared).toBe(2);
    expect(listCustomKnowledge()).toEqual([]);
    expect(canClearCustomKnowledge(listCustomKnowledge())).toBe(false);
    expect(searchKnowledgeBase('xylophonequartz')).toEqual([]);
    expect(KNOWLEDGE_BASE.length).toBeGreaterThan(0);
    expect(searchKnowledgeBase('RAG').length).toBeGreaterThan(0);

    // Clearing an already-empty store is a no-op reporting zero.
    expect(clearCustomKnowledge()).toBe(0);
  });
});
