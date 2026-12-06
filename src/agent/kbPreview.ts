// Day 36 · Knowledge-base fragment preview: a kb_search hit is first
// shown as a short preview in the trace, and the reader can expand
// it to see the full fragment text. These pure helpers own the
// preview math — how much is shown, whether anything was clipped,
// and the expand / collapse state — so the console only renders.
//
// The full text is never rewritten: expanding returns the original
// fragment untouched, exactly as kb_search fed it to the model.

import type { RagHit } from './rag';

/** Maximum characters of a hit shown before it is clipped. */
export const MAX_KB_PREVIEW_CHARS = 60;

/** Sanitize a preview limit: only a positive finite number counts
 *  (floored); anything else falls back to the default, so a bad
 *  limit can never hide a whole fragment or disable clipping. */
export function sanitizeKbPreviewChars(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? Math.floor(value)
    : MAX_KB_PREVIEW_CHARS;
}

export interface KbPreview {
  preview: string;
  fullText: string;
  truncated: boolean;
  totalChars: number;
}

/** Build the preview for one fragment text: short texts pass
 *  through untouched; long texts are clipped to the limit with an
 *  ellipsis. Non-string input counts as an empty fragment. */
export function makeKbPreview(text: unknown, maxChars: unknown = MAX_KB_PREVIEW_CHARS): KbPreview {
  const fullText = typeof text === 'string' ? text : '';
  const limit = sanitizeKbPreviewChars(maxChars);
  const truncated = fullText.length > limit;
  return {
    preview: truncated ? `${fullText.slice(0, limit)}…` : fullText,
    fullText,
    truncated,
    totalChars: fullText.length,
  };
}

/** The stable key identifying one hit for expand state:
 *  title + 1-based chunk number. A blank title falls back to a
 *  placeholder instead of producing an empty key. */
export function kbHitPreviewKey(hit: RagHit): string {
  const title = typeof hit?.title === 'string' && hit.title.trim() !== '' ? hit.title.trim() : '未知文档';
  const chunkNo = Number.isFinite(hit?.chunkIndex) && hit.chunkIndex >= 0 ? Math.floor(hit.chunkIndex) + 1 : 1;
  return `${title}#${chunkNo}`;
}

/** Whether a hit key is in the expanded set. Blank / non-string
 *  keys are never expanded. */
export function isKbHitExpanded(expanded: readonly string[], key: unknown): boolean {
  return typeof key === 'string' && key !== '' && expanded.includes(key);
}

/** Toggle one hit key in the expanded set, immutably: expanding
 *  appends the key, collapsing removes it. Blank / non-string
 *  keys leave the set unchanged (the same array is returned). */
export function toggleKbHitExpanded(expanded: readonly string[], key: unknown): string[] {
  if (typeof key !== 'string' || key === '') return expanded as string[];
  return expanded.includes(key) ? expanded.filter((k) => k !== key) : [...expanded, key];
}

/** One-line summary for a preview: a clipped fragment says how
 *  many characters the full text has and that it can be expanded;
 *  a short fragment says it is already shown in full. */
export function formatKbPreviewSummary(preview: KbPreview): string {
  if (!preview.truncated) return `片段预览：全文 ${preview.totalChars} 字（已完整显示）`;
  return `片段预览：已显示前 ${sanitizeKbPreviewChars(preview.preview.length - 1)} 字，共 ${preview.totalChars} 字，可展开看全文`;
}
