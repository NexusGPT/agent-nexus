import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { dashboardUrlFor } from "../../dashboard-url";
import { handleError } from "../../errors";
import { printSuccess } from "../../output";
import { AGENT_RESUME_CONTRACT } from "../agent.contract.generated";

/** `nexus agent resume` */
export function registerAgentResumeCommand(agent: Command, program: Command): void {
  const command = agent
    .command("resume")
    .description("Resume a paused agent")
    .argument("<id>", "Agent ID to resume")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus agent resume 11111111-1111-4111-8111-111111111111
  $ nexus agent resume 11111111-1111-4111-8111-111111111111 --json

Notes:
  The agent is PUBLISHED again and answers on its deployments as it did before
  the pause. Only a PAUSED agent can be resumed. Any other status answers
  409 AGENT_NOT_PAUSED, with the agent's status in the message.`
    )
    .action(async (id: string) => {
      try {
        const globals = program.optsWithGlobals();
        const client = createClient(globals);
        const resumed = await client.agents.resume(id);
        printSuccess("Agent resumed.", {
          id: resumed.id,
          status: resumed.status,
          dashboardUrl: dashboardUrlFor("agent", resumed.id, globals)
        });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists — see `bindCommand`.
  bindCommand(command, AGENT_RESUME_CONTRACT);
}
