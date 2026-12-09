import { describe, expect, it } from 'vitest';
import {
  formatTraceExportSummary,
  traceExportDateStamp,
  traceExportFileName,
} from '../src/agent/traceExportName';

describe('trace export file name (Day 39)', () => {
  it('stamps a Date as its UTC calendar day, zero-padded', () => {
    expect(traceExportDateStamp(new Date('2026-12-08T20:39:00.000Z'))).toBe('2026-12-08');
    expect(traceExportDateStamp(new Date('2026-01-05T00:00:00.000Z'))).toBe('2026-01-05');
  });

  it('accepts ISO strings and timestamps', () => {
    expect(traceExportDateStamp('2026-12-08T02:06:44Z')).toBe('2026-12-08');
    expect(traceExportDateStamp(Date.UTC(2026, 11, 8))).toBe('2026-12-08');
  });

  it('builds the dated file name', () => {
    expect(traceExportFileName(new Date('2026-12-08T12:00:00.000Z'))).toBe(
      'agentlab-trace-2026-12-08.json',
    );
  });

  it('falls back to the epoch day for broken date values', () => {
    expect(traceExportDateStamp('not-a-date')).toBe('1970-01-01');
    expect(traceExportDateStamp(new Date('junk'))).toBe('1970-01-01');
    expect(traceExportDateStamp(null)).toBe('1970-01-01');
    expect(traceExportFileName('junk')).toBe('agentlab-trace-1970-01-01.json');
  });

  it('defaults to today and formats a one-line summary', () => {
    expect(traceExportFileName()).toMatch(/^agentlab-trace-\d{4}-\d{2}-\d{2}\.json$/);
    expect(formatTraceExportSummary('2026-12-08T00:00:00.000Z')).toBe(
      '导出文件名：agentlab-trace-2026-12-08.json',
    );
  });
});
