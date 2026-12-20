import type { Command } from "commander";

import { handleError } from "../../../errors";
import { buildAppUpdateBody } from "../_shared/build-app-update-body";
import { buildAppUpdateRerun } from "../_shared/build-app-update-rerun";
import { printVibeApp } from "../_shared/print-vibe-app";
import { resolveTenantOpts } from "../_shared/resolve-tenant-opts";
import { updateAppAnsweringPrice } from "../_shared/update-app-answering-price";

/** Every option `nexus apps update` declares, as commander hands them over. */
export interface AppsUpdateOptions {
  displayName?: string;
  deployBranch?: string;
  description?: string;
  requireApprovals?: string;
  sessionAffinity?: boolean;
  // Both gate writers. A field the action does not declare is a field the next
  // reader believes is unhandled, which is how `requireVerification` once went
  // missing here while `buildAppUpdateBody` read it.
  shipGate?: string;
  requireVerification?: string;
  resourceQuotas?: string;
  buildSize?: string;
  healthCheck?: string;
  confirmPrice?: boolean;
}

/**
 * `nexus apps update <appId>`: send the change, carry a bigger size's price
 * question through to an answer, and print the app only when it was applied.
 */
export async function runAppsUpdate(
  program: Command,
  appId: string,
  cmdOpts: AppsUpdateOptions
): Promise<void> {
  try {
    const body = buildAppUpdateBody(cmdOpts);
    const opts = resolveTenantOpts(program);
    const app = await updateAppAnsweringPrice(
      opts,
      appId,
      body,
      buildAppUpdateRerun(appId, cmdOpts)
    );
    if (app !== null) printVibeApp(app);
  } catch (err) {
    process.exitCode = handleError(err);
  }
}
