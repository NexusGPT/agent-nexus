import type { GitCopyAddresses } from "./credential-parts";

/**
 * The `-c` pair that makes one `git` invocation READ from the read-only address
 * while it goes on naming the repository's own:
 *
 *   -c url.<copyUrl>.insteadOf=<cloneUrl>
 *
 * So the clone records the repository's own address as `origin`, exactly like a
 * clone made with the push credential, and a person given the right to edit
 * later pulls and pushes from the same directory.
 *
 * 🚨 IT STANDS BEFORE THE SUBCOMMAND. `git clone -c key=value` is another option
 * with the same letter: it WRITES the pair into the new clone's `.git/config`,
 * and from then on every push would go to the read-only address.
 *
 * Empty for a caller who may push: git then reads the repository itself.
 */
export function readFromCopyArgs(copy: GitCopyAddresses | undefined): string[] {
  return copy ? ["-c", `url.${copy.copyUrl}.insteadOf=${copy.cloneUrl}`] : [];
}

/**
 * The output of a copy goes through this process (`run-git-with-credential.ts`),
 * and git shows its progress on its own only when it writes to a terminal.
 */
export function copyProgressArgs(copy: GitCopyAddresses | undefined): string[] {
  return copy && process.stderr.isTTY ? ["--progress"] : [];
}
