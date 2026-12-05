import { describe, expect, it } from 'vitest';
import { Agent } from '../src/agent/agent';
import { createDefaultRegistry } from '../src/agent/builtinTools';
import { BUILTIN_EVAL_TASKS, evaluateRun, runEvalSuite } from '../src/agent/eval';
import {
  formatEvalStepLimitSummary,
  isOverEvalStepLimit,
  sanitizeEvalStepLimit,
  sanitizeEvalSteps,
} from '../src/agent/evalStepLimit';
import { MockModel } from '../src/agent/mockModel';
import type { TraceEvent } from '../src/agent/types';

function toolTrace(...names: string[]): TraceEvent[] {
  return names.map((name, i) => ({
    type: 'toolResult' as const,
    call: { id: `call_${i + 1}`, name, args: {} },
    result: 'ok',
    isError: false,
  }));
}

describe('eval step limit (Day 35)', () => {
  it('sanitizes a step limit: positive floors, anything else means no limit', () => {
    expect(sanitizeEvalStepLimit(3)).toBe(3);
    expect(sanitizeEvalStepLimit(3.9)).toBe(3);
    expect(sanitizeEvalStepLimit(0)).toBeUndefined();
    expect(sanitizeEvalStepLimit(-2)).toBeUndefined();
    expect(sanitizeEvalStepLimit(Number.NaN)).toBeUndefined();
    expect(sanitizeEvalStepLimit('3')).toBeUndefined();
    expect(sanitizeEvalStepLimit(undefined)).toBeUndefined();
  });

  it('sanitizes observed steps to a non-negative integer', () => {
    expect(sanitizeEvalSteps(4.7)).toBe(4);
    expect(sanitizeEvalSteps(-1)).toBe(0);
    expect(sanitizeEvalSteps('4')).toBe(0);
    expect(sanitizeEvalSteps(Number.POSITIVE_INFINITY)).toBe(0);
  });

  it('treats landing exactly on the limit as within it and only strict excess as over', () => {
    expect(isOverEvalStepLimit(3, 3)).toBe(false);
    expect(isOverEvalStepLimit(4, 3)).toBe(true);
    expect(isOverEvalStepLimit(2, 3)).toBe(false);
    expect(isOverEvalStepLimit(99, undefined)).toBe(false);
    expect(isOverEvalStepLimit(99, 0)).toBe(false);
  });

  it('fails a run whose tools were right but whose steps exceed the task limit', () => {
    const task = { ...BUILTIN_EVAL_TASKS[0], maxSteps: 2 };
    const within = evaluateRun(task, toolTrace('calculator'), 2);
    expect(within.correct).toBe(true);
    expect(within.overStepLimit).toBe(false);
    expect(within.maxSteps).toBe(2);
    const over = evaluateRun(task, toolTrace('calculator'), 3);
    expect(over.correct).toBe(false);
    expect(over.overStepLimit).toBe(true);
    expect(over.maxSteps).toBe(2);
  });

  it('leaves runs without a limit (or with a malformed one) judged by tools alone', () => {
    const noLimit = { id: 'x', prompt: 'p', expectedTools: ['clock'] };
    const result = evaluateRun(noLimit, toolTrace('clock'), 99);
    expect(result.correct).toBe(true);
    expect(result.overStepLimit).toBe(false);
    expect(result.maxSteps).toBeUndefined();
    const malformed = { ...noLimit, maxSteps: -1 };
    expect(evaluateRun(malformed, toolTrace('clock'), 99).correct).toBe(true);
  });

  it('formats a one-line step-limit summary for the no-limit, within and over states', () => {
    expect(formatEvalStepLimitSummary(2, undefined)).toContain('未设步数上限');
    expect(formatEvalStepLimitSummary(2, 3)).toContain('未超过步数上限 3 步');
    expect(formatEvalStepLimitSummary(5, 3)).toContain('超过步数上限 3 步');
  });

  it('keeps every built-in task passing under its own limit with the real MockModel agent', async () => {
    expect(BUILTIN_EVAL_TASKS.every((t) => sanitizeEvalStepLimit(t.maxSteps) !== undefined)).toBe(
      true,
    );
    const { summary, results } = await runEvalSuite(async (prompt) => {
      const agent = new Agent(new MockModel(), createDefaultRegistry());
      const outcome = await agent.run(prompt);
      return { trace: outcome.trace, steps: outcome.steps };
    });
    expect(summary.passed).toBe(BUILTIN_EVAL_TASKS.length);
    expect(results.every((r) => r.overStepLimit === false)).toBe(true);
  });
});
