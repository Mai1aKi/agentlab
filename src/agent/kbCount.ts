// Knowledge-base document count (Day 40): the console shows how
// many documents the knowledge base holds — built-in notes plus
// documents imported at runtime — and how many chunks they split
// into, so the size kb_search actually searches is visible at a
// glance instead of being a hidden implementation detail.

import { chunkText } from './rag';

/** A document-like value: knowledge entries carry `content`,
 *  RAG documents carry `text`; either one is countable. */
export interface KbDocumentLike {
  content?: unknown;
  text?: unknown;
}

export interface KbCount {
  builtinDocs: number;
  customDocs: number;
  totalDocs: number;
  builtinChunks: number;
  customChunks: number;
  totalChunks: number;
}

/** The countable text of one entry, or null when it has none. */
function documentText(entry: unknown): string | null {
  if (typeof entry !== 'object' || entry === null) return null;
  const doc = entry as KbDocumentLike;
  if (typeof doc.content === 'string') return doc.content;
  if (typeof doc.text === 'string') return doc.text;
  return null;
}

/** Count one side of the knowledge base: entries without usable
 *  text are skipped entirely, and chunks come from the same
 *  `chunkText` the retrieval index is built with. */
function countSide(entries: unknown): { docs: number; chunks: number } {
  if (!Array.isArray(entries)) return { docs: 0, chunks: 0 };
  let docs = 0;
  let chunks = 0;
  for (const entry of entries) {
    const text = documentText(entry);
    if (text === null) continue;
    docs++;
    chunks += chunkText(text).length;
  }
  return { docs, chunks };
}

/** Count built-in and imported documents and their chunk totals. */
export function countKbDocuments(builtin: unknown, custom: unknown): KbCount {
  const b = countSide(builtin);
  const c = countSide(custom);
  return {
    builtinDocs: b.docs,
    customDocs: c.docs,
    totalDocs: b.docs + c.docs,
    builtinChunks: b.chunks,
    customChunks: c.chunks,
    totalChunks: b.chunks + c.chunks,
  };
}

/** One-line summary of the knowledge-base size for the console. */
export function formatKbCountSummary(count: KbCount): string {
  return (
    `知识库：内置 ${count.builtinDocs} 篇（${count.builtinChunks} 个片段）` +
    ` · 导入 ${count.customDocs} 篇（${count.customChunks} 个片段）` +
    ` · 共 ${count.totalDocs} 篇 / ${count.totalChunks} 个片段`
  );
}
