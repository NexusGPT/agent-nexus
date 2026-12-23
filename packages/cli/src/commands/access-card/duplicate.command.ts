import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printRecord } from "../../output";
import { ACCESS_CARD_DUPLICATE_CONTRACT } from "../access-card.contract.generated";

/** `nexus access-card duplicate` */
export function registerAccessCardDuplicateCommand(accessCard: Command, program: Command): void {
  const duplicate = accessCard
    .command("duplicate")
    .description("Copy an access card into a new card on the same credential")
    .argument("<id>", "Access Card ID to copy")
    .option("--name <name>", "Name of the copy (default: the source name followed by (copy))")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus access-card duplicate 11111111-1111-4111-8111-111111111111
  $ nexus access-card duplicate 11111111-1111-4111-8111-111111111111 --name "Read only, EU"

Notes:
  The copy keeps the source card's policies, variables, description and colour,
  on the same credential. Nobody holds the copy except you: holders of the
  source card do not carry over.
  THE MASTER CARD CANNOT BE COPIED — that request is a 400. Its reach is
  "everything", which a policy map cannot express; create a card instead.
  IT IS NOT IDEMPOTENT: each call makes one more card, so a retry after a
  timeout can leave two copies. List the credential's cards before retrying.`
    )
    .action(async (id: string, opts) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const card = await client.credentials.cards.duplicate(
          id,
          opts.name !== undefined ? { name: opts.name } : {}
        );
        printRecord(card, [
          { key: "id", label: "ID" },
          { key: "name", label: "Name" },
          { key: "color", label: "Color" },
          { key: "credentialId", label: "Credential ID" }
        ]);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists.
  bindCommand(duplicate, ACCESS_CARD_DUPLICATE_CONTRACT);
}
