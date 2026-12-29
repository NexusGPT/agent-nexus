import { InvalidArgumentError } from "commander";

/** The shortest wait between two polls, whatever the caller asks for. */
export const MIN_POLL_INTERVAL_MS = 500;

/**
 * Parse `--interval <ms>`. A shorter wait than the floor is the floor, zero included, as each
 * command's help says. A value that is no number of milliseconds is refused at parse time, so a
 * typo fails instead of polling at a rate nobody asked for.
 */
export function parsePollInterval(raw: string): number {
  const parsed = raw.trim() === "" ? Number.NaN : Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new InvalidArgumentError("--interval must be a number of milliseconds, 0 or more.");
  }
  return Math.max(MIN_POLL_INTERVAL_MS, parsed);
}
