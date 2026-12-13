// Sub-agent result copy (Day 43): a sub-agent's summary in the
// trace panel can be copied with one click. What gets copied is
// the summary text exactly as the sub-agent produced it — never
// the role / duration annotation rendered around it — so pasting
// elsewhere keeps the original wording intact. Empty /
// whitespace-only / non-string summaries are not copyable: a
// broken value must not put junk on the clipboard.

/** The sub-agent summary text to copy, verbatim, or null. */
export function copyableSubAgentSummary(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  return value.trim() === '' ? null : value;
}

/** Whether this value has a sub-agent summary worth copying. */
export function canCopySubAgentSummary(value: unknown): boolean {
  return copyableSubAgentSummary(value) !== null;
}

/** Role name for copy labels; blank / non-string falls back. */
export function normalizeSubAgentCopyRole(role: unknown): string {
  if (typeof role !== 'string') return '子 Agent';
  const trimmed = role.trim();
  return trimmed === '' ? '子 Agent' : trimmed;
}

/** Label for the copy button on a sub-agent done card. */
export function formatSubAgentCopyLabel(role: unknown, summary: unknown): string {
  if (!canCopySubAgentSummary(summary)) return '复制小结（暂无内容）';
  return `复制 ${normalizeSubAgentCopyRole(role)} 小结`;
}

/** One-line summary for the status line after a copy attempt. */
export function formatSubAgentCopySummary(role: unknown, summary: unknown): string {
  const text = copyableSubAgentSummary(summary);
  if (text === null) return '暂无可复制的子 Agent 小结';
  return `已复制 ${normalizeSubAgentCopyRole(role)} 小结 · ${text.length} 字`;
}
