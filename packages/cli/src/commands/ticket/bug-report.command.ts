import path from "node:path";

import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand, enumOption } from "../../contract-binding";
import { handleError } from "../../errors";
import { printSuccess } from "../../output";
import { readUploadBuffer } from "../../util/upload-file";
import { collect } from "../api/_shared/query-pairs";
import {
  TICKET_SUBMIT_BUG_REPORT__BODY_SEVERITY,
  TICKET_SUBMIT_BUG_REPORT_CONTRACT
} from "../ticket.contract.generated";

type Severity = (typeof TICKET_SUBMIT_BUG_REPORT__BODY_SEVERITY.contractValues)[number];

const BUG_REPORT_HELP = `
Examples:
  $ nexus ticket bug-report --description "Save does nothing" --steps "Open an agent, click Save" --severity high
  $ nexus ticket bug-report --description "Chart is blank" --steps "Open analytics" --severity low --screenshot ./a.png --screenshot ./b.png

Notes:
  THIS FILES A BUG WITH THE NEXUS TEAM, the same report the dashboard's "Report a
  bug" form files: a Linear issue carrying you, your organization and the
  screenshots. "ticket create" is the other door, a support ticket you track here.
  --description is at most 200 characters; --steps is free text.
  UP TO 10 --screenshot IMAGES, each at most 10 MB (jpeg, png, gif or webp). A
  missing path exits non-zero BEFORE any request; a non-image is refused by the
  server and nothing is filed.
  The answer is the Linear issue id and URL. Needs the "tickets:write" scope.`;

/** `nexus ticket bug-report` — file a bug with the Nexus team. */
export function registerTicketBugReportCommand(ticket: Command, program: Command): Command {
  const leaf = ticket
    .command("bug-report")
    .description("File a bug report with the Nexus team")
    .requiredOption("--description <text>", "What is broken (at most 200 characters)")
    .requiredOption("--steps <text>", "Steps to reproduce")
    .addOption(
      enumOption(
        "--severity <level>",
        "How badly it breaks the work",
        TICKET_SUBMIT_BUG_REPORT__BODY_SEVERITY
      ).makeOptionMandatory()
    )
    .option("--screenshot <path>", "An image to attach (repeatable, up to 10)", collect, [])
    .addHelpText("after", BUG_REPORT_HELP)
    .action(
      async (opts: {
        description: string;
        steps: string;
        severity: Severity;
        screenshot: string[];
      }) => {
        try {
          const client = createClient(program.optsWithGlobals());
          const screenshots = opts.screenshot.map((p) => ({
            file: new Blob([readUploadBuffer(p)]),
            fileName: path.basename(path.resolve(p))
          }));
          const result = await client.v1.tickets.ticketSubmitBugReport(screenshots, {
            description: opts.description,
            stepsToReproduce: opts.steps,
            severity: opts.severity
          });
          printSuccess(`Bug report filed: ${result.linearIssueUrl}`, result);
        } catch (err) {
          process.exitCode = handleError(err);
        }
      }
    );
  bindCommand(leaf, TICKET_SUBMIT_BUG_REPORT_CONTRACT);
  return leaf;
}
