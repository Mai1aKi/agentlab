// Stream character count (Day 42): streamed fragments showed up in
// the trace one by one, but nothing said how much text had been
// generated so far — a long stream was just a pile of fragments.
// These pure helpers count each fragment and keep a running total,
// so every trace card can annotate "this fragment / generated so
// far" as the answer grows.

/** Count the characters in one streamed fragment. Only real
 *  strings count (anything else is 0), and counting is by Unicode
 *  code point, so an emoji or a rare CJK character is one 字,
 *  not two UTF-16 code units. Whitespace counts: it is content
 *  in a stream. */
export function countStreamChars(text: unknown): number {
  if (typeof text !== 'string') return 0;
  return Array.from(text).length;
}

/** Sanitize a running total carried between fragments: only a
 *  finite, non-negative number survives (floored); anything else
 *  restarts from 0 rather than poisoning the count. */
export function normalizeStreamCharTotal(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return 0;
  }
  return Math.floor(value);
}

export interface StreamCharCount {
  /** Characters carried by the fragment just arrived. */
  chunkChars: number;
  /** Characters generated in total, including that fragment. */
  totalChars: number;
}

/** Advance the running total by one fragment, returning both the
 *  fragment's own size and the new cumulative total. */
export function advanceStreamCharCount(
  previousTotal: unknown,
  delta: unknown,
): StreamCharCount {
  const chunkChars = countStreamChars(delta);
  return {
    chunkChars,
    totalChars: normalizeStreamCharTotal(previousTotal) + chunkChars,
  };
}

/** One-line annotation for a streamed fragment's trace card:
 *  how big this fragment is and how much has been generated. */
export function formatStreamCharCount(count: StreamCharCount): string {
  const chunkChars = normalizeStreamCharTotal(count?.chunkChars);
  const totalChars = normalizeStreamCharTotal(count?.totalChars);
  return `本片 ${chunkChars} 字 · 已生成 ${totalChars} 字`;
}
