// Tool call preview (Day 31): a tool call's full argument JSON is
// hard to scan in the trace — the reader wants one line first that
// says which tool runs with what, before the pretty-printed block.
// These pure helpers render that one-line summary: argument values
// are compacted (whitespace collapsed, long values clipped) and
// the whole line is capped, so a huge argument can never turn the
// "preview" into another wall of text.

import type { ToolCall, TraceEvent } from './types';

/** Maximum length of one preview line, ellipsis included. */
export const MAX_TOOL_PREVIEW_CHARS = 80;

/** Maximum length of one argument value inside a preview. */
export const MAX_TOOL_ARG_CHARS = 24;

function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, Math.max(0, max - 1))}…`;
}

/** Compact one argument value for a preview line: strings are
 *  whitespace-collapsed, numbers / booleans / null render plainly,
 *  arrays and objects render as compact JSON, and anything else
 *  (undefined, functions, unserializable values) renders as '—'.
 *  Every rendering is clipped to MAX_TOOL_ARG_CHARS. */
export function formatToolArgValue(value: unknown): string {
  let rendered: string;
  if (typeof value === 'string') {
    const collapsed = value.replace(/\s+/g, ' ').trim();
    rendered = collapsed === '' ? '(空)' : collapsed;
  } else if (typeof value === 'number') {
    rendered = Number.isFinite(value) ? String(value) : '—';
  } else if (typeof value === 'boolean' || value === null) {
    rendered = String(value);
  } else if (Array.isArray(value) || typeof value === 'object') {
    try {
      rendered = JSON.stringify(value) ?? '—';
    } catch {
      rendered = '—';
    }
  } else {
    rendered = '—';
  }
  return clip(rendered, MAX_TOOL_ARG_CHARS);
}

/** One-line preview of a single tool call: `name(k=v, …)`, or
 *  `name(无参数)` when it carries no arguments. A missing or
 *  blank tool name falls back to '未知工具' instead of printing
 *  an empty name; a non-object args bag counts as no arguments.
 *  The line never exceeds MAX_TOOL_PREVIEW_CHARS. */
export function formatToolCallPreview(call: unknown): string {
  const candidate = (call ?? {}) as Partial<ToolCall>;
  const name =
    typeof candidate.name === 'string' && candidate.name.trim() !== ''
      ? candidate.name.trim()
      : '未知工具';
  const args =
    candidate.args !== null &&
    typeof candidate.args === 'object' &&
    !Array.isArray(candidate.args)
      ? candidate.args
      : {};
  const entries = Object.entries(args);
  if (entries.length === 0) return clip(`${name}(无参数)`, MAX_TOOL_PREVIEW_CHARS);
  const parts = entries.map(([key, value]) => `${key}=${formatToolArgValue(value)}`);
  return clip(`${name}(${parts.join(', ')})`, MAX_TOOL_PREVIEW_CHARS);
}

/** Previews for every tool call a trace's model replies requested,
 *  in trace order (a multi-call reply contributes one preview per
 *  call, in call order). Text and plan replies contribute none. */
export function collectToolCallPreviews(events: readonly TraceEvent[]): string[] {
  const previews: string[] = [];
  for (const event of events) {
    if (event.type !== 'modelReply') continue;
    if (event.reply.type === 'toolCall') previews.push(formatToolCallPreview(event.reply.call));
    else if (event.reply.type === 'toolCalls') {
      for (const call of event.reply.calls) previews.push(formatToolCallPreview(call));
    }
  }
  return previews;
}

/** One-line summary of a trace's tool call previews for the
 *  console: the previews joined on one line, or an explicit note
 *  that this run called no tools. */
export function formatToolPreviewSummary(events: readonly TraceEvent[]): string {
  const previews = collectToolCallPreviews(events);
  if (previews.length === 0) return '工具参数预览：本次运行没有工具调用';
  return clip(`工具参数预览：${previews.join('；')}`, MAX_TOOL_PREVIEW_CHARS * 2);
}
