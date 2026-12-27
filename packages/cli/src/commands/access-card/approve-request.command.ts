import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printRecord } from "../../output";
import { ACCESS_CARD_REQUEST_APPROVE_CONTRACT } from "../access-card.contract.generated";

/** `nexus access-card approve-request` */
export function registerAccessCardApproveRequestCommand(
  accessCard: Command,
  program: Command
): void {
  const approveRequest = accessCard
    .command("approve-request")
    .description("Approve a pending request to hold an access card, sharing the card")
    .argument("<id>", "Access Card ID")
    .argument("<request-id>", 'Request ID, from "nexus access-card list-requests"')
    .addHelpText(
      "after",
      `
Examples:
  $ nexus access-card approve-request 11111111-1111-4111-8111-111111111111 22222222-2222-4222-8222-222222222222

Notes:
  Approving SHARES THE CARD with the member who asked: from then on they hold it
  and can use the connection within its policies.
  Only a PENDING request can be reviewed; list them with
  "nexus access-card list-requests <id> --status PENDING".
  A retry is safe: the CLI sends an Idempotency-Key, so a repeated call after a
  timeout is answered with the first call's result rather than applied twice.
  Needs an API key with the access_cards:write scope.`
    )
    .action(async (id: string, requestId: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const request = await client.credentials.cards.approveRequest(id, requestId);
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
  bindCommand(approveRequest, ACCESS_CARD_REQUEST_APPROVE_CONTRACT);
}
