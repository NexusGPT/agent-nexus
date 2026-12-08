import type { V1 } from "@agent-nexus/sdk";

import type { Column, RecordField } from "../../../../output";

type Report = V1.AnalyticsReportGetResponse;

/** Where a report goes, in one cell: `2 email · slack · webhook`. */
export function describeDelivery(report: Report): string {
  const parts: string[] = [];
  if (report.recipients.length > 0) parts.push(`${report.recipients.length} email`);
  if (report.slack !== null) parts.push(`slack ${report.slack.channelId}`);
  if (report.webhook !== null) {
    parts.push(report.webhook.hasSecret ? "webhook (signed)" : "webhook (unsigned)");
  }
  return parts.length > 0 ? parts.join(" · ") : "—";
}

/** The last run, in one cell: `SUCCESS 2026-12-01T09:00:00Z`, or the error. */
export function describeLastRun(report: Report): string {
  if (report.lastRunAt === null) return "never";
  const status = report.lastRunStatus ?? "?";
  return report.lastError === null
    ? `${status} ${report.lastRunAt}`
    : `${status} ${report.lastRunAt} — ${report.lastError}`;
}

/** The table `analytics report list` prints. */
export function reportColumns(): readonly Column<Report>[] {
  return [
    { key: "id", label: "ID", width: 36 },
    { key: "name", label: "NAME", width: 24 },
    { key: "status", label: "STATUS", width: 7 },
    { key: "cronExpression", label: "CRON", width: 14 },
    { key: "nextRunAt", label: "NEXT RUN", width: 20 }
  ];
}

/** The record `get`, `create` and `update` print for one report. */
export function reportFields(report: Report): readonly RecordField<Report>[] {
  return [
    { key: "id", label: "ID" },
    { key: "name", label: "Name" },
    { key: "status", label: "Status" },
    {
      key: "cronExpression",
      label: "Cron",
      format: () => `${report.cronExpression} (${report.timezone})`
    },
    { key: "format", label: "Format" },
    { key: "recipients", label: "Delivery", format: () => describeDelivery(report) },
    { key: "nextRunAt", label: "Next run", format: () => report.nextRunAt ?? "—" },
    { key: "lastRunAt", label: "Last run", format: () => describeLastRun(report) },
    { key: "query", label: "Query", format: () => JSON.stringify(report.query) }
  ];
}
