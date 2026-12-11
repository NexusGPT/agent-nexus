import { color } from "../../../output";
import type { WatchOutcome } from "./watch-outcome";

/**
 * A deployment parked because its app was archived. It went healthy first, so
 * "never went live" would be false, and nothing failed: it stopped because
 * somebody archived the app, and unarchiving the app is what starts it again.
 */
export function printArchived(outcome: Extract<WatchOutcome, { kind: "archived" }>): void {
  console.log(
    color.yellow("!") +
      ` v${String(outcome.deployment.versionNumber)} is not being served — its app was archived. Unarchive the app to serve it again.`
  );
}
