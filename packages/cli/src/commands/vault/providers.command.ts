import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printEnvelope, printTable } from "../../output";
import { VAULT_PROVIDER_LIST_CONTRACT } from "../vault.contract.generated";

const PROVIDERS_HELP = `
Examples:
  $ nexus vault providers
  $ nexus vault providers --json

Notes:
  THIS IS THE CATALOG, NOT WHAT YOU HAVE STORED. It is the same for every
  organization. "nexus vault list" shows what yours has stored.
  ID IS THE <provider> THAT "set" AND "delete" TAKE.
  REQUIRED AND OPTIONAL ARE FIELD NAMES, NOT VALUES. The "secrets" object you
  pass to "nexus vault set" must carry every REQUIRED name and may carry the
  OPTIONAL ones. Any other name is refused with 400 VAULT_UNKNOWN_SECRET_FIELD.
  PROVIDERS CONNECTED THROUGH THEIR OWN FLOW ARE NOT LISTED. An OAuth or
  webhook integration is connected with "nexus credential connect", and "set"
  refuses its id with 400 VAULT_PROVIDER_NOT_CONFIGURABLE.
  Needs the vault:read scope.`;

/** `nexus vault providers` */
export function registerVaultProvidersCommand(vault: Command, program: Command): Command {
  const leaf = vault
    .command("providers")
    .description("List the providers a key can be stored for, and the fields each takes")
    .addHelpText("after", PROVIDERS_HELP)
    .action(async () => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result = await client.vault.listProviders();

        printEnvelope(result, () => {
          printTable(
            result.providers.map((provider) => ({
              id: provider.id,
              displayName: provider.displayName,
              category: provider.category,
              required: provider.requiredSecrets.join(", "),
              optional: provider.optionalSecrets.join(", ")
            })),
            [
              { key: "id", label: "ID", width: 22 },
              { key: "displayName", label: "NAME", width: 24 },
              { key: "category", label: "CATEGORY", width: 20 },
              { key: "required", label: "REQUIRED", width: 32 },
              { key: "optional", label: "OPTIONAL", width: 24 }
            ]
          );
        });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after the hand-written prose, so the generated reference lands
  // below the Notes.
  bindCommand(leaf, VAULT_PROVIDER_LIST_CONTRACT);
  return leaf;
}
