import { shellQuote } from "../../../util/track-list-next-page-command";

/** Each update option as the operator typed it, in the order `--help` lists them. */
const UPDATE_FLAGS = [
  ["displayName", "--display-name"],
  ["deployBranch", "--deploy-branch"],
  ["description", "--description"],
  ["requireApprovals", "--require-approvals"],
  ["sessionAffinity", "--session-affinity"],
  ["shipGate", "--ship-gate"],
  ["requireVerification", "--require-verification"],
  ["resourceQuotas", "--resource-quotas"],
  ["buildSize", "--build-size"],
  ["healthCheck", "--health-check"]
] as const;

/**
 * The `nexus apps update` line that applies this same change confirmed: every
 * flag the operator passed, each value shell-quoted so a JSON object survives a
 * paste, then `--confirm-price`. A hint that dropped a flag would apply a
 * different change from the one the price was quoted for.
 */
export function buildAppUpdateRerun(
  appId: string,
  cmdOpts: Partial<Record<(typeof UPDATE_FLAGS)[number][0], string | boolean>>
): string {
  const parts = [`nexus apps update ${appId}`];
  for (const [key, flag] of UPDATE_FLAGS) {
    const value = cmdOpts[key];
    if (value !== undefined) parts.push(`${flag} ${shellQuote(String(value))}`);
  }
  parts.push("--confirm-price");
  return parts.join(" ");
}
