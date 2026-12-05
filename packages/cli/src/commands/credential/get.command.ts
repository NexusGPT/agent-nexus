import type { Command } from "commander";

import { createClient } from "../../client";
import { handleError } from "../../errors";
import { printRecord } from "../../output";
import { nonBlankOr } from "../../util/present-text";
import { CREDENTIAL_GET_HELP } from "./get.help";

/** `nexus credential get <id>` */
export function registerCredentialGetCommand(credential: Command, program: Command): void {
  credential
    .command("get")
    .description("Get credential details")
    .argument("<id>", "Credential ID")
    .addHelpText("after", CREDENTIAL_GET_HELP)
    .action(async (id: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const cred = await client.credentials.get(id);
        printRecord(cred, [
          { key: "id", label: "ID" },
          { key: "service", label: "Service" },
          { key: "name", label: "Name" },
          { key: "source", label: "Source" },
          // Directly under SOURCE, which is the field that decides whether this
          // one carries a value at all: the mapper publishes it on the OAuth
          // branch and null on all three others. Not wedged into the ID/Service/
          // Name group above, which every row fills — a field that is "—" for
          // two of the three sources belongs with the field that explains why.
          // Full value, never abbreviated, for `toolId`'s reason in
          // `list.command.ts`: this is an argument the operator pastes into
          // `cloud-import --connection-id`, so a cut one has to be looked up
          // again. "—" rather than an empty cell, so "wraps no OAuth
          // connection" reads as an answer instead of as missing data.
          //
          // The label names the ENTITY, and that is load-bearing rather than
          // verbose. `credential connect-status` prints a "Connection ID" which
          // is POLYMORPHIC — an OAuthConnection id on the built-in branch and a
          // ToolCredentials id on the Pipedream one — so reusing that label here
          // would erase the one distinction this field exists to make.
          {
            key: "oauthConnectionId",
            label: "OAuth Connection ID",
            format: (v) => nonBlankOr(v, "—")
          },
          { key: "status", label: "Status" },
          { key: "accountIdentifier", label: "Account" },
          { key: "failureReason", label: "Failure Reason" },
          { key: "description", label: "Description" },
          { key: "createdAt", label: "Created" },
          { key: "updatedAt", label: "Updated" },
          { key: "lastUsedAt", label: "Last Used" }
        ]);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
}
