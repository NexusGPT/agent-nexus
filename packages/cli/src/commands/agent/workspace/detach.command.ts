import type { Command } from "commander";

import { createClient } from "../../../client";
import { handleError } from "../../../errors";
import { confirmable, confirmDestructive } from "../../../util/confirm";
import { parseRequiredIdList } from "../../../util/ids";
import { printAgentWorkspaces } from "./print-assignments";

/** `nexus agent workspace detach` */
export function registerAgentWorkspaceDetachCommand(workspace: Command, program: Command): void {
  confirmable(workspace.command("detach"))
    .description("Detach workspaces from an agent")
    .argument("<agent-id>", "Agent ID")
    .requiredOption("--workspace-ids <ids>", "Comma-separated workspace IDs", (raw: string) =>
      parseRequiredIdList(raw, "--workspace-ids")
    )
    .addHelpText(
      "after",
      `
Examples:
  $ nexus agent workspace detach 11111111-1111-4111-8111-111111111111 --workspace-ids 22222222-2222-4222-8222-222222222222
  $ nexus agent workspace detach 11111111-1111-4111-8111-111111111111 --workspace-ids 22222222-2222-4222-8222-222222222222 --yes

Notes:
  --yes IS REQUIRED IN A SCRIPT. With no terminal to answer on, this REFUSES
  and exits non-zero rather than acting.
  THE WORKSPACE AND ITS FILES ARE UNTOUCHED. This takes it off the agent; the
  agent loses access at its next run.
  AN ID THAT WAS NOT ATTACHED IS IGNORED, and so is one your role is narrowed
  out of — both answer success. Read the table printed after the write, which
  is the agent's whole list read back: an id still in it was not detached.`
    )
    .action(async (agentId: string, opts: { workspaceIds: string[]; yes?: boolean }) => {
      try {
        const question = `Detach ${opts.workspaceIds.length} workspace(s) from agent ${agentId}?`;
        if (!(await confirmDestructive(question, opts))) return;
        const client = createClient(program.optsWithGlobals());
        const result = await client.v1.agentWorkspaces.agentWorkspaceDetach(agentId, {
          workspaceIds: opts.workspaceIds
        });
        printAgentWorkspaces(result);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
}
