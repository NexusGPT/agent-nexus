import type { Command } from "commander";

import { createClient } from "../../../client";
import { handleError } from "../../../errors";
import { printDryRun, printEnvelope, printSuccess } from "../../../output";
import { confirmable, confirmDestructive } from "../../../util/confirm";

/** `nexus analytics report delete` */
export function registerAnalyticsReportDeleteCommand(report: Command, program: Command): void {
  confirmable(report.command("delete"))
    .description("Delete a scheduled report")
    .argument("<id>", "Report ID")
    .option("--dry-run", "Preview without deleting")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus analytics report delete 11111111-1111-4111-8111-111111111111
  $ nexus analytics report delete 11111111-1111-4111-8111-111111111111 --yes
  $ nexus analytics report delete 11111111-1111-4111-8111-111111111111 --dry-run

Notes:
  --yes IS REQUIRED IN A SCRIPT. With no terminal to answer on, this REFUSES
  and exits non-zero rather than acting.
  To stop it sending without losing it, "analytics report update <id>
  --status PAUSED" instead.
  Answers {id, deleted: true}. A second delete of the same id is a 404.`
    )
    .action(async (id: string, opts: { yes?: boolean; dryRun?: boolean }) => {
      try {
        const client = createClient(program.optsWithGlobals());

        if (opts.dryRun) {
          const existing = await client.v1.analyticsReports.analyticsReportGet(id);
          printDryRun(`Would delete report "${existing.name}" (${id})`, { id });
          return;
        }

        if (!(await confirmDestructive(`Delete report ${id}? It stops sending.`, opts))) return;

        const result = await client.v1.analyticsReports.analyticsReportDelete(id);
        printEnvelope(result, () => printSuccess("Report deleted.", { id: result.id }));
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
}
