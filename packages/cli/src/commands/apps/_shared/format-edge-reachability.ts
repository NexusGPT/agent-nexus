import { color } from "../../../output";
import { formatUnlistedWord } from "./format-unlisted-word";

/**
 * `null` prints as "not checked yet", never as a tick. The probe only asks
 * about a healthy, settled deployment, so most apps are null most of the time —
 * and treating that as health is the silently-green failure the probe exists to
 * end. UNROUTED is the platform's own fault, so it says so.
 */
export function formatEdgeReachability(v: unknown): string {
  if (v === null || v === undefined) return color.dim("not checked yet");
  if (v === "UNROUTED") return color.red("running but unreachable (platform fault)");
  if (v === "ROUTED") return color.green("reachable");
  if (v === "UNAVAILABLE") return "nothing serving it yet";
  if (v === "NO_SUCH_APP") return "not published to the edge yet";
  if (v === "UNKNOWN") return color.dim("last check was inconclusive");
  return formatUnlistedWord(String(v), "verdict");
}
