import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand, enumOption } from "../../contract-binding";
import { handleError } from "../../errors";
import { printList } from "../../output";
import {
  ACCESS_CARD_REQUEST_LIST__PARAMS_STATUS,
  ACCESS_CARD_REQUEST_LIST_CONTRACT
} from "../access-card.contract.generated";

/** `nexus access-card list-requests` */
export function registerAccessCardListRequestsCommand(accessCard: Command, program: Command): void {
  const listRequests = accessCard
    .command("list-requests")
    .description("List the requests members made to hold an access card")
    .argument("<id>", "Access Card ID")
    .addOption(
      enumOption(
        "--status <status>",
        "Only requests in this state",
        ACCESS_CARD_REQUEST_LIST__PARAMS_STATUS
      )
    )
    .addHelpText(
      "after",
      `
Examples:
  $ nexus access-card list-requests 11111111-1111-4111-8111-111111111111
  $ nexus access-card list-requests 11111111-1111-4111-8111-111111111111 --status PENDING

Notes:
  Without --status every request on the card is listed, reviewed ones included.
  Only a PENDING request can be approved or declined: pass its ID to
  "nexus access-card approve-request" or "nexus access-card decline-request".
  Needs an API key with the access_cards:read scope.`
    )
    .action(async (id: string, opts) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result = await client.credentials.cards.listRequests(
          id,
          opts.status !== undefined ? { status: opts.status } : undefined
        );

        printList(result.requests, undefined, [
          { key: "id", label: "ID", width: 36 },
          { key: "status", label: "STATUS", width: 10 },
          { key: "requestedByUserId", label: "REQUESTED BY", width: 32 },
          { key: "note", label: "NOTE", width: 30 },
          { key: "createdAt", label: "CREATED", width: 20 }
        ]);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists.
  bindCommand(listRequests, ACCESS_CARD_REQUEST_LIST_CONTRACT);
}
