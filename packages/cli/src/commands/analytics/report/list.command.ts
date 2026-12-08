import type { Command } from "commander";

import { createClient } from "../../../client";
import { handleError } from "../../../errors";
import { printEnvelope, printTable } from "../../../output";
import { reportColumns } from "./_shared/report-fields";

/** `nexus analytics report list` — returns the leaf so the registrar can bind it LAST. */
export function registerAnalyticsReportListCommand(report: Command, program: Command): Command {
  return report
    .command("list")
    .description("List the organization's scheduled analytics reports")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus analytics report list
  $ nexus analytics report list --json

Notes:
  Unpaginated: an organization's schedules are a short list somebody keeps by
  hand. --json prints {"reports": [...]}, the route's own document, with every
  field — delivery targets, the query and the last run's error included.
  "nexus analytics report get <id>" shows one report's delivery and last run.`
    )
    .action(async () => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result = await client.v1.analyticsReports.analyticsReportList();
        printEnvelope(result, () => printTable(result.reports, reportColumns()));
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
}
