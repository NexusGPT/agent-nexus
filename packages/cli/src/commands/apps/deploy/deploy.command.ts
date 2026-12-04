import type { Command } from "commander";

import { handleError } from "../../../errors";
import { resolveTenantOpts } from "../_shared/resolve-tenant-opts";
import { resolveTriggerSha } from "../_shared/resolve-trigger-sha";
import { type AppsDeployOptions, deployAppFromSha } from "./deploy.handler";
import { DEPLOY_HELP } from "./deploy-help";

/** `nexus apps deploy` */
export function registerAppsDeployCommand(apps: Command, program: Command): Command {
  const leaf = apps
    .command("deploy <appId>")
    .description("Trigger a deployment for an app from a commit sha")
    .requiredOption("--sha <sha>", "Commit sha to deploy (7–40 hex chars).")
    .option(
      "--confirm-overage",
      "Confirm upfront that the deploy may exceed the org's usage soft limit."
    )
    .option("--watch", "Block until the deployment is healthy AND served, then exit 0.")
    .option(
      "--force-rebuild",
      "Build this sha again instead of reusing the image already in the registry."
    )
    .option(
      "--skip-verification",
      "Ship even though the app requires its verification artifacts to be green."
    )
    .addHelpText("after", DEPLOY_HELP)
    .action(async (appId: string, cmdOpts: AppsDeployOptions) => {
      try {
        const triggerSha = resolveTriggerSha(cmdOpts.sha);
        const opts = resolveTenantOpts(program);
        await deployAppFromSha(program, opts, appId, cmdOpts, triggerSha);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  return leaf;
}
