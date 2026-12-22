import type { Command } from "commander";

import { createClient } from "../client";
import { bindCommand } from "../contract-binding";
import { handleError } from "../errors";
import { printEnvelope, printTable } from "../output";
import { ISSUE_LIST_CONTRACT } from "./issue.contract.generated";

const ISSUE_LIST_HELP = `
Examples:
  $ nexus issue list
  $ nexus issue list --entity-type deployment --entity-id 44444444-4444-4444-8444-444444444444
  $ nexus issue list --json

Notes:
  THESE ARE YOUR ORGANIZATION'S OPEN OPERATIONAL ISSUES — a provider rejecting
  a deployment's credentials, a channel webhook failing — the same list the
  console's issue banner shows. "nexus known-issues" is a different thing: the
  platform's own published defects, identical for every organization.
  ONLY OPEN ISSUES ARE LISTED. An issue that cleared is gone from here, so an
  empty list means nothing is currently failing, not that nothing ever did.
  CODE IS THE KEY TO WHAT AN ISSUE MEANS. The title and the fix are resolved
  from it; no operator message or raw provider payload is returned.
  ENTITY TYPE AND ID ARE "" WHEN AN ISSUE IS ABOUT THE ORGANIZATION AS A WHOLE.
  Needs the "issues:read" scope.`;

/** `nexus issue` — the organization's open operational issues. */
export function registerIssueCommands(program: Command): void {
  const issue = program
    .command("issue")
    .description("Read the open operational issues affecting your organization");

  const list = issue
    .command("list")
    .description("List the organization's open issues")
    .option("--entity-type <type>", "Narrow to issues about one kind of entity, e.g. deployment")
    .option("--entity-id <id>", "Narrow to issues about one entity")
    .addHelpText("after", ISSUE_LIST_HELP)
    .action(async (opts: { entityType?: string; entityId?: string }) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result = await client.issues.list({
          entityType: opts.entityType,
          entityId: opts.entityId
        });

        printEnvelope(result, () =>
          printTable(result.issues, [
            { key: "code", label: "CODE", width: 36 },
            { key: "category", label: "CATEGORY", width: 12 },
            { key: "entityType", label: "ENTITY", width: 14 },
            { key: "entityId", label: "ENTITY ID", width: 38 },
            { key: "count", label: "COUNT", width: 6 },
            { key: "lastSeenAt", label: "LAST SEEN", width: 26 }
          ])
        );
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
  bindCommand(list, ISSUE_LIST_CONTRACT);
}
