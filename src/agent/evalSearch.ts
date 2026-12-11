// Day 41 · Eval result search: after a bench batch, let the reader
// narrow the per-task results by keyword — only tasks whose id,
// prompt, expected / actual tools, or pass/fail wording hit the
// query stay visible. Pure helpers in the same spirit as the Day 19
// trace search and Day 29 failure focus: searching never mutates
// the batch, and a blank or bad query matches everything, so it can
// never hide results by accident. It stacks with the failure focus:
// the console applies focus first, then search.

import type { EvalCaseResult } from './eval';

/** Coerce an unknown value into a normalized query: non-strings
 *  become the empty query, strings are trimmed, internal runs of
 *  whitespace collapse to one space, and the result is lowercased
 *  so matching is case-insensitive. */
export function normalizeEvalQuery(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

/** The searchable text of one result: id, prompt, expected and
 *  actual tool names, the pass/fail wording the panel shows, step
 *  count, and the over-step-limit wording when it applies. */
export function evalResultSearchText(result: EvalCaseResult): string {
  const parts = [
    result.id,
    result.prompt,
    result.expectedTools.join(' '),
    result.actualTools.join(' '),
    result.correct ? '通过 ✓' : '未通过 ✗',
    `${result.steps} 步`,
  ];
  if (result.overStepLimit) {
    parts.push(`超过步数上限 ${result.maxSteps ?? ''} 步`);
  }
  return parts.join(' ');
}

/** Case-insensitive substring match; the empty query matches all. */
export function matchesEvalSearch(result: EvalCaseResult, query: unknown): boolean {
  const normalized = normalizeEvalQuery(query);
  if (normalized === '') return true;
  return evalResultSearchText(result).toLowerCase().includes(normalized);
}

/** Results hitting the query, in the original order. Returns a new
 *  array; the batch itself is never changed. */
export function searchEvalResults(
  results: readonly EvalCaseResult[],
  query: unknown,
): EvalCaseResult[] {
  return results.filter((r) => matchesEvalSearch(r, query));
}

/** One-line summary of what the current search is showing. */
export function formatEvalSearchSummary(
  results: readonly EvalCaseResult[],
  query: unknown,
): string {
  const normalized = normalizeEvalQuery(query);
  const total = results.length;
  if (total === 0) return '暂无评测结果，先运行一次评测台跑批。';
  if (normalized === '') {
    return `评测搜索：未输入关键词，显示全部 ${total} 个任务`;
  }
  const hits = searchEvalResults(results, normalized).length;
  if (hits === 0) {
    return `评测搜索：没有任务命中「${normalized}」（共 ${total} 个任务）`;
  }
  return `评测搜索：命中「${normalized}」的任务 ${hits}/${total} 个`;
}
