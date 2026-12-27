import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printRecord } from "../../output";
import { ACCESS_CARD_REQUEST_DECLINE_CONTRACT } from "../access-card.contract.generated";

/** `nexus access-card decline-request` */
export function registerAccessCardDeclineRequestCommand(
  accessCard: Command,
  program: Command
): void {
  const declineRequest = accessCard
    .command("decline-request")
    .description("Decline a pending request to hold an access card")
    .argument("<id>", "Access Card ID")
    .argument("<request-id>", 'Request ID, from "nexus access-card list-requests"')
    .addHelpText(
      "after",
      `
Examples:
  $ nexus access-card decline-request 11111111-1111-4111-8111-111111111111 22222222-2222-4222-8222-222222222222

Notes:
  Declining shares nothing; the member who asked does not get the card.
  Only a PENDING request can be reviewed; list them with
  "nexus access-card list-requests <id> --status PENDING".
  A retry is safe: the CLI sends an Idempotency-Key, so a repeated call after a
  timeout is answered with the first call's result rather than applied twice.
  Needs an API key with the access_cards:write scope.`
    )
    .action(async (id: string, requestId: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const request = await client.credentials.cards.declineRequest(id, requestId);
        printRecord(request, [
          { key: "id", label: "ID" },
          { key: "status", label: "Status" },
          { key: "accessCardId", label: "Access Card ID" },
          { key: "requestedByUserId", label: "Requested By" },
          { key: "reviewedByUserId", label: "Reviewed By" },
          { key: "reviewedAt", label: "Reviewed" }
        ]);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every argument exists.
  bindCommand(declineRequest, ACCESS_CARD_REQUEST_DECLINE_CONTRACT);
}
