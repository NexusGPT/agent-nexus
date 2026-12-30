import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

import { describeCensus, takeCensus } from "@nexusgpt/types";
import {
  isTestFile,
  rawDegradedReads,
  READS_CLUSTER_STATUS
} from "@nexusgpt/types-testing/vibe-cluster-health-reads";
import { describe, expect, it } from "vitest";

/**
 * EVERY TENANT-FACING READ OF A CLUSTER'S STATUS IN THE CLI DECIDES ITS HEALTH THROUGH THE
 * CONDITION, never through the raw `DEGRADED`.
 *
 * The console banner read `status === DEGRADED` and told every tenant its cluster was
 * degraded after every backend deploy, because a routine pending diff and a fault share that
 * status. The tenant contract carries `condition`, and this census holds the CLI's tenant
 * `apps` commands to it: the population is each production file under `src/commands/apps`
 * that reads a cluster's status, and a file is covered when it reads no raw `DEGRADED`
 * outside an exhaustive `Record` key.
 *
 * The detector is shared through `@nexusgpt/types-testing/vibe-cluster-health-reads`; the
 * tenant console runs the same census over its Vibe module in its own repository. It lives
 * here rather than beside the code because `packages/cli` is mirrored as a standalone
 * package, so a CLI spec may not import `@nexusgpt/types`, where the census rule is.
 */
const PACKAGE = join(__dirname, "..", "..");
const TREE = join(PACKAGE, "src", "commands", "apps");

/** A file the tree is known to hold, so a walk that resolved nothing reds instead of passing. */
const KNOWN_MEMBER = "src/commands/apps/_shared/build-app-update-body.ts";

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });

const production = walk(TREE)
  .map((file) => relative(PACKAGE, file))
  .filter((file) => /\.tsx?$/.test(file) && !isTestFile(file))
  .sort();

const read = (file: string): string => readFileSync(join(PACKAGE, file), "utf8");

describe("tenant-facing reads of a cluster's status", () => {
  it("walks the real tree, a known member included", () => {
    expect(production).toContain(KNOWN_MEMBER);
  });

  it("every file that reads a cluster's status decides its health through the condition", () => {
    const readers = production.filter((file) => READS_CLUSTER_STATUS.test(read(file)));
    const reads = new Map(readers.map((file) => [file, rawDegradedReads(file, read(file))]));
    const verdict = takeCensus(
      {
        name: "production files in the CLI's apps commands that read a cluster's status",
        source: "readdirSync walk of packages/cli/src/commands/apps",
        members: readers,
        // Observed 2026-10-02: four.
        floor: 4
      },
      readers.filter((file) => (reads.get(file) ?? []).length === 0)
    );
    const offenders = [...reads].filter(([, found]) => found.length > 0);
    expect(verdict.kind, `${describeCensus(verdict)} ${JSON.stringify(offenders)}`).toBe(
      "complete"
    );
  });

  it("the scan names a raw DEGRADED comparison as a health read", () => {
    const source =
      'import { DbEnum } from "@nexusgpt/types/core"\n' +
      "export const warn = (s: string) => s === DbEnum.VibeTenantClusterStatus.DEGRADED\n";
    expect(rawDegradedReads("planted.ts", source)).toEqual([
      "2:s === DbEnum.VibeTenantClusterStatus.DEGRADED"
    ]);
  });

  it("the scan names a string-literal DEGRADED case as a health read", () => {
    const source = 'export function f(s: string) { switch (s) { case "DEGRADED": return 1 } }\n';
    expect(rawDegradedReads("planted.ts", source)).toHaveLength(1);
  });

  it("the scan lets an exhaustive Record key on DEGRADED through — a lifecycle table", () => {
    const source =
      "const SERVING = { [DbEnum.VibeTenantClusterStatus.DEGRADED]: true }\n" +
      'const ADVICE = { DEGRADED: "x" }\n';
    expect(rawDegradedReads("planted.ts", source)).toEqual([]);
  });
});
