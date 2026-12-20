import { parseBoolFlag } from "./parse-bool-flag";
import { parseBuildSizeFlag } from "./parse-build-size-flag";
import { parseJsonFlag } from "./parse-json-flag";
import { parseShipGateFlag } from "./parse-ship-gate-flag";

/**
 * Build the PATCH body from the update flags. Only flags the caller passed
 * become body keys (undefined = leave alone, matching the backend's
 * partial-update contract). Refuses an empty change set client-side so the
 * user gets a clear message instead of the backend's 400.
 */
export function buildAppUpdateBody(cmdOpts: {
  displayName?: string;
  deployBranch?: string;
  description?: string;
  requireApprovals?: string;
  /** Already a boolean: `booleanFlag` parses it at the option, refusing anything but true/false. */
  sessionAffinity?: boolean;
  shipGate?: string;
  requireVerification?: string;
  resourceQuotas?: string;
  buildSize?: string;
  healthCheck?: string;
  confirmPrice?: boolean;
}): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  // Sent as typed, an empty string included: the server trims it, caps it and
  // stores `""` or whitespace as null, so `--display-name ""` IS the clear. A
  // client-side `if (value)` here would turn the clear into "Nothing to update",
  // and a client-side trim or cap would be a second copy of a rule the API owns.
  if (cmdOpts.displayName !== undefined) body.displayName = cmdOpts.displayName;
  if (cmdOpts.deployBranch !== undefined) body.deployBranch = cmdOpts.deployBranch;
  if (cmdOpts.description !== undefined) body.description = cmdOpts.description;
  if (cmdOpts.requireApprovals !== undefined) {
    body.requireApprovals = parseBoolFlag(cmdOpts.requireApprovals, "--require-approvals");
  }
  if (cmdOpts.sessionAffinity !== undefined) body.sessionAffinity = cmdOpts.sessionAffinity;
  // Refused HERE rather than sent for the server to resolve. The API's rule is
  // that `shipGateMode` wins, which is right for a client sending a new field
  // beside an old one it still populates — but a person typed these two flags,
  // and honouring one while dropping the other leaves the gate in a state they
  // did not choose, with a success message on top.
  if (cmdOpts.shipGate !== undefined && cmdOpts.requireVerification !== undefined) {
    throw new Error(
      "--ship-gate and --require-verification both set the same field and contradict each other. Pass --ship-gate alone (off, warn or enforce); --require-verification cannot reach warn."
    );
  }
  if (cmdOpts.shipGate !== undefined) {
    body.shipGateMode = parseShipGateFlag(cmdOpts.shipGate);
  }
  if (cmdOpts.requireVerification !== undefined) {
    body.requireVerification = parseBoolFlag(cmdOpts.requireVerification, "--require-verification");
  }
  if (cmdOpts.resourceQuotas !== undefined) {
    body.resourceQuotas = parseJsonFlag(cmdOpts.resourceQuotas, "--resource-quotas");
  }
  if (cmdOpts.buildSize !== undefined) {
    body.buildComputeSize = parseBuildSizeFlag(cmdOpts.buildSize);
  }
  if (cmdOpts.healthCheck !== undefined) {
    body.healthCheckConfig = parseJsonFlag(cmdOpts.healthCheck, "--health-check");
  }
  if (Object.keys(body).length === 0) {
    throw new Error(
      "Nothing to update. Pass at least one of --display-name, --deploy-branch, --description, --require-approvals, --session-affinity, --ship-gate, --require-verification, --resource-quotas, --build-size, --health-check."
    );
  }
  // After the emptiness check on purpose: it answers a question about a change
  // and changes nothing, so `--confirm-price` alone is still nothing to update.
  if (cmdOpts.confirmPrice === true) body.confirmPrice = true;
  return body;
}
