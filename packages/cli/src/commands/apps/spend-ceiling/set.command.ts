import type { Command } from "commander";

import { handleError } from "../../../errors";
import { type TenantHttpOptions, tenantRequest } from "../../../util/tenant-http";
import { type VibeSpendCeilingResponse } from "../../../vibe-wire-types";
import { resolveTenantOpts } from "../_shared/resolve-tenant-opts";
import { parseCeilingAmount } from "./parse-ceiling-amount";
import { printSpendCeiling } from "./print-spend-ceiling";

/** The org's billing currency, read off the month — the only currency a ceiling accepts. */
async function billingCurrency(opts: TenantHttpOptions): Promise<string> {
  const current = await tenantRequest<VibeSpendCeilingResponse>(opts, {
    method: "GET",
    path: "/api/vibe/spend-ceiling"
  });
  return current.month.actual.currency;
}

/** `nexus apps spend-ceiling set` */
export function registerAppsSpendCeilingSetCommand(group: Command, program: Command): Command {
  const leaf = group
    .command("set <amount>")
    .description("Set the org's monthly spend ceiling (org admins)")
    .option("--currency <code>", "The org's billing currency. Default: read from the org.")
    .addHelpText(
      "after",
      `
Notes:
  <amount> is the most the org may spend on Vibe in one billing month, e.g. 500
  or 1250.75, in the org's billing currency (another currency is refused).
  A CEILING BLOCKS. A bigger app size whose month would cross it is refused, and
  once the month's actual spend reaches it the org's apps stop serving until the
  month ends — nothing is deleted. Admins are emailed at 50, 75, 90 and 100%.
  Setting a ceiling above what the month has spent restarts stopped apps at once.

Examples:
  $ nexus apps spend-ceiling set 500
  $ nexus apps spend-ceiling set 1250.75 --currency EUR
`
    )
    .action(async (amount: string, cmdOpts: { currency?: string }) => {
      try {
        const amountTenThousandths = parseCeilingAmount(amount);
        const opts = resolveTenantOpts(program);
        const currency = cmdOpts.currency?.toUpperCase() ?? (await billingCurrency(opts));
        const data = await tenantRequest<VibeSpendCeilingResponse>(opts, {
          method: "PUT",
          path: "/api/vibe/spend-ceiling",
          body: { monthly: { currency, amountTenThousandths } }
        });
        printSpendCeiling(data);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  return leaf;
}
