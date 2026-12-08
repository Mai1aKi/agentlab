// Answer copy (Day 38): the final answer bubble can be copied
// with one click. What gets copied is the original answer text
// exactly as the model produced it — never the rendered Markdown
// HTML — so pasting elsewhere keeps headings, tables and code
// fences intact. Empty / whitespace-only / non-string values are
// not copyable: a broken value must not put junk on the clipboard.

/** The answer text to copy, verbatim, or null when not copyable. */
export function copyableAnswerText(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  return value.trim() === '' ? null : value;
}

/** Whether this value has an answer worth copying. */
export function canCopyAnswer(value: unknown): boolean {
  return copyableAnswerText(value) !== null;
}

/** Label for the copy button on an answer bubble. */
export function formatAnswerCopyLabel(value: unknown): string {
  return canCopyAnswer(value) ? '复制回答' : '复制回答（暂无内容）';
}

/** One-line summary for the status line after a copy attempt. */
export function formatAnswerCopySummary(value: unknown): string {
  const text = copyableAnswerText(value);
  if (text === null) return '暂无可复制的回答';
  return `已复制回答 · ${text.length} 字`;
}
