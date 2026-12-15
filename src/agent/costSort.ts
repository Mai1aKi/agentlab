// Cost table sorting (Day 45): the Day 17 comparison table lists
// runs in the order they happened, so spotting the slowest run
// meant scanning every row. This module adds a duration-descending
// view — pure functions over the same entries, so the console and
// the tests agree. Sorting never mutates the history: chronological
// order stays the record, sorted order is only a view.

import { sanitizeRunStats, type RunCostEntry } from './costComparison';

/** How the cost table orders its rows. */
export type CostSortMode = 'chronological' | 'duration-desc';

/** Anything that is not the explicit sorted mode falls back to
 *  chronological — a bad value can never hide or scramble rows. */
export function normalizeCostSortMode(value: unknown): CostSortMode {
  return value === 'duration-desc' ? 'duration-desc' : 'chronological';
}

/** Flip between chronological and duration-descending. */
export function toggleCostSortMode(mode: unknown): CostSortMode {
  return normalizeCostSortMode(mode) === 'duration-desc'
    ? 'chronological'
    : 'duration-desc';
}

/** Entries ordered by sanitized duration, slowest first. Ties keep
 *  their original (chronological) order, bad durations count as 0
 *  and sink to the bottom, and the input array is left untouched.
 *  A non-array history sorts to an empty table. */
export function sortRunCostsByDuration(
  entries: readonly RunCostEntry[],
): RunCostEntry[] {
  if (!Array.isArray(entries)) return [];
  return entries
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) => {
      const byDuration =
        sanitizeRunStats(b.entry.stats).durationMs -
        sanitizeRunStats(a.entry.stats).durationMs;
      return byDuration !== 0 ? byDuration : a.index - b.index;
    })
    .map(({ entry }) => entry);
}

/** Rows in the order the table should show for `mode`. */
export function orderRunCosts(
  entries: readonly RunCostEntry[],
  mode: unknown,
): RunCostEntry[] {
  if (!Array.isArray(entries)) return [];
  return normalizeCostSortMode(mode) === 'duration-desc'
    ? sortRunCostsByDuration(entries)
    : [...entries];
}

/** Button label naming the view a click switches to. */
export function formatCostSortLabel(mode: unknown): string {
  return normalizeCostSortMode(mode) === 'duration-desc'
    ? '按时间顺序'
    : '按耗时从高到低';
}

/** One-line summary of the current ordering. */
export function formatCostSortSummary(mode: unknown): string {
  return normalizeCostSortMode(mode) === 'duration-desc'
    ? '已按耗时从高到低排序'
    : '按运行先后顺序';
}
