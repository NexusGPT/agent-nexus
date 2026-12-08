import type { Command } from "commander";

import { createClient } from "../../../client";
import { handleError } from "../../../errors";
import { printAgentWorkspaces } from "./print-assignments";

/** `nexus agent workspace list` — returns the leaf so the registrar can bind it LAST. */
export function registerAgentWorkspaceListCommand(workspace: Command, program: Command): Command {
  return workspace
    .command("list")
    .description("List the workspaces attached to an agent, with their mode")
    .argument("<agent-id>", "Agent ID")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus agent workspace list 11111111-1111-4111-8111-111111111111
  $ nexus agent workspace list 11111111-1111-4111-8111-111111111111 --json

Notes:
  Unpaginated. --json prints {"workspaces": [...]}, the route's own document.
  A workspace your role is narrowed out of is not listed, even when it is
  attached — the list is what YOU can see the agent reach.`
    )
    .action(async (agentId: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        printAgentWorkspaces(await client.v1.agentWorkspaces.agentWorkspaceList(agentId));
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
}
