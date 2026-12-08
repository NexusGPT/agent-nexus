import type { Command } from "commander";

import { createClient } from "../../../client";
import { enumOption } from "../../../contract-binding";
import { handleError } from "../../../errors";
import { parseRequiredIdList } from "../../../util/ids";
import { AGENT_WORKSPACE_ATTACH__BODY_WORKSPACES_ITEM_MODE } from "../../agent.contract.generated";
import { printAgentWorkspaces } from "./print-assignments";

/** `nexus agent workspace attach` — returns the leaf so the registrar can bind it LAST. */
export function registerAgentWorkspaceAttachCommand(workspace: Command, program: Command): Command {
  return workspace
    .command("attach")
    .description("Attach workspaces to an agent, or change the mode of ones already attached")
    .argument("<agent-id>", "Agent ID")
    .requiredOption("--workspace-ids <ids>", "Comma-separated workspace IDs", (raw: string) =>
      parseRequiredIdList(raw, "--workspace-ids")
    )
    .addOption(
      enumOption(
        "--mode <mode>",
        "Mode for every workspace in this call (default READ)",
        AGENT_WORKSPACE_ATTACH__BODY_WORKSPACES_ITEM_MODE
      )
    )
    .addHelpText(
      "after",
      `
Examples:
  $ nexus agent workspace attach 11111111-1111-4111-8111-111111111111 --workspace-ids 22222222-2222-4222-8222-222222222222
  $ nexus agent workspace attach 11111111-1111-4111-8111-111111111111 --workspace-ids 22222222-2222-4222-8222-222222222222,33333333-3333-4333-8333-333333333333 --mode READ_WRITE

Notes:
  ONE MODE PER CALL. --mode applies to every id in --workspace-ids; attach
  in two calls when two workspaces need different modes.
  IT MERGES, IT NEVER REPLACES. Workspaces already attached and not named
  here stay attached; one named again takes the new mode.
  A CODE workspace refuses READ_WRITE with a 400, and the call attaches nothing.
  The table printed is the agent's whole list read back after the write —
  that is the confirmation, not the ids you sent.`
    )
    .action(
      async (agentId: string, opts: { workspaceIds: string[]; mode?: "READ" | "READ_WRITE" }) => {
        try {
          const client = createClient(program.optsWithGlobals());
          const result = await client.v1.agentWorkspaces.agentWorkspaceAttach(agentId, {
            workspaces: opts.workspaceIds.map((workspaceId) => ({ workspaceId, mode: opts.mode }))
          });
          printAgentWorkspaces(result);
        } catch (err) {
          process.exitCode = handleError(err);
        }
      }
    );
}
