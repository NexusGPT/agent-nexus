import type { Command } from "commander";

import { createClient } from "../../../client";
import { handleError } from "../../../errors";
import { printEnvelope, printTable } from "../../../output";

/** `nexus analytics report runs` — returns the leaf so the registrar can bind it LAST. */
export function registerAnalyticsReportRunsCommand(report: Command, program: Command): Command {
  return report
    .command("runs")
    .description("List a scheduled report's past runs, with row counts and errors")
    .argument("<id>", "Report ID")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus analytics report runs 11111111-1111-4111-8111-111111111111
  $ nexus analytics report runs 11111111-1111-4111-8111-111111111111 --json

Notes:
  A run triggered by "analytics report run" appears here once it has finished,
  not when it is queued.
  --json prints {"runs": [...]}, the route's own document.`
    )
    .action(async (id: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result = await client.v1.analyticsReports.analyticsReportListRuns(id);
        printEnvelope(result, () =>
          printTable(result.runs, [
            { key: "runAt", label: "RUN AT", width: 24 },
            { key: "status", label: "STATUS", width: 7 },
            { key: "rowCount", label: "ROWS", width: 6 },
            { key: "format", label: "FORMAT", width: 6 },
            { key: "error", label: "ERROR", width: 40 }
          ])
        );
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
}
