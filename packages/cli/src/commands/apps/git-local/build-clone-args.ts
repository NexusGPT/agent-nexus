import { credentialHelperArgs } from "./credential-helper-args";
import type { GitCopyAddresses } from "./credential-parts";
import { copyProgressArgs, readFromCopyArgs } from "./read-from-copy-args";

interface CloneOptions {
  /** Read through a read-only copy. */
  copy?: GitCopyAddresses;
  /** Only this many of the newest commits. */
  depth?: string;
}

/** `git` argv for the clone. `credentialPath` is self-generated, never user input. */
export function buildCloneArgs(
  credentialPath: string,
  cloneUrl: string,
  directory: string,
  branch: string | undefined,
  { copy, depth }: CloneOptions = {}
): string[] {
  const args = [
    ...credentialHelperArgs(credentialPath),
    ...readFromCopyArgs(copy),
    "clone",
    ...copyProgressArgs(copy)
  ];
  if (branch) args.push("--branch", branch);
  if (depth) args.push("--depth", depth);
  args.push("--", cloneUrl, directory);
  return args;
}
