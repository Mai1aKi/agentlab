// Day 35 · Eval step limit: an eval task may declare a maximum
// number of steps; a run that takes more steps than that fails the
// task even when its tool calls were exactly right. Pure helpers —
// a missing or malformed limit means "no limit", so a bad config
// can never fail every task by accident.

/** Sanitize a declared step limit. Only a positive finite number
 *  counts (fractions floor); anything else means no limit. */
export function sanitizeEvalStepLimit(value: unknown): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined;
  const limit = Math.floor(value);
  return limit > 0 ? limit : undefined;
}

/** Sanitize an observed step count: non-negative integer, bad
 *  values (non-number / non-finite / negative) count as 0. */
export function sanitizeEvalSteps(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return 0;
  return Math.floor(value);
}

/** True only when a limit is set and the run strictly exceeds it —
 *  landing exactly on the limit still passes. */
export function isOverEvalStepLimit(steps: unknown, maxSteps: unknown): boolean {
  const limit = sanitizeEvalStepLimit(maxSteps);
  if (limit === undefined) return false;
  return sanitizeEvalSteps(steps) > limit;
}

/** One-line summary of a run against its step limit. */
export function formatEvalStepLimitSummary(steps: unknown, maxSteps: unknown): string {
  const actual = sanitizeEvalSteps(steps);
  const limit = sanitizeEvalStepLimit(maxSteps);
  if (limit === undefined) return `评测步数：实际 ${actual} 步，未设步数上限`;
  if (actual > limit) return `评测步数：实际 ${actual} 步，超过步数上限 ${limit} 步`;
  return `评测步数：实际 ${actual} 步，未超过步数上限 ${limit} 步`;
}
