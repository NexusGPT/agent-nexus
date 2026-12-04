import type { Command } from "commander";

import { EXIT_CODES } from "../../../exit-codes";
import { isJsonMode } from "../../../output";
import { type TenantHttpOptions } from "../../../util/tenant-http";
import { printTriggeredDeployment } from "../_shared/print-triggered-deployment";
import { runDeploymentWatch } from "../_shared/run-deployment-watch";
import {
  TRIGGER_ANSWER_UNLISTED,
  triggerDeploymentAnsweringOverage
} from "../_shared/trigger-deployment-answering-overage";

/**
 * The flags `nexus apps deploy` accepts, declared once so the registrar's
 * `.action` signature and this handler cannot drift apart.
 */
export interface AppsDeployOptions {
  readonly sha: string;
  readonly confirmOverage?: boolean;
  readonly watch?: boolean;
  readonly forceRebuild?: boolean;
  readonly skipVerification?: boolean;
}

/**
 * Trigger one push -> build -> deploy attempt, answer the usage-overage question
 * if the org is over its cap, print the triggered deployment, and — under
 * `--watch` — block until the edge is actually serving it.
 *
 * Separate from `deploy.command.ts` because that file is the leaf's WIRING: its
 * flags, its description and its help text. This is what the leaf does, and it
 * is the same shape as `redeployShaForRollback` beside it, which runs this same
 * flow for `rollback --to <sha>`.
 *
 * debt: this and `redeploy-sha.handler.ts` are two copies of one flow. They
 *       differ in the re-run hint, in `forceRebuild` (hardcoded `false` there)
 *       and in their comments, and that handler's own header claims to run "the
 *       SAME flow" while being a copy of it — which is how the hint drifted
 *       once already. Upgrade trigger: a third caller of
 *       `triggerDeploymentAnsweringOverage`, or either copy changing again.
 */
export async function deployAppFromSha(
  program: Command,
  opts: TenantHttpOptions,
  appId: string,
  cmdOpts: AppsDeployOptions,
  triggerSha: string
): Promise<void> {
  const data = await triggerDeploymentAnsweringOverage(
    opts,
    appId,
    triggerSha,
    // The hint has to name the command the operator actually ran. A
    // re-run that silently drops --force-rebuild would deploy the
    // reused image they asked to replace and look like it worked —
    // and one that drops --skip-verification would be refused by the
    // gate the operator just chose to pass.
    `nexus apps deploy ${appId} --sha ${cmdOpts.sha}` +
      `${cmdOpts.forceRebuild === true ? " --force-rebuild" : ""}` +
      `${cmdOpts.skipVerification === true ? " --skip-verification" : ""}` +
      ` --confirm-overage`,
    cmdOpts.confirmOverage === true,
    cmdOpts.forceRebuild === true,
    cmdOpts.skipVerification === true
  );
  // Nothing was created — declined, no TTY to ask, or the org's state
  // moved mid-flight. Nothing to watch, and it must not exit clean.
  // Already printed, and the exit already set to `unmeasured` — never success.
  if (data === TRIGGER_ANSWER_UNLISTED) return;
  if (data === null) {
    // `??=`, never `= 1` — a bare 1 overwrote the code the refusal's own
    // document named. `_shared/confirm-overage-interactively.ts` header.
    process.exitCode ??= EXIT_CODES.failed;
    return;
  }

  // In --json a watched run prints exactly ONE document, and it is the
  // watch outcome. Printing the trigger as well would put two documents
  // on one stream, which no JSON consumer can read. Human output still
  // shows both: there the trigger line is progress, not a parsed value.
  const watching = cmdOpts.watch === true;
  if (!watching || !isJsonMode()) printTriggeredDeployment(data, appId);

  if (watching) {
    process.exitCode = await runDeploymentWatch(program, appId, data.deployment.id);
  }
}
