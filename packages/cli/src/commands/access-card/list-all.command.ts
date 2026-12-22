import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printEnvelope, printTable } from "../../output";
import { ACCESS_CARD_LIST_CONTRACT } from "../access-card.contract.generated";

const LIST_ALL_HELP = `
Examples:
  $ nexus access-card list-all
  $ nexus access-card list-all --tool-id 33333333-3333-4333-8333-333333333333
  $ nexus access-card list-all --json

Notes:
  THIS IS EVERY CARD YOU CAN SEE ACROSS THE ORGANIZATION, each with the service
  of the credential it belongs to. "nexus access-card list" is the same read for
  ONE credential.
  WITHOUT --tool-id, MASTER CARDS ARE LEFT OUT: only the cards someone made are
  listed. WITH --tool-id, the tool's master cards are listed too — that is the
  set a workflow node picks its card from, so an empty answer there means no
  connected account can run that tool, not merely that nobody made a card.
  --tool-id IS THE EXTERNAL TOOL'S ID, a UUID. Anything else is refused rather
  than answered with an empty list.
  A signed-in member sees only the cards they hold a grant on; an organization
  API key sees every card.
  Needs the "access_cards:read" scope.`;

/** `nexus access-card list-all` */
export function registerAccessCardListAllCommand(accessCard: Command, program: Command): Command {
  const leaf = accessCard
    .command("list-all")
    .description("Every access card you can see across the organization")
    .option("--tool-id <id>", "Narrow to the cards usable by this external tool")
    .addHelpText("after", LIST_ALL_HELP)
    .action(async (opts: { toolId?: string }) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result = await client.credentials.cards.list(
          opts.toolId === undefined ? undefined : { toolId: opts.toolId }
        );

        printEnvelope(result, () =>
          printTable(result.accessCards, [
            { key: "id", label: "ID", width: 36 },
            { key: "name", label: "NAME", width: 25 },
            { key: "isMaster", label: "MASTER", width: 8 },
            { key: "credentialId", label: "CREDENTIAL", width: 36 },
            { key: "createdAt", label: "CREATED", width: 20 }
          ])
        );
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
  bindCommand(leaf, ACCESS_CARD_LIST_CONTRACT);
  return leaf;
}
