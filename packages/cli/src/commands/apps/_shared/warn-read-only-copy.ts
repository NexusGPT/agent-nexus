import { printWarning } from "../../../output";
import { namesLfsFiles } from "../git-local/names-lfs-files";

/** Say on stderr what a copy made with a pass cannot do. */
export function warnReadOnlyCopy(directory: string): void {
  const lfs =
    "Some files here are kept in Git LFS. A read-only copy has their pointers, not their contents.";
  printWarning(
    'This copy is read-only: "git push" is refused.',
    "To push, ask for the right to edit every app this project serves.",
    ...(namesLfsFiles(directory) ? [lfs] : [])
  );
}
