import { describe, expect, it } from 'vitest';
import { runMultiAgent } from '../src/agent/multiAgent';
import { computeRunStats } from '../src/agent/stats';
import {
  countSubAgentSteps,
  formatSubAgentCostSummary,
  includeSubAgentSteps,
} from '../src/agent/subAgentCost';
import type { RunStats, TraceEvent } from '../src/agent/types';

const teamTrace: TraceEvent[] = [
  { type: 'user', content: '多 Agent 协作：什么是 RAG' },
  { type: 'subAgentStarted', role: 'researcher', instruction: '检索' },
  { type: 'subAgentDone', role: 'researcher', summary: '找到 2 条资料' },
  { type: 'subAgentStarted', role: 'writer', instruction: '成文' },
  { type: 'subAgentDone', role: 'writer', summary: '已成文 100 字' },
];

describe('sub-agent cost rollup (Day 32)', () => {
  it('counts one step per completed sub-agent', () => {
    expect(countSubAgentSteps(teamTrace)).toBe(2);
  });

  it('does not count a started-but-unfinished sub-agent or other events', () => {
    const trace: TraceEvent[] = [
      { type: 'user', content: 'hi' },
      { type: 'subAgentStarted', role: 'researcher', instruction: '检索' },
      { type: 'final', content: 'done' },
    ];
    expect(countSubAgentSteps(trace)).toBe(0);
    expect(countSubAgentSteps([])).toBe(0);
  });

  it('merges sub-agent steps into run stats without mutating the input', () => {
    const base: RunStats = { steps: 1, toolCalls: 3, toolErrors: 1, durationMs: 42 };
    const merged = includeSubAgentSteps(base, teamTrace);
    expect(merged).toEqual({ steps: 3, toolCalls: 3, toolErrors: 1, durationMs: 42 });
    expect(base.steps).toBe(1);
  });

  it('sanitizes bad stats fields while merging', () => {
    const bad: RunStats = { steps: -2, toolCalls: 1.9, toolErrors: Number.NaN, durationMs: -5 };
    expect(includeSubAgentSteps(bad, teamTrace)).toEqual({
      steps: 2,
      toolCalls: 1,
      toolErrors: 0,
      durationMs: 0,
    });
  });

  it('formats a one-line summary for merged and empty rollups', () => {
    const merged = includeSubAgentSteps(
      { steps: 0, toolCalls: 0, toolErrors: 0, durationMs: 10 },
      teamTrace,
    );
    expect(formatSubAgentCostSummary(teamTrace, merged)).toContain('子 Agent 步数 2');
    expect(formatSubAgentCostSummary(teamTrace, merged)).toContain('总步数 2');
    expect(formatSubAgentCostSummary([], merged)).toContain('无子 Agent 成本并入');
  });

  it('rolls a real multi-agent run into its run stats', async () => {
    const trace: TraceEvent[] = [];
    await runMultiAgent('RAG', (event) => trace.push(event), () => [
      { title: 'RAG 笔记', text: 'RAG 是检索增强生成。' },
    ]);
    const base = computeRunStats(trace, 25);
    expect(base.steps).toBe(0);
    const merged = includeSubAgentSteps(base, trace);
    expect(merged.steps).toBe(2);
    expect(merged.durationMs).toBe(25);
  });
});
