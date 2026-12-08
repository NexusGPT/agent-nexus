import type { Command } from "commander";

import { createClient } from "../../../client";
import { handleError } from "../../../errors";
import { printRecord } from "../../../output";
import { reportFields } from "./_shared/report-fields";

/** `nexus analytics report get` — returns the leaf so the registrar can bind it LAST. */
export function registerAnalyticsReportGetCommand(report: Command, program: Command): Command {
  return report
    .command("get")
    .description("Show one scheduled report: schedule, delivery, query and last run")
    .argument("<id>", "Report ID")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus analytics report get 11111111-1111-4111-8111-111111111111
  $ nexus analytics report get 11111111-1111-4111-8111-111111111111 --json

Notes:
  THE WEBHOOK SECRET IS NEVER RETURNED. "webhook (signed)" means one is set;
  to change it, send it again with "analytics report update --webhook-url
  ... --webhook-secret ...".
  "Last run" carries the failing run's error. Every past run, with its row
  count, is "nexus analytics report runs <id>".`
    )
    .action(async (id: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result = await client.v1.analyticsReports.analyticsReportGet(id);
        printRecord(result, reportFields(result));
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
}
