import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { color, printEnvelope, printTable } from "../../output";
import { VAULT_SECRET_LIST_CONTRACT } from "../vault.contract.generated";
import { printableVaultMetadata } from "./metadata";

const LIST_HELP = `
Examples:
  $ nexus vault list
  $ nexus vault list --json

Notes:
  METADATA ONLY. Each row says which provider has a key, where it came from,
  its label and its dates. The key itself is never returned, by this command or
  by any API route, whole or masked.
  SOURCE SAYS WHOSE KEY IT IS. "byok" is one your organization stored. "pool"
  is one Nexus lends you, and "set" and "delete" both refuse to touch it.
  A PROVIDER THAT IS NOT LISTED HAS NO KEY. The live video avatar needs both
  "runway" and "livekit" here.
  NOT PAGINATED. There is at most one row per provider.
  Needs the vault:read scope.`;

/** `nexus vault list` */
export function registerVaultListCommand(vault: Command, program: Command): Command {
  const leaf = vault
    .command("list")
    .description("List the provider keys your organization has stored (metadata only)")
    .addHelpText("after", LIST_HELP)
    .action(async () => {
      try {
        const client = createClient(program.optsWithGlobals());
        const listed = await client.vault.listSecrets();
        // Reduced to the six metadata fields before anything prints it, the
        // `--json` document included. See `./metadata.ts`.
        const result = { secrets: listed.secrets.map(printableVaultMetadata) };

        printEnvelope(result, () => {
          if (result.secrets.length === 0) {
            console.log("No provider keys are stored for this organization.");
            console.log(color.dim('See what can be stored with "nexus vault providers".'));
            return;
          }

          printTable(
            result.secrets.map((secret) => ({
              provider: secret.provider,
              category: secret.category,
              source: secret.source,
              label: secret.label ?? "",
              updatedAt: secret.updatedAt
            })),
            [
              { key: "provider", label: "PROVIDER", width: 22 },
              { key: "category", label: "CATEGORY", width: 20 },
              { key: "source", label: "SOURCE", width: 8 },
              { key: "label", label: "LABEL", width: 28 },
              { key: "updatedAt", label: "UPDATED", width: 26 }
            ]
          );
        });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after the hand-written prose, so the generated reference lands
  // below the Notes.
  bindCommand(leaf, VAULT_SECRET_LIST_CONTRACT);
  return leaf;
}
