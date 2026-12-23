import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printEnvelope, printTable } from "../../output";
import { WORKFLOW_USAGE_CONTRACT } from "../workflow.contract.generated";

const USAGE_HELP = `
Examples:
  $ nexus workflow usage 11111111-1111-4111-8111-111111111111
  $ nexus workflow usage 11111111-1111-4111-8111-111111111111 --json
  $ nexus workflow usage 11111111-1111-4111-8111-111111111111 --json | jq '.isUsed'

Notes:
  THESE ARE THE AGENTS THAT HOLD THE WORKFLOW AS A TOOL. Read it before
  "workflow delete" or "workflow unpublish": every agent listed calls it.
  usageCount is how many agents hold it; --json carries isUsed, usageCount and
  the agents with their names, role and picture.
  A WORKFLOW YOU CANNOT SEE IS A 404, never an empty answer, so isUsed false
  always means nothing uses a workflow that exists.
  Needs the "workflows:read" scope.`;

/** `nexus workflow usage` — the agents that hold a workflow as a tool. */
export function registerWorkflowUsageCommand(workflow: Command, program: Command): Command {
  const leaf = workflow
    .command("usage")
    .description("List the agents that use a workflow")
    .argument("<id>", "Workflow ID")
    .addHelpText("after", USAGE_HELP)
    .action(async (id: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const usage = await client.v1.workflows.workflowUsage(id);
        printEnvelope(usage, () =>
          printTable(usage.agents, [
            { key: "id", label: "AGENT ID", width: 36 },
            { key: "firstName", label: "NAME", width: 25 },
            { key: "role", label: "ROLE", width: 30 }
          ])
        );
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
  bindCommand(leaf, WORKFLOW_USAGE_CONTRACT);
  return leaf;
}
