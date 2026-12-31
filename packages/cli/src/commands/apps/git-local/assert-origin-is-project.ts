import { execFileSync } from "node:child_process";

import { OriginIsNotProjectError } from "./git-errors";

/**
 * Refuse a read-only `pull` in a clone whose `origin` is not this project.
 *
 * The pass opens the read-only address alone, and git is sent there only when
 * `origin` is spelled exactly as the project's own address
 * (`read-from-copy-args.ts`). For any other `origin` git would ask that host
 * for the code with no credential, and fail without naming the cause.
 */
export function assertOriginIsProject(directory: string, cloneUrl: string): void {
  const origin = readOrigin(directory);
  if (origin !== cloneUrl) throw new OriginIsNotProjectError(directory, origin, cloneUrl);
}

/**
 * `origin` as it is WRITTEN, which is what git's own rewrite compares. `git
 * remote get-url` answers the address after the user's `insteadOf` settings, so
 * it can name another one. With several addresses a pull reads the first.
 */
function readOrigin(directory: string): string | null {
  const args = ["-C", directory, "config", "--get-all", "remote.origin.url"];
  try {
    const out = execFileSync("git", args, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"]
    });
    return out.split(/\r?\n/)[0] || null;
  } catch {
    return null;
  }
}
