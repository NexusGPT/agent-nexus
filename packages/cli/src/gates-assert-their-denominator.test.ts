import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import {
  offendingSites,
  refusedSites,
  SCAN_BUDGET_MS,
  scanGates
} from "@nexusgpt/types-testing/denominator-gate";
import {
  isGate,
  judgedClaims,
  profileGate,
  type SourceLayout
} from "@nexusgpt/types-testing/gate-population";
import { listWorkingTreeFiles, REPO_ROOT } from "@nexusgpt/types-testing/tracked-files";
import { describe, expect, it } from "vitest";

/**
 * EVERY GATE IN THIS REPOSITORY ASSERTS ITS OWN DENOMINATOR — every package, not only the CLI.
 *
 * A gate is a spec that DISCOVERS a population (lists files, spawns git, reads a
 * directory) and then claims something about all of it — most often that the
 * offenders are `toEqual([])`. That claim passes just as well over a population that
 * came back empty because the listing broke, so each such claim must sit beside a
 * floor over the same population: a count, or a file it must contain.
 *
 * The engine is `@nexusgpt/types-testing/denominator-gate`, shared with every
 * NexusGPT repository; its own tests carry the detector's fixtures. What is this
 * repository's is the LISTING and the LAYOUT below, and the arms that prove the scan
 * read this tree. It lives in the CLI's suite because `pr-checks.yml` runs every
 * package's tests on every pull request, and the CLI's is the widest.
 */

const SELF = "packages/cli/src/gates-assert-their-denominator.test.ts";
const SPEC = /\.(spec|test)\.(ts|tsx|mts|cts)$/;

/** Gates read by hand, one per package that holds one: the listing must reach each and the detector must call it a gate. */
const KNOWN_GATES = [
  "packages/cli/src/base-url-precedence-is-one-rule.test.ts",
  "packages/sdk/scripts/workspace-imports-stay-aliased.test.ts"
];

/**
 * The CLI's and the SDK's vitest configs alias every `@agent-nexus/<name>/<subpath>` they import
 * onto the workspace package's source (`vitest.aliases.ts`, over
 * `@nexusgpt/config/lib/source-aliases.cjs`), so a scan must follow those imports into
 * `packages/<name>/src` the way the runner does, or a helper's population stops at the package name.
 */
const SOURCE_LAYOUT: SourceLayout = {
  sourceResolvedImporters: ["packages/cli/", "packages/sdk/"],
  workspaceScope: "@agent-nexus/"
};

const run = async () => {
  const specFiles = listWorkingTreeFiles({
    trees: ["packages"],
    knownMembers: { packages: [SELF, ...KNOWN_GATES] },
    keep: (path) => SPEC.test(path)
  });
  return {
    specFiles,
    ...(await scanGates({ repoRoot: REPO_ROOT, specFiles, layout: SOURCE_LAYOUT }))
  };
};
let cached: ReturnType<typeof run> | undefined;
/** One scan per file, from a test body: `scanGates` says why never at module scope. */
const scan = (): ReturnType<typeof run> => (cached ??= run());

describe("every gate asserts its own denominator", () => {
  it(
    "reads every spec in the repository, and profiles each one (control)",
    async () => {
      const { specFiles, profiles } = await scan();
      expect(specFiles).toContain(SELF);
      expect(specFiles.length).toBeGreaterThan(400);
      expect(profiles.map((p) => p.path).sort()).toEqual([...specFiles].sort());
    },
    SCAN_BUDGET_MS
  );

  it(
    "classifies the gates this repository is known to hold (control)",
    async () => {
      const { gates } = await scan();
      expect(gates.map((g) => g.path)).toEqual(expect.arrayContaining(KNOWN_GATES));
      // The verdict's own denominator: claims that reached the judgement. Zero would make
      // the empty offender list below mean the judgement is off, not the tree clean.
      expect(gates.flatMap(judgedClaims).length).toBeGreaterThan(40);
    },
    SCAN_BUDGET_MS
  );

  it(
    "no gate claims a clean sweep without saying how much it swept",
    async () => {
      const { gates } = await scan();

      // The plant: this file's own source at a real path, with ONE unfloored discovered
      // sweep appended, through the SAME selection the verdict reads. It must be named.
      const planted = profileGate(
        "packages/cli/src/planted-offender.test.ts",
        readFileSync(resolve(REPO_ROOT, SELF), "utf8") +
          `\nit("planted", () => { expect(readdirSync(PLANTED).filter(bad)).toEqual([]) })\n`
      );
      expect(isGate(planted)).toBe(true);
      expect(
        offendingSites([planted]).map(({ claim }) => `${claim.matcher}(${claim.argument})`)
      ).toEqual(["toEqual([])"]);

      expect(
        offendingSites(gates).map(
          ({ profile, claim }) =>
            `${profile.path}:${claim.line} ${claim.negated ? "not." : ""}${claim.matcher}(${claim.argument})`
        ),
        "each named claim sweeps a discovered population with no floor beside it: add a count " +
          "(`expect(found.length).toBeGreaterThan(n)`) or a member it must hold " +
          "(`expect(found).toContain(<a path you know is there>)`), over the SAME call"
      ).toEqual([]);
    },
    SCAN_BUDGET_MS
  );

  it(
    "no claim rests on an import the scan could not read",
    async () => {
      const { profiles } = await scan();
      expect(refusedSites(profiles)).toEqual([]);
    },
    SCAN_BUDGET_MS
  );
});
