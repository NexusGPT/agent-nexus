import type { Command } from "commander";

import { createClient } from "../../client";
import { handleError } from "../../errors";
import { printSuccess } from "../../output";
import { confirmable, confirmDestructive } from "../../util/confirm";

/** `nexus credential delete <id>` */
export function registerCredentialDeleteCommand(credential: Command, program: Command): void {
  confirmable(credential.command("delete"))
    .description("Delete a credential")
    .argument("<id>", "Credential ID")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus credential delete 11111111-1111-4111-8111-111111111111
  $ nexus credential delete 11111111-1111-4111-8111-111111111111 --yes

Notes:
  BLAST RADIUS — THERE IS NO UNDO. Deleting a credential DELETES EVERY ACCESS
  CARD ON IT, including the master card that "access-card delete" refuses to
  remove, and every Vibe app grant those cards carry.
  Run "nexus access-card list --credential-id <id>" FIRST.

  THAT CHECK IS ONLY EVIDENCE IF IT ANSWERED. It REFUSES an id naming no
  credential rather than printing an empty list, so "no rows" is a fact about
  the credential and not about your paste. Read a refusal as "wrong id", never
  as "nothing to lose" — and never as "already deleted": the same 404 answers
  the TOOL-SCOPED id from "nexus tool credentials", which names a live account
  in the other id space, and says so when it can.

  NOTHING REPOINTS WHAT NAMES IT. Agent tool configs and workflow nodes store
  the credential id as plain data with no foreign key, so they keep the dead id
  and fail at call time. Nothing here reports them.

  REFUSED WHILE A DEPLOYMENT USES IT: 409 CONNECTION_IN_USE, naming up to five
  deployments. A switched-off deployment counts; a deleted one does not. Delete
  each one or point it at another connection, then retry. Nothing was deleted.

  REFUSED WHILE A VIBE APP IS BOUND: 409 CREDENTIAL_STILL_BOUND, naming every
  app. Unbind each one, then retry — the refusal is the guard, not a glitch.

  A PIPEDREAM ACCOUNT IS REVOKED UPSTREAM BEFORE ANYTHING LOCAL HAPPENS. If
  Pipedream refuses you get 502 and NOTHING was deleted — the credential still
  works. Retry; the retry is idempotent.

  AN OAUTH CONNECTION CAN BE DELETED WHILE NEXUS KEEPS ITS ACCESS AT THE
  PROVIDER, AND THIS COMMAND DOES NOT TELL YOU. The delete revokes the access
  when it can, and a revocation that FAILS is the same 502 with nothing deleted.
  When there is no revocation to make, the credential is deleted and the access
  is kept: Microsoft lets no app end its own access, the account is still
  connected elsewhere in Nexus, the connection named no account, Nexus holds no
  token the provider would accept, or this deployment does not reach the
  provider. "Credential deleted." prints in every case, with or without --json.

  TO SEE WHICH, DELETE WITH "nexus v1 credentials delete <id>" INSTEAD. Only the
  delete itself answers it, so there is nothing to read back afterwards. That
  command prints the API's providerAccess:
    null               no OAuth access to end (an API key, a Pipedream account)
    status "revoked"   the provider no longer lets Nexus in
    status "kept"      it still does. reason and message say why, and
                       manageAccessUrl is where the account holder ends it.

  --yes IS REQUIRED IN A SCRIPT. With no terminal to answer on, this REFUSES
  and exits non-zero rather than acting.`
    )
    .action(async (id: string, opts) => {
      try {
        const client = createClient(program.optsWithGlobals());

        if (
          !(await confirmDestructive(
            `Delete credential ${id}? This also deletes its access cards.`,
            opts
          ))
        )
          return;

        await client.credentials.delete(id);
        printSuccess("Credential deleted.", { id });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
}
