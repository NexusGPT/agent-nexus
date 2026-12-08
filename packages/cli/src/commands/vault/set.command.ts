import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printRecord } from "../../output";
import { VAULT_SECRET_PUT_CONTRACT } from "../vault.contract.generated";
import { printableVaultMetadata } from "./metadata";
import { VAULT_SET_HELP } from "./set.help";
import { readVaultSecretBody } from "./set-body";

/**
 * `nexus vault set` — store the organization's own key for a provider, or
 * replace the one it stored before.
 *
 * 🔴 NOTHING THIS ACTION PRINTS IS DERIVED FROM THE REQUEST. The only value
 * handed to a printer is the server's response, which is metadata by contract
 * (`VaultSecretMetadataV1Schema` has no field that can hold a value), and even
 * that is reduced to its six named fields first (`./metadata.ts`). There is
 * deliberately no `--dry-run` and no "would store …" preview: both exist to
 * show the operator what is about to be sent, and here that is the secret.
 *
 * `--body` is the only way in, and it is REQUIRED. There are no per-field flags
 * (`--api-key <value>`): a flag invites the inline form, and a value typed on a
 * command line is in the shell history before this process starts.
 *
 * No `--yes`. This CLI asks before a DESTRUCTIVE verb, and a first store
 * destroys nothing; asking only on a replace would need a read first, which
 * `vault:write` is enough for but which turns one request into two with a race
 * between them. The help states what a replace does instead.
 */
export function registerVaultSetCommand(vault: Command, program: Command): Command {
  const leaf = vault
    .command("set")
    .description("Store or replace your organization's own key for a provider")
    .argument("<provider>", "Provider id from `nexus vault providers`, e.g. runway")
    .requiredOption("--body <json>", "Request body as JSON, .json file, or '-' for stdin")
    .addHelpText("after", VAULT_SET_HELP)
    .action(async (provider: string, opts: { body: string }) => {
      try {
        const body = await readVaultSecretBody(opts.body);
        const client = createClient(program.optsWithGlobals());
        const stored = await client.vault.setSecret(provider, body);
        printRecord(printableVaultMetadata(stored));
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after the hand-written prose, so the generated reference lands
  // below the Notes.
  bindCommand(leaf, VAULT_SECRET_PUT_CONTRACT);
  return leaf;
}
