import { credentialHelperArgs } from "./credential-helper-args";
import type { GitCopyAddresses } from "./credential-parts";
import { copyProgressArgs, readFromCopyArgs } from "./read-from-copy-args";

/**
 * `git` argv for the pull. `--ff-only` on purpose: a Vibe git project cloned
 * locally is normally a mirror you build from, and a silent merge commit
 * created by a background `pull` is a worse outcome than a loud refusal that
 * tells you the branch diverged.
 */
export function buildPullArgs(
  credentialPath: string,
  directory: string,
  copy?: GitCopyAddresses
): string[] {
  return [
    "-C",
    directory,
    ...credentialHelperArgs(credentialPath),
    ...readFromCopyArgs(copy),
    "pull",
    "--ff-only",
    ...copyProgressArgs(copy)
  ];
}
