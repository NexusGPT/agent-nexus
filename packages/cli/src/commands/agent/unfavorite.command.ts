import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printSuccess } from "../../output";
import { AGENT_UNFAVORITE_CONTRACT } from "../agent.contract.generated";

/** `nexus agent unfavorite` */
export function registerAgentUnfavoriteCommand(agent: Command, program: Command): void {
  const command = agent
    .command("unfavorite")
    .description("Remove an agent from the organization's favourites")
    .argument("<id>", "Agent ID")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus agent unfavorite 11111111-1111-4111-8111-111111111111
  $ nexus agent unfavorite 11111111-1111-4111-8111-111111111111 --json

Notes:
  Favourites belong to the ORGANIZATION, not to you: every member sees the same
  set. Marking an agent twice, or removing one that is not marked, succeeds.
  "nexus agent list --json" shows isFavorite on each agent.`
    )
    .action(async (id: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const agent = await client.agents.unfavorite(id);
        printSuccess("Agent removed from favourites.", {
          id: agent.id,
          isFavorite: agent.isFavorite
        });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists — see `bindCommand`.
  bindCommand(command, AGENT_UNFAVORITE_CONTRACT);
}
