// Replay control (Day 24): an imported trace no longer has to
// play back all at once. Playback is a small explicit state —
// how many events there are, how many have been shown, and
// whether it is currently playing — so it can be paused, resumed
// and stepped one event at a time. Pure functions over that
// state; the console owns the timer, these own the rules.

export interface ReplayState {
  total: number;
  position: number;
  playing: boolean;
  done: boolean;
}

function sanitizeTotal(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? Math.floor(value)
    : 0;
}

function makeState(total: number, position: number, playing: boolean): ReplayState {
  const safeTotal = sanitizeTotal(total);
  const safePosition = Math.min(
    safeTotal,
    typeof position === 'number' && Number.isFinite(position) && position > 0
      ? Math.floor(position)
      : 0,
  );
  const done = safePosition >= safeTotal;
  return { total: safeTotal, position: safePosition, playing: playing && !done, done };
}

/** Start a replay paused at the first event, ready to play or step. */
export function createReplayState(total: unknown): ReplayState {
  return makeState(sanitizeTotal(total), 0, false);
}

/** Start (or resume) automatic playback; a finished replay stays finished. */
export function playReplay(state: ReplayState): ReplayState {
  return makeState(state.total, state.position, true);
}

/** Pause automatic playback, keeping the current position. */
export function pauseReplay(state: ReplayState): ReplayState {
  return makeState(state.total, state.position, false);
}

/** Advance exactly one event (single-step). Stepping always pauses
 *  automatic playback, and stepping past the end is a no-op that
 *  leaves the replay marked done. */
export function stepReplay(state: ReplayState): ReplayState {
  return makeState(state.total, state.position + 1, false);
}

/** Advance one event as part of automatic playback (playing is kept
 *  until the last event lands, which flips the state to done). */
export function tickReplay(state: ReplayState): ReplayState {
  if (!state.playing) return makeState(state.total, state.position, false);
  return makeState(state.total, state.position + 1, true);
}

/** Restart from the beginning, paused. */
export function resetReplay(state: ReplayState): ReplayState {
  return makeState(state.total, 0, false);
}

/** Playback speeds the console offers (Day 33). */
export const REPLAY_SPEEDS = [0.5, 1, 2] as const;
export type ReplaySpeed = (typeof REPLAY_SPEEDS)[number];

/** Base interval between replayed events at 1× speed, in ms. */
export const BASE_REPLAY_INTERVAL_MS = 350;

/** Normalize an unknown speed to one of REPLAY_SPEEDS; anything
 *  else (including non-numbers and unsupported numbers) falls
 *  back to 1×, so a bad value never stalls or floods playback. */
export function normalizeReplaySpeed(value: unknown): ReplaySpeed {
  return REPLAY_SPEEDS.includes(value as ReplaySpeed) ? (value as ReplaySpeed) : 1;
}

/** Timer interval for a speed: 0.5× doubles the base interval,
 *  2× halves it. Unknown speeds are normalized first. */
export function replayIntervalMs(speed: unknown): number {
  return Math.round(BASE_REPLAY_INTERVAL_MS / normalizeReplaySpeed(speed));
}

/** One-line speed label, e.g. `0.5×` / `1×` / `2×`. */
export function formatReplaySpeed(speed: unknown): string {
  return `${normalizeReplaySpeed(speed)}×`;
}

export interface ReplayProgress {
  shown: number;
  total: number;
  remaining: number;
  percent: number;
}

/** Playback progress (Day 48): how many events have been shown out
 *  of the total, how many remain, and the rounded percentage. The
 *  state is re-sanitized through the same rules as the state
 *  machine, so a bad or stale state can never report a position
 *  past the total, a negative remainder, or a percent over 100;
 *  an empty replay reports all zeros rather than dividing by 0. */
export function replayProgress(state: ReplayState): ReplayProgress {
  const safe = makeState(state?.total, state?.position, false);
  const shown = safe.position;
  const total = safe.total;
  return {
    shown,
    total,
    remaining: total - shown,
    percent: total > 0 ? Math.round((shown / total) * 100) : 0,
  };
}

/** One-line progress summary, e.g. `回放进度：已播 2/5（40%）· 还剩 3 个`. */
export function formatReplayProgress(state: ReplayState): string {
  const progress = replayProgress(state);
  if (progress.total <= 0) return '回放进度：暂无事件';
  return `回放进度：已播 ${progress.shown}/${progress.total}（${progress.percent}%）· 还剩 ${progress.remaining} 个`;
}

/** One-line playback status for the console. */
export function formatReplayStatus(state: ReplayState): string {
  if (state.total <= 0) return '回放：暂无事件';
  if (state.done) return `回放：已完成 ${state.position}/${state.total}`;
  return `回放：${state.playing ? '播放中' : '已暂停'} ${state.position}/${state.total}`;
}
