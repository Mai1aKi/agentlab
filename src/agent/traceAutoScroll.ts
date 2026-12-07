// Trace auto-scroll (Day 37): during replay (and live runs) each
// new trace item used to scroll the panel to the bottom, which
// makes reading an earlier step while playback continues
// impossible. The toggle is a small pure state: auto-scroll is
// on by default, only an explicit `false` turns it off, and any
// bad value falls back to on — a broken setting must never freeze
// the panel in a surprising state.

/** Normalize an unknown auto-scroll setting: only `false` is off. */
export function normalizeAutoScroll(value: unknown): boolean {
  return value !== false;
}

/** Whether a newly added trace item should scroll into view. */
export function shouldAutoScroll(enabled: unknown): boolean {
  return normalizeAutoScroll(enabled);
}

/** Flip the setting, returning the new value (input normalized first). */
export function toggleAutoScroll(enabled: unknown): boolean {
  return !normalizeAutoScroll(enabled);
}

/** One-line label for the console toggle. */
export function formatAutoScrollSummary(enabled: unknown): string {
  return normalizeAutoScroll(enabled)
    ? '自动滚动：开 · 新轨迹会自动滚到底部'
    : '自动滚动：关 · 面板停在当前位置';
}
