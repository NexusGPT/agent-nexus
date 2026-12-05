import fs from "node:fs";
import path from "node:path";

/**
 * WHICH FILES THIS SCAN READS — and why it keeps its own walker.
 *
 * ⚠️ THREE SHIPPED MODULES ENUMERATE `src/`, NOT TWO, AND BOTH DISAGREEMENTS
 * BETWEEN THEM ARE DELIBERATE. This file keeps its OWN `sourceFiles`; the
 * others are `util/scan-program.ts`'s `scanSourceFiles` and
 * `json-error-document/json-error-document.enumerate.ts`'s own `sourceFiles`.
 * 🔴 SCOPED TO SHIPPED MODULES ON PURPOSE — a bare census of things that walk
 * this tree answers much larger, because most `*.test.ts` gates here carry a
 * private walker of their own. Those are each one gate's own population and
 * belong to nothing in this family; reading their number as this one is how
 * "three" becomes a false fact. The census that separates them, and the only
 * honest way to re-derive either, is the grep below over non-spec paths.
 * Two filter differences produce the three populations:
 *
 *   · `*.generated.ts` — the two AST scans drop it, `scanSourceFiles` keeps it.
 *     This scan and `json-error-document`'s read CONTROL FLOW, and a generated
 *     module here is bundled skill markdown embedded as string literals, so
 *     there is no control flow in it to read. `scanSourceFiles` is the ROOT LIST
 *     for a `ts.Program` whose consumers ask the CHECKER a question, and its own
 *     header argues at length that excluding a file from that list is the unsafe
 *     side — so the same name is correctly in one population and out of the other.
 *   · `json-error-document.*` — only that scan drops it, and the prefix is
 *     load-bearing rather than decorative. Its own document
 *     (`json-error-document.static-scan.ts`) owns why: the rule describes the
 *     defect in prose and in fixtures and would otherwise report itself.
 *
 * So convergence onto one enumerator would DELETE a deliberate exclusion. Three
 * populations here are three questions, not duplication.
 *
 * 🔴 NO FILE COUNTS ARE WRITTEN HERE. They moved under the sentence that used to
 * quote them — a pinned pair read as measured long after it stopped being — and
 * they move again with every file anyone lands. Ask the three shipped predicates
 * instead, which is also the only reading that cannot restate them wrongly:
 *
 *     pnpm --filter @agent-nexus/cli exec tsx -e '
 *       const r = "src";
 *       const a = require("./src/util/scan-program").scanSourceFiles(r).length;
 *       const b = require("./src/commands/json-shape/enumerate").sourceFiles(r).length;
 *       const c = require("./src/commands/json-error-document/json-error-document.enumerate")
 *         .sourceFiles(r).length;
 *       console.log(a, b, c);'
 *
 * And the census of which modules those three ARE, from a product worktree. The
 * pathspec exclusion is the whole point: drop it and the answer is every gate's
 * private walker as well, which is the larger number this note is scoped against
 * — so run it both ways and expect them to DIFFER.
 *
 *     git grep -lE '^(export )?function (sourceFiles|isScannable|scanSourceFiles)' \
 *       -- 'packages/cli/src' ':!*.test.ts'
 *
 * Both AST scans admit `.d.ts` and so does `scanSourceFiles`, and `src/` holds
 * none — so the `.d.ts` difference a reader expects to matter is unobservable,
 * and the one that does is `*.generated.ts`.
 */

/** A file this scan does not read. */
export function isScannable(file: string): boolean {
  const base = path.basename(file);
  return base.endsWith(".ts") && !base.endsWith(".test.ts") && !base.endsWith(".generated.ts");
}

export function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return isScannable(full) ? [full] : [];
  });
}
