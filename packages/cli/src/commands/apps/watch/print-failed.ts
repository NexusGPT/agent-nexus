import { color } from "../../../output";
import type { WatchOutcome } from "./watch-outcome";

export function printFailed(
  outcome: Extract<WatchOutcome, { kind: "failed" }>,
  appId: string
): void {
  console.log(
    color.red("✗") +
      ` v${String(outcome.deployment.versionNumber)} ${outcome.deployment.status.toLowerCase().replace("_", " ")}`
  );
  if (outcome.deployment.errorReason !== null) {
    console.log(`  ${outcome.deployment.errorReason}`);
  }
  // Two pointers, because they are two places: the command shows how the build
  // ended, and the build's own output is read in the console. No CLI command
  // prints that output, so naming one here would send the reader to a dead end.
  console.log(
    color.dim(`  How the build ended: nexus apps deployments get ${appId} ${outcome.deployment.id}`)
  );
  console.log(color.dim("  The build's output: in the console, on this deployment."));
}
