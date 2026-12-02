// Sub-agent cost rollup (Day 32): a multi-agent run has no model
// steps of its own — its work happens inside the sub-agents. Each
// completed sub-agent (a subAgentDone event) counts as one step, and
// those steps merge into the run's cost stats so the cost panel and
// the cost comparison table see the team's real footprint instead of
// a misleading zero. A sub-agent that started but never finished
// does not count: unfinished work is not a completed step.
// Pure functions over the trace and a RunStats value.

import type { RunStats, TraceEvent } from './types';

function sanitizeCount(value: number): number {
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

/** How many steps the sub-agents contributed: one per completed
 *  sub-agent (subAgentDone), in any role. Started-but-unfinished
 *  sub-agents and every other event count as zero. */
export function countSubAgentSteps(trace: readonly TraceEvent[]): number {
  let steps = 0;
  for (const event of trace) {
    if (event.type === 'subAgentDone') steps += 1;
  }
  return steps;
}

/** Merge the sub-agent steps of a trace into run stats, returning a
 *  new RunStats (the input is not mutated). Every field is sanitized
 *  to a non-negative integer first, so a bad stats value cannot leak
 *  into the merged result. */
export function includeSubAgentSteps(
  stats: RunStats,
  trace: readonly TraceEvent[],
): RunStats {
  return {
    steps: sanitizeCount(stats.steps) + countSubAgentSteps(trace),
    toolCalls: sanitizeCount(stats.toolCalls),
    toolErrors: sanitizeCount(stats.toolErrors),
    durationMs: sanitizeCount(stats.durationMs),
  };
}

/** One-line rendering of the rollup: how many sub-agent steps were
 *  merged and the resulting total step count. With no completed
 *  sub-agent it says so plainly instead of implying a merge. */
export function formatSubAgentCostSummary(
  trace: readonly TraceEvent[],
  merged: RunStats,
): string {
  const subSteps = countSubAgentSteps(trace);
  if (subSteps === 0) return '子 Agent 步数 0 · 无子 Agent 成本并入';
  return `子 Agent 步数 ${subSteps} · 已并入运行成本（总步数 ${sanitizeCount(merged.steps)}）`;
}
