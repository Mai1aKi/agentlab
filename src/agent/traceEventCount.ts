// Trace event count (Day 44): the trace panel shows how many
// events the current trace holds in total, so a long run's size
// is visible at a glance instead of only in the export status
// line. The count is of the whole trace — the Day 16 filter and
// Day 19 search only hide rendered items and never shrink it.

/** Number of real events in a trace; bad entries do not count. */
export function countTraceEvents(trace: unknown): number {
  if (!Array.isArray(trace)) return 0;
  let count = 0;
  for (const event of trace) {
    if (
      event !== null &&
      typeof event === 'object' &&
      typeof (event as { type?: unknown }).type === 'string' &&
      (event as { type: string }).type.trim() !== ''
    ) {
      count += 1;
    }
  }
  return count;
}

/** Whether the trace currently holds any event at all. */
export function hasTraceEvents(trace: unknown): boolean {
  return countTraceEvents(trace) > 0;
}

/** One-line total for the trace panel. */
export function formatTraceEventCount(trace: unknown): string {
  const count = countTraceEvents(trace);
  if (count === 0) return '轨迹事件：暂无';
  return `轨迹事件：共 ${count} 个`;
}
