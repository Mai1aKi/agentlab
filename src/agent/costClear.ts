// Cost table clearing (Day 49): the Day 17 comparison table keeps
// the session's recent run costs, but starting a fresh comparison
// meant reloading the page. These pure helpers decide how many
// rows a clear would remove, whether clearing makes sense, what
// the button and the status line say, and produce the emptied
// history — the history itself stays owned by the console.

import type { RunCostEntry } from './costComparison';

/** True when an entry looks like a real cost row (an object with a
 *  stats object). Bad entries never inflate the clearable count. */
function isCostEntry(entry: unknown): boolean {
  if (typeof entry !== 'object' || entry === null) return false;
  const stats = (entry as RunCostEntry).stats;
  return typeof stats === 'object' && stats !== null;
}

/** How many cost rows a clear would remove. A non-array history
 *  counts as empty, so bad data never enables the button. */
export function clearableCostCount(entries: unknown): number {
  if (!Array.isArray(entries)) return 0;
  return entries.filter(isCostEntry).length;
}

/** Whether there is any cost history to clear right now. */
export function canClearRunCosts(entries: unknown): boolean {
  return clearableCostCount(entries) > 0;
}

/** The history after a clear: always a fresh empty array, and the
 *  input history is left untouched. */
export function clearRunCosts(
  entries: readonly RunCostEntry[],
): RunCostEntry[] {
  void entries;
  return [];
}

/** Button label: names the count when clearing is possible, and
 *  says plainly when there is no history to clear. */
export function formatCostClearLabel(entries: unknown): string {
  const count = clearableCostCount(entries);
  if (count === 0) return '暂无成本记录可清空';
  return `清空成本对比（${count} 次）`;
}

/** Sanitise a cleared count reported back to the status line:
 *  finite non-negative numbers floor to an integer, else 0. */
function sanitizeClearedCount(cleared: unknown): number {
  if (typeof cleared !== 'number' || !Number.isFinite(cleared) || cleared <= 0) {
    return 0;
  }
  return Math.floor(cleared);
}

/** One-line status summary after a clear: how many rows went
 *  away, or that there was nothing to clear. */
export function formatCostClearSummary(cleared: unknown): string {
  const count = sanitizeClearedCount(cleared);
  if (count === 0) return '暂无运行成本记录，无需清空。';
  return `已清空成本对比历史（${count} 次运行），下一次运行会重新开始记录。`;
}
