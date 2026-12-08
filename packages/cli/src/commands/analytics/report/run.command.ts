import type { Command } from "commander";

import { createClient } from "../../../client";
import { handleError } from "../../../errors";
import { printEnvelope, printSuccess } from "../../../output";

/** `nexus analytics report run` */
export function registerAnalyticsReportRunCommand(report: Command, program: Command): void {
  report
    .command("run")
    .description("Run a scheduled report now and deliver it, outside its schedule")
    .argument("<id>", "Report ID")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus analytics report run 11111111-1111-4111-8111-111111111111

Notes:
  IT DELIVERS. Every recipient, Slack channel and webhook on the report gets
  this run, exactly as a scheduled one would.
  QUEUED, NOT FINISHED. Success means the run was enqueued; the run itself —
  its row count or its error — lands in "nexus analytics report runs <id>"
  once it completes. The schedule is unchanged.
  A PAUSED report is refused with a 409: resume it with "analytics report
  update <id> --status ACTIVE" first.`
    )
    .action(async (id: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result = await client.v1.analyticsReports.analyticsReportRunNow(id);
        printEnvelope(result, () =>
          printSuccess("Report run queued.", { scheduleId: result.scheduleId })
        );
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
}
