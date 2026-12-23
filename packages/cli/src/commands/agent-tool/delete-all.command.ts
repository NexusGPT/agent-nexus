import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printSuccess } from "../../output";
import { confirmable, confirmDestructive } from "../../util/confirm";
import { TOOL_DELETE_ALL_CONTRACT } from "../agent-tool.contract.generated";

const DELETE_ALL_HELP = `
Examples:
  $ nexus agent-tool delete-all 11111111-1111-4111-8111-111111111111
  $ nexus agent-tool delete-all 11111111-1111-4111-8111-111111111111 --yes
  $ nexus agent-tool delete-all 11111111-1111-4111-8111-111111111111 --yes --json | jq '.deleted'

Notes:
  EVERY TOOL OF THE AGENT GOES, in one call. Read "nexus agent-tool list" first
  if you need to put any back: nothing here can restore them.
  --yes IS REQUIRED IN A SCRIPT. With no terminal to answer on, this REFUSES
  and exits non-zero rather than acting.
  Answers {deleted: <n>}, the number of tools removed; 0 when the agent had none.
  An agent you cannot reach is a 404, never a 0.
  IT REMOVES THE CONFIGS, NOT THE TARGETS. The workflows, tasks, collections and
  credentials they pointed at survive and stay attached to every other agent.
  Needs the "agent_tools:delete" scope.`;

/** `nexus agent-tool delete-all` */
export function registerAgentToolDeleteAllCommand(agentTool: Command, program: Command): void {
  const removeAll = confirmable(agentTool.command("delete-all"))
    .description("Remove every tool from an agent")
    .argument("<agent-id>", "Agent ID")
    .addHelpText("after", DELETE_ALL_HELP)
    .action(async (agentId: string, opts) => {
      try {
        const client = createClient(program.optsWithGlobals());
        if (!(await confirmDestructive(`Remove EVERY tool from agent ${agentId}?`, opts))) return;

        const result = await client.v1.agentTools.toolDeleteAll(agentId);
        printSuccess(`Removed ${result.deleted} tool(s) from the agent.`, result);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists — see `bindCommand`.
  bindCommand(removeAll, TOOL_DELETE_ALL_CONTRACT);
}
