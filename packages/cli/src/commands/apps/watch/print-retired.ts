import { color } from "../../../output";
import type { WatchOutcome } from "./watch-outcome";

/**
 * A deployment whose app was deleted while it was still live. Nothing about it
 * failed and nothing replaced it — the app it served is gone, so it never will
 * go live, and the watch says so without blame.
 */
export function printRetired(outcome: Extract<WatchOutcome, { kind: "retired" }>): void {
  console.log(
    color.yellow("!") +
      ` v${String(outcome.deployment.versionNumber)} will never go live — its app was deleted.`
  );
}
