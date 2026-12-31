import { execFileSync } from "node:child_process";

/** The branch a checkout is on, or `null` when it is on none. */
export function readCheckedOutBranch(directory: string): string | null {
  const args = ["-C", directory, "symbolic-ref", "-q", "--short", "HEAD"];
  try {
    const out = execFileSync("git", args, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"]
    });
    return out.trim() || null;
  } catch {
    return null;
  }
}
