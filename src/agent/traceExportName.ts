// Trace export file name (Day 39): exported traces are archived
// by day, so the download name carries the export date —
// `agentlab-trace-YYYY-MM-DD.json` — instead of every export
// overwriting the same `agentlab-trace.json`. The date is the
// UTC calendar day of the export moment (matching the ISO
// `exportedAt` stamp inside the file); a broken date value falls
// back to the epoch day rather than printing "Invalid Date"
// into a file name.

/** Resolve an unknown value to a valid Date, or null when broken. */
function toValidDate(value: unknown): Date | null {
  const date =
    value instanceof Date
      ? value
      : typeof value === 'string' || typeof value === 'number'
        ? new Date(value)
        : null;
  return date !== null && Number.isFinite(date.getTime()) ? date : null;
}

/** The `YYYY-MM-DD` stamp for a trace export; broken values fall
 *  back to the epoch day, and no argument means right now. */
export function traceExportDateStamp(value?: unknown): string {
  const date = value === undefined ? new Date() : toValidDate(value) ?? new Date(0);
  return date.toISOString().slice(0, 10);
}

/** The dated download file name for a trace export. */
export function traceExportFileName(value?: unknown): string {
  return `agentlab-trace-${traceExportDateStamp(value)}.json`;
}

/** One-line summary naming the file an export will download as. */
export function formatTraceExportSummary(value?: unknown): string {
  return `导出文件名：${traceExportFileName(value)}`;
}
