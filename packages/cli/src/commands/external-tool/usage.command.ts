import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printEnvelope, printTable } from "../../output";
import { SKILLS_EXTERNAL_TOOL_USAGE_CONTRACT } from "../external-tool.contract.generated";

const USAGE_HELP = `
Examples:
  $ nexus external-tool usage 11111111-1111-4111-8111-111111111111
  $ nexus external-tool usage 11111111-1111-4111-8111-111111111111 --json

Notes:
  THESE ARE THE AGENTS THAT HOLD THE EXTERNAL TOOL, through any of its actions.
  Read it before "external-tool delete" or "update-spec": every agent listed
  calls it. usageCount is how many agents hold it.
  A TOOL YOU CANNOT SEE IS A 404, never an empty answer, so isUsed false always
  means nothing uses a tool that exists.
  Needs the "skills:read" scope.`;

/** `nexus external-tool usage` — the agents that hold an external tool. */
export function registerExternalToolUsageCommand(externalTool: Command, program: Command): Command {
  const leaf = externalTool
    .command("usage")
    .description("List the agents that use an external tool")
    .argument("<id>", "External tool ID")
    .addHelpText("after", USAGE_HELP)
    .action(async (id: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const usage = await client.v1.externalTools.skillsExternalToolUsage(id);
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
  bindCommand(leaf, SKILLS_EXTERNAL_TOOL_USAGE_CONTRACT);
  return leaf;
}
