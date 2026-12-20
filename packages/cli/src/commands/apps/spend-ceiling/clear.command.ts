import type { Command } from "commander";

import { handleError } from "../../../errors";
import { tenantRequest } from "../../../util/tenant-http";
import { type ClearVibeSpendCeilingResponse } from "../../../vibe-wire-types";
import { resolveTenantOpts } from "../_shared/resolve-tenant-opts";
import { printSpendCeilingCleared } from "./print-spend-ceiling";

/** `nexus apps spend-ceiling clear` */
export function registerAppsSpendCeilingClearCommand(group: Command, program: Command): Command {
  const leaf = group
    .command("clear")
    .description("Remove the org's monthly spend ceiling (org admins)")
    .addHelpText(
      "after",
      `
Notes:
  With no ceiling, growth asks only for the price, and apps a reached ceiling
  stopped restart. Clearing when none is set changes nothing and says so.

Examples:
  $ nexus apps spend-ceiling clear
`
    )
    .action(async () => {
      try {
        const opts = resolveTenantOpts(program);
        const data = await tenantRequest<ClearVibeSpendCeilingResponse>(opts, {
          method: "DELETE",
          path: "/api/vibe/spend-ceiling"
        });
        printSpendCeilingCleared(data);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  return leaf;
}
