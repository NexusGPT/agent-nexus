import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printSuccess } from "../../output";
import { confirmable, confirmDestructive } from "../../util/confirm";
import { VAULT_SECRET_DELETE_CONTRACT } from "../vault.contract.generated";

const DELETE_HELP = `
Examples:
  $ nexus vault delete runway
  $ nexus vault delete runway --yes
  $ nexus vault delete livekit --yes --json

Notes:
  🔴 EVERYTHING THAT USES THE PROVIDER STOPS WORKING AT ONCE, for your whole
  organization, until a key is stored again. Deleting "runway" or "livekit"
  stops every live video avatar call; deleting a model provider's key stops
  every agent that runs on it.
  IT CANNOT BE UNDONE, AND THE KEY CANNOT BE READ BACK FIRST. No route returns
  a stored value, so make sure you hold your own copy before deleting.
  IT PROMPTS, AND OFF A TERMINAL THAT PROMPT IS A REFUSAL. --yes is required in
  CI or in a pipe; without it and without a terminal the command declines
  rather than proceeding on a default, and exits non-zero.
  ONLY A KEY YOUR ORGANIZATION STORED CAN BE DELETED. One Nexus lends you
  (SOURCE "pool" in "nexus vault list") is refused.

  REFUSALS, each non-zero and with the code in the error document:
    400 VAULT_PROVIDER_NOT_CONFIGURABLE  unknown provider, or one connected
                                         through its own flow (OAuth, webhook)
    404 VAULT_SECRET_NOT_FOUND           nothing is stored for the provider
    409 VAULT_SECRET_POOL_MANAGED        the key is one Nexus lends you
  IT IS NOT IDEMPOTENT: a second delete is the 404 above. After a timeout,
  treat that 404 as "already gone".

  Needs the vault:write scope.`;

/**
 * `nexus vault delete`
 *
 * `confirmable()` wraps the command at creation and `bindCommand` is called
 * last, so `--yes` sits above `--print-contract` in the options table and the
 * generated reference lands below the Notes.
 */
export function registerVaultDeleteCommand(vault: Command, program: Command): Command {
  const leaf = confirmable(vault.command("delete"))
    .description("Delete your organization's own key for a provider")
    .argument("<provider>", "Provider id, as `nexus vault list` shows it")
    .addHelpText("after", DELETE_HELP)
    .action(async (provider: string, opts: { yes?: boolean }) => {
      try {
        const question =
          `Delete the stored ${provider} key? Everything in your organization that uses ` +
          `${provider} stops working until a key is stored again. This cannot be undone.`;
        if (!(await confirmDestructive(question, opts))) return;

        const client = createClient(program.optsWithGlobals());
        const result = await client.vault.deleteSecret(provider);
        printSuccess("Vault secret deleted.", { provider: result.provider });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  bindCommand(leaf, VAULT_SECRET_DELETE_CONTRACT);
  return leaf;
}
