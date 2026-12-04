// Sub-agent timing (Day 34): every completed sub-agent is annotated
// with how long it took, so a slow researcher or writer stands out
// in the trace instead of hiding inside the whole multi-agent run.
// Reuses the Day 20 tool-timing sanitizer / measurer / formatter —
// the same clock discipline — and adds pure helpers to collect the
// per-role durations out of a trace. Pure functions over the trace.

import {
  formatToolDuration,
  measureToolDuration,
  sanitizeToolDuration,
} from './toolTiming';
import type { TraceEvent } from './types';

/** Coerce an unknown duration into a safe millisecond count
 *  (Day 20 rules: bad / negative / non-finite become 0, fractions
 *  are floored). */
export function sanitizeSubAgentDuration(value: unknown): number {
  return sanitizeToolDuration(value);
}

/** The elapsed time between two clock readings, sanitized; a clock
 *  that went backwards yields 0. */
export function measureSubAgentDuration(startedAt: unknown, endedAt: unknown): number {
  return measureToolDuration(startedAt, endedAt);
}

/** One-line rendering of a sub-agent's duration. Missing durations
 *  (traces recorded before Day 34) render as 0 ms. */
export function formatSubAgentDuration(durationMs: unknown): string {
  return formatToolDuration(durationMs);
}

export interface SubAgentTiming {
  role: string;
  durationMs: number;
}

/** The durations of the completed sub-agents in a trace, in trace
 *  order. Only subAgentDone events count; a started-but-unfinished
 *  sub-agent has no duration yet, and a done event without a
 *  duration (an old trace) counts as 0 ms. */
export function collectSubAgentDurations(
  trace: readonly TraceEvent[],
): SubAgentTiming[] {
  const timings: SubAgentTiming[] = [];
  for (const event of trace) {
    if (event.type === 'subAgentDone') {
      timings.push({
        role: event.role,
        durationMs: sanitizeSubAgentDuration(event.durationMs),
      });
    }
  }
  return timings;
}

/** One-line summary of the per-sub-agent durations in a trace.
 *  With no completed sub-agent it says so plainly. */
export function formatSubAgentTimingSummary(trace: readonly TraceEvent[]): string {
  const timings = collectSubAgentDurations(trace);
  if (timings.length === 0) return '子 Agent 耗时：暂无已完成的子 Agent';
  const parts = timings
    .map((t) => `${t.role} ${formatSubAgentDuration(t.durationMs)}`)
    .join(' · ');
  return `子 Agent 耗时：${parts}`;
}
