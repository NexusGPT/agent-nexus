import type { Command } from "commander";

import { createClient } from "../../client";
import { handleError } from "../../errors";
import { printSuccess } from "../../output";
import { confirmable, confirmDestructive } from "../../util/confirm";
import { CREDENTIAL_DELETE_HELP } from "./delete.help";

/** `nexus credential delete <id>` */
export function registerCredentialDeleteCommand(credential: Command, program: Command): void {
  confirmable(credential.command("delete"))
    .description("Delete a credential")
    .argument("<id>", "Credential ID")
    .addHelpText("after", CREDENTIAL_DELETE_HELP)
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
