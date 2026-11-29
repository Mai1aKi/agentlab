// Day 29 · Eval failure focus: after a bench batch, let the reader
// narrow the per-task results down to only the tasks that did not
// pass, so failures are not buried among the passes. Pure helpers —
// filtering never mutates the batch, and an unknown mode falls back
// to showing everything.

import type { EvalCaseResult } from './eval';

export type EvalFocusMode = 'all' | 'failed';

export const EVAL_FOCUS_MODES: { mode: EvalFocusMode; label: string }[] = [
  { mode: 'all', label: '全部' },
  { mode: 'failed', label: '只看未通过' },
];

/** Unknown / missing modes fall back to 'all' — a bad mode must
 *  never hide every result. */
export function normalizeEvalFocus(value: unknown): EvalFocusMode {
  return value === 'failed' ? 'failed' : 'all';
}

/** How many tasks in the batch did not pass. */
export function countFailedEvalResults(results: readonly EvalCaseResult[]): number {
  return results.filter((r) => !r.correct).length;
}

/** Results visible under a focus mode, in the original order.
 *  Returns a new array; the batch itself is never changed. */
export function filterEvalResults(
  results: readonly EvalCaseResult[],
  mode: unknown,
): EvalCaseResult[] {
  const normalized = normalizeEvalFocus(mode);
  if (normalized === 'all') return [...results];
  return results.filter((r) => !r.correct);
}

/** One-line summary of what the current focus is showing. */
export function formatEvalFocusSummary(
  results: readonly EvalCaseResult[],
  mode: unknown,
): string {
  const normalized = normalizeEvalFocus(mode);
  const total = results.length;
  const failed = countFailedEvalResults(results);
  if (total === 0) return '暂无评测结果，先运行一次评测台跑批。';
  if (normalized === 'all') {
    return `评测结果：全部 ${total} 个任务（未通过 ${failed} 个）`;
  }
  if (failed === 0) {
    return `评测失败聚焦：全部 ${total} 个任务均已通过，暂无未通过任务`;
  }
  return `评测失败聚焦：只看未通过 ${failed}/${total} 个任务`;
}
