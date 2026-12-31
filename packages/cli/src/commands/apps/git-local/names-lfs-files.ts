import { execFileSync } from "node:child_process";

/**
 * Does a checkout keep some of its files in Git LFS? Read off its tracked
 * `.gitattributes`, at any depth, because that is where git reads it.
 */
export function namesLfsFiles(directory: string): boolean {
  const args = ["-C", directory, "grep", "-q", "-e", "filter=lfs", "--"];
  try {
    execFileSync("git", [...args, ":(glob)**/.gitattributes"], { stdio: "ignore" });
    return true;
  } catch {
    // git answers 1 for "no such line", and this only decides whether to add a note.
    return false;
  }
}
