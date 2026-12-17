import { describe, expect, it } from 'vitest';
import {
  formatTemplateSearchSummary,
  matchesTemplateSearch,
  normalizeTemplateQuery,
  searchPromptTemplates,
  templateSearchText,
} from '../src/agent/templateSearch';
import { BUILTIN_PROMPT_TEMPLATES } from '../src/agent/templates';

describe('template search (Day 47)', () => {
  it('normalizes queries: trim, collapse whitespace, lowercase, bad values empty', () => {
    expect(normalizeTemplateQuery('  Multi   Agent ')).toBe('multi agent');
    expect(normalizeTemplateQuery('')).toBe('');
    expect(normalizeTemplateQuery(undefined)).toBe('');
    expect(normalizeTemplateQuery(42)).toBe('');
  });

  it('searchable text covers id, label, prompt, and placeholders', () => {
    const text = templateSearchText(BUILTIN_PROMPT_TEMPLATES[0]);
    expect(text).toContain('explain-concept');
    expect(text).toContain('解释概念');
    expect(text).toContain('{topic}');
    expect(text).toContain('topic');
  });

  it('matches case-insensitively and the empty query matches everything', () => {
    const multi = BUILTIN_PROMPT_TEMPLATES.find((t) => t.id === 'multi-agent-topic')!;
    expect(matchesTemplateSearch(multi, 'AGENT')).toBe(true);
    expect(matchesTemplateSearch(multi, '计算')).toBe(false);
    expect(matchesTemplateSearch(multi, '')).toBe(true);
    expect(matchesTemplateSearch(multi, null)).toBe(true);
  });

  it('keeps hits in original order without mutating the library', () => {
    const before = [...BUILTIN_PROMPT_TEMPLATES];
    const hits = searchPromptTemplates(BUILTIN_PROMPT_TEMPLATES, '计算');
    expect(hits.map((t) => t.id)).toEqual(['calculate', 'calculate-and-clock']);
    expect(BUILTIN_PROMPT_TEMPLATES).toEqual(before);
    expect(searchPromptTemplates(BUILTIN_PROMPT_TEMPLATES, '不存在的词')).toEqual([]);
  });

  it('can find templates by placeholder name', () => {
    const hits = searchPromptTemplates(BUILTIN_PROMPT_TEMPLATES, 'expression');
    expect(hits.map((t) => t.id)).toEqual(['calculate', 'calculate-and-clock']);
  });

  it('formats the one-line summary in all four states', () => {
    expect(formatTemplateSearchSummary([], '计算')).toBe('暂无示例模板。');
    expect(formatTemplateSearchSummary(BUILTIN_PROMPT_TEMPLATES, '')).toContain(
      `显示全部 ${BUILTIN_PROMPT_TEMPLATES.length} 个模板`,
    );
    expect(formatTemplateSearchSummary(BUILTIN_PROMPT_TEMPLATES, '计算')).toContain('2/');
    expect(formatTemplateSearchSummary(BUILTIN_PROMPT_TEMPLATES, 'zzz')).toContain(
      '没有模板命中「zzz」',
    );
  });
});
