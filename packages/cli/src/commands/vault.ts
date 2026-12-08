import type { Command } from "commander";

import { registerVaultDeleteCommand } from "./vault/delete.command";
import { registerVaultListCommand } from "./vault/list.command";
import { registerVaultProvidersCommand } from "./vault/providers.command";
import { registerVaultSetCommand } from "./vault/set.command";

/**
 * `nexus vault …` — the provider keys an organization brings itself: its own
 * model keys, and the Runway and LiveKit keys the live video avatar runs on.
 *
 * ## 🔴 WRITE-ONLY FOR VALUES, AND THE CLI KEEPS THAT PROPERTY ON ITS OWN SIDE
 *
 * The API never returns a stored value, whole or masked. That is only half of
 * it: a CLI can leak a secret the server never sends back, by echoing what the
 * operator typed. So `set` prints the server's metadata and nothing derived
 * from the request, and it reports an unparseable `--body` WITHOUT quoting it,
 * which the shared body helper does for every other command. See
 * `vault/set-body.ts`, and `vault-never-prints-a-secret.test.ts` for the proof.
 *
 * ## WHY IT IS NOT UNDER `nexus credential`
 *
 * A credential there is a tool connection: an OAuth grant or an API key one
 * integration uses. A vault secret is the account the whole organization's use
 * of a provider is billed to. They have different scopes for that reason
 * (`vault:read` / `vault:write`, which no `credentials:*` scope implies), and
 * one noun for both would put "rename a Gmail connection" beside "move every
 * model call onto another account".
 *
 * ## Four verbs, in the order an operator uses them
 *
 * `providers` (what can be stored, and which fields each takes), `list` (what
 * is stored), `set`, `delete`. There is no `get`: there is nothing more to read
 * about one secret than `list` already shows.
 */
export function registerVaultCommands(program: Command): void {
  const vault = program
    .command("vault")
    .description("Store and manage your organization's own provider keys")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus vault providers
  $ nexus vault list
  $ nexus vault set runway --body ./runway-key.json
  $ nexus vault delete runway --yes

Notes:
  A STORED KEY IS NEVER SHOWN AGAIN. No command here, and no API route, returns
  a secret's value, whole or masked. "list" shows which providers have a key,
  where it came from and when it changed. Keep your own copy.
  A WRITE CHANGES WHOSE ACCOUNT YOUR ORGANIZATION RUNS ON. "set" moves
  everything that uses the provider onto the new key from the next call, and
  its usage is billed to that key's account. "delete" stops all of it at once.
  A KEY NEXUS LENDS YOU IS NOT YOURS TO CHANGE. A row whose SOURCE is "pool" is
  one Nexus provides; "set" and "delete" both refuse it with
  409 VAULT_SECRET_POOL_MANAGED.
  Reads need the vault:read scope and writes need vault:write. No other scope
  implies either, so an existing API key must be updated to name them. An API
  key holding vault:write can replace or delete every provider key the
  organization has stored.`
    );

  registerVaultProvidersCommand(vault, program); // what can be stored
  registerVaultListCommand(vault, program); //      what is stored
  registerVaultSetCommand(vault, program); //       store or replace one
  registerVaultDeleteCommand(vault, program); //    delete one
}
