import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printEnvelope, printTable } from "../../output";
import { SKILLS_TASK_USAGE_CONTRACT } from "../task.contract.generated";

const USAGE_HELP = `
Examples:
  $ nexus task usage 11111111-1111-4111-8111-111111111111
  $ nexus task usage 11111111-1111-4111-8111-111111111111 --json
  $ nexus task usage 11111111-1111-4111-8111-111111111111 --json | jq '.workflows[].name'

Notes:
  THE AGENTS THAT HOLD THE AI TASK AS A TOOL, AND THE WORKFLOWS WHOSE NODES CALL
  IT. Read it before "task delete" or a prompt change: everything listed runs it.
  The table shows the agents; --json carries the workflows too, each with its
  status and icon.
  A TASK OF ANOTHER ORGANIZATION IS A 404, never an empty answer, so isUsed
  false always means nothing uses a task that exists.
  Needs the "skills:read" scope.`;

/** `nexus task usage` — what uses an AI task. */
export function registerTaskUsageCommand(task: Command, program: Command): Command {
  const leaf = task
    .command("usage")
    .description("List the agents and workflows that use an AI task")
    .argument("<id>", "Task ID")
    .addHelpText("after", USAGE_HELP)
    .action(async (id: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const usage = await client.v1.skills.skillsTaskUsage(id);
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
  bindCommand(leaf, SKILLS_TASK_USAGE_CONTRACT);
  return leaf;
}
