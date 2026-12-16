// Knowledge-base import clearing (Day 46): documents imported at
// runtime (via kb_import) can be cleared in one click from the
// console, without touching the built-in notes. These pure helpers
// decide how many imported documents are clearable, whether the
// clear button should be enabled, and what the button and the
// status line say — the actual store lives in builtinTools.

/** A document-like value, same shapes kbCount recognises:
 *  knowledge entries carry `content`, RAG documents carry `text`. */
interface KbDocumentLike {
  content?: unknown;
  text?: unknown;
}

/** True when an entry carries usable document text. Entries
 *  without it are not real imported documents (kbCount skips them
 *  too), so they never inflate the clearable count. */
function hasDocumentText(entry: unknown): boolean {
  if (typeof entry !== 'object' || entry === null) return false;
  const doc = entry as KbDocumentLike;
  return typeof doc.content === 'string' || typeof doc.text === 'string';
}

/** How many imported documents a clear would remove. A non-array
 *  side counts as empty, so bad data never enables the button. */
export function clearableCustomCount(custom: unknown): number {
  if (!Array.isArray(custom)) return 0;
  return custom.filter(hasDocumentText).length;
}

/** Whether there is anything imported to clear right now. */
export function canClearCustomKnowledge(custom: unknown): boolean {
  return clearableCustomCount(custom) > 0;
}

/** Button label: names the count when clearing is possible, and
 *  says plainly when there is nothing imported to clear. */
export function formatKbClearLabel(custom: unknown): string {
  const count = clearableCustomCount(custom);
  if (count === 0) return '暂无导入文档可清空';
  return `清空导入文档（${count} 篇）`;
}

/** Sanitise a cleared count reported back by the store: finite
 *  non-negative numbers floor to an integer, anything else is 0. */
function sanitizeClearedCount(cleared: unknown): number {
  if (typeof cleared !== 'number' || !Number.isFinite(cleared) || cleared <= 0) {
    return 0;
  }
  return Math.floor(cleared);
}

/** One-line status summary after a clear: how many imported
 *  documents went away (built-ins are never touched), or that
 *  there was nothing to clear. */
export function formatKbClearSummary(cleared: unknown): string {
  const count = sanitizeClearedCount(cleared);
  if (count === 0) return '没有导入的自定义文档，无需清空。';
  return `已清空导入的 ${count} 篇自定义文档，内置知识库不受影响。`;
}
