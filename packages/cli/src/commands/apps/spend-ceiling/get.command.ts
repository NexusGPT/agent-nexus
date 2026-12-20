import type { Command } from "commander";

import { handleError } from "../../../errors";
import { tenantRequest } from "../../../util/tenant-http";
import { type VibeSpendCeilingResponse } from "../../../vibe-wire-types";
import { resolveTenantOpts } from "../_shared/resolve-tenant-opts";
import { printSpendCeiling } from "./print-spend-ceiling";

/** `nexus apps spend-ceiling get` */
export function registerAppsSpendCeilingGetCommand(group: Command, program: Command): Command {
  const leaf = group
    .command("get")
    .description("Show the org's monthly spend ceiling, and the month's spend and forecast")
    .addHelpText(
      "after",
      `
Notes:
  Prints the ceiling (or "none"), what the month has cost so far, and the
  forecast — the month so far plus the serving apps at their current size to the
  end of the month. "REACHED" means the apps are stopped until the month ends or
  the ceiling is raised or cleared.

Examples:
  $ nexus apps spend-ceiling get
  $ nexus apps spend-ceiling get --json | jq '.month.forecast'
`
    )
    .action(async () => {
      try {
        const opts = resolveTenantOpts(program);
        const data = await tenantRequest<VibeSpendCeilingResponse>(opts, {
          method: "GET",
          path: "/api/vibe/spend-ceiling"
        });
        printSpendCeiling(data);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  return leaf;
}
