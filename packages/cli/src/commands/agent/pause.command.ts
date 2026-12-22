import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { dashboardUrlFor } from "../../dashboard-url";
import { handleError } from "../../errors";
import { printSuccess } from "../../output";
import { AGENT_PAUSE_CONTRACT } from "../agent.contract.generated";

/** `nexus agent pause` */
export function registerAgentPauseCommand(agent: Command, program: Command): void {
  const command = agent
    .command("pause")
    .description("Pause a published agent on every deployment")
    .argument("<id>", "Agent ID to pause")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus agent pause 11111111-1111-4111-8111-111111111111
  $ nexus agent pause 11111111-1111-4111-8111-111111111111 --json

Notes:
  A PAUSED AGENT ANSWERS NOWHERE. Every deployment it serves stops replying
  until it is resumed; its prompt, tools and deployments are kept as they are.
  Only a PUBLISHED agent can be paused. Any other status answers
  409 AGENT_NOT_PUBLISHED, with the agent's status in the message.
  Undo it with "nexus agent resume <id>".`
    )
    .action(async (id: string) => {
      try {
        const globals = program.optsWithGlobals();
        const client = createClient(globals);
        const paused = await client.agents.pause(id);
        printSuccess("Agent paused.", {
          id: paused.id,
          status: paused.status,
          dashboardUrl: dashboardUrlFor("agent", paused.id, globals)
        });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists — see `bindCommand`.
  bindCommand(command, AGENT_PAUSE_CONTRACT);
}
