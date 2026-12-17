// Day 47 · Template search: narrow the prompt-template chips by
// keyword — only templates whose id, label, prompt text, or
// placeholder names hit the query stay visible. Pure helpers in
// the same spirit as the Day 19 trace search and Day 41 eval
// search: searching never mutates the library, and a blank or bad
// query matches everything, so it can never hide templates by
// accident.

import { templatePlaceholders, type PromptTemplate } from './templates';

/** Coerce an unknown value into a normalized query: non-strings
 *  become the empty query, strings are trimmed, internal runs of
 *  whitespace collapse to one space, and the result is lowercased
 *  so matching is case-insensitive. */
export function normalizeTemplateQuery(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

/** The searchable text of one template: id, label, prompt text,
 *  and its placeholder names. */
export function templateSearchText(template: PromptTemplate): string {
  return [
    template.id,
    template.label,
    template.prompt,
    templatePlaceholders(template).join(' '),
  ].join(' ');
}

/** Case-insensitive substring match; the empty query matches all. */
export function matchesTemplateSearch(
  template: PromptTemplate,
  query: unknown,
): boolean {
  const normalized = normalizeTemplateQuery(query);
  if (normalized === '') return true;
  return templateSearchText(template).toLowerCase().includes(normalized);
}

/** Templates hitting the query, in the original order. Returns a
 *  new array; the library itself is never changed. */
export function searchPromptTemplates(
  templates: readonly PromptTemplate[],
  query: unknown,
): PromptTemplate[] {
  return templates.filter((t) => matchesTemplateSearch(t, query));
}

/** One-line summary of what the current search is showing. */
export function formatTemplateSearchSummary(
  templates: readonly PromptTemplate[],
  query: unknown,
): string {
  const normalized = normalizeTemplateQuery(query);
  const total = templates.length;
  if (total === 0) return '暂无示例模板。';
  if (normalized === '') {
    return `模板搜索：未输入关键词，显示全部 ${total} 个模板`;
  }
  const hits = searchPromptTemplates(templates, normalized).length;
  if (hits === 0) {
    return `模板搜索：没有模板命中「${normalized}」（共 ${total} 个模板）`;
  }
  return `模板搜索：命中「${normalized}」的模板 ${hits}/${total} 个`;
}
