import { describe, expect, it } from 'vitest';
import {
  BASE_REPLAY_INTERVAL_MS,
  REPLAY_SPEEDS,
  createReplayState,
  formatReplayProgress,
  formatReplaySpeed,
  formatReplayStatus,
  normalizeReplaySpeed,
  pauseReplay,
  playReplay,
  replayIntervalMs,
  replayProgress,
  resetReplay,
  stepReplay,
  tickReplay,
} from '../src/agent/replayControl';

describe('replay control (Day 24)', () => {
  it('creates a paused replay at the start and sanitizes a bad total', () => {
    expect(createReplayState(3)).toEqual({ total: 3, position: 0, playing: false, done: false });
    expect(createReplayState(-2)).toEqual({ total: 0, position: 0, playing: false, done: true });
    expect(createReplayState('x')).toEqual({ total: 0, position: 0, playing: false, done: true });
    expect(createReplayState(2.9).total).toBe(2);
  });

  it('steps one event at a time, pauses while stepping, and stops at the end', () => {
    let s = stepReplay(createReplayState(2));
    expect(s).toEqual({ total: 2, position: 1, playing: false, done: false });
    s = stepReplay(playReplay(s));
    expect(s).toEqual({ total: 2, position: 2, playing: false, done: true });
    expect(stepReplay(s)).toEqual(s);
  });

  it('pauses and resumes without moving the position', () => {
    const playing = playReplay(stepReplay(createReplayState(3)));
    expect(playing.playing).toBe(true);
    const paused = pauseReplay(playing);
    expect(paused).toEqual({ total: 3, position: 1, playing: false, done: false });
    expect(playReplay(paused).position).toBe(1);
  });

  it('ticks only while playing and finishes on the last event', () => {
    const paused = createReplayState(2);
    expect(tickReplay(paused)).toEqual(paused);
    let s = tickReplay(playReplay(paused));
    expect(s).toEqual({ total: 2, position: 1, playing: true, done: false });
    s = tickReplay(s);
    expect(s).toEqual({ total: 2, position: 2, playing: false, done: true });
    expect(playReplay(s).playing).toBe(false);
  });

  it('resets to the beginning, paused, without mutating the old state', () => {
    const s = stepReplay(createReplayState(3));
    const reset = resetReplay(s);
    expect(reset).toEqual({ total: 3, position: 0, playing: false, done: false });
    expect(s.position).toBe(1);
  });

  it('offers exactly 0.5×, 1× and 2× speeds and normalizes bad values to 1×', () => {
    expect(REPLAY_SPEEDS).toEqual([0.5, 1, 2]);
    expect(normalizeReplaySpeed(0.5)).toBe(0.5);
    expect(normalizeReplaySpeed(2)).toBe(2);
    expect(normalizeReplaySpeed(3)).toBe(1);
    expect(normalizeReplaySpeed('2')).toBe(1);
    expect(normalizeReplaySpeed(undefined)).toBe(1);
  });

  it('derives the timer interval from the speed', () => {
    expect(replayIntervalMs(1)).toBe(BASE_REPLAY_INTERVAL_MS);
    expect(replayIntervalMs(0.5)).toBe(BASE_REPLAY_INTERVAL_MS * 2);
    expect(replayIntervalMs(2)).toBe(BASE_REPLAY_INTERVAL_MS / 2);
    expect(replayIntervalMs(99)).toBe(BASE_REPLAY_INTERVAL_MS);
  });

  it('formats a one-line speed label', () => {
    expect(formatReplaySpeed(0.5)).toBe('0.5×');
    expect(formatReplaySpeed(1)).toBe('1×');
    expect(formatReplaySpeed(2)).toBe('2×');
    expect(formatReplaySpeed('fast')).toBe('1×');
  });

  it('reports progress as shown / total with remaining and rounded percent', () => {
    expect(replayProgress(createReplayState(5))).toEqual({ shown: 0, total: 5, remaining: 5, percent: 0 });
    const mid = stepReplay(stepReplay(createReplayState(5)));
    expect(replayProgress(mid)).toEqual({ shown: 2, total: 5, remaining: 3, percent: 40 });
    const third = stepReplay(createReplayState(3));
    expect(replayProgress(third).percent).toBe(33);
    const done = stepReplay(stepReplay(createReplayState(2)));
    expect(replayProgress(done)).toEqual({ shown: 2, total: 2, remaining: 0, percent: 100 });
  });

  it('sanitizes a bad progress state instead of reporting impossible numbers', () => {
    expect(replayProgress(createReplayState(0))).toEqual({ shown: 0, total: 0, remaining: 0, percent: 0 });
    expect(replayProgress({ total: 4, position: 99, playing: false, done: false })).toEqual({
      shown: 4,
      total: 4,
      remaining: 0,
      percent: 100,
    });
    expect(replayProgress({ total: -3, position: -1, playing: false, done: false }).percent).toBe(0);
  });

  it('formats a one-line progress summary and an empty-replay line', () => {
    expect(formatReplayProgress(createReplayState(0))).toBe('回放进度：暂无事件');
    expect(formatReplayProgress(stepReplay(stepReplay(createReplayState(5))))).toBe(
      '回放进度：已播 2/5（40%）· 还剩 3 个',
    );
    expect(formatReplayProgress(stepReplay(createReplayState(1)))).toBe('回放进度：已播 1/1（100%）· 还剩 0 个');
  });

  it('formats a one-line status for empty, paused, playing and done', () => {
    expect(formatReplayStatus(createReplayState(0))).toBe('回放：暂无事件');
    expect(formatReplayStatus(createReplayState(3))).toBe('回放：已暂停 0/3');
    expect(formatReplayStatus(playReplay(createReplayState(3)))).toBe('回放：播放中 0/3');
    expect(formatReplayStatus(stepReplay(stepReplay(createReplayState(2))))).toBe('回放：已完成 2/2');
  });
});
