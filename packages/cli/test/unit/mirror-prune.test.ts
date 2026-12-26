/**
 * The public mirror's tree equals exactly what the sync declares, so a path dropped from a
 * declaration is DELETED from `NexusGPT/agent-nexus` on the next sync.
 *
 * Without the prune, the sync replaces the declared package directories, copies the declared
 * root paths, and looks at nothing else — so a root path dropped from `MIRROR_ROOT_PATHS`, or a
 * package dropped from `MIRROR_PACKAGES`, stays published for ever. Every arm below that asserts
 * a deletion is red against that behaviour: a planner returning no prune list, a runner that
 * deletes nothing, or a workflow that never calls it. `scripts/_lib/mirror-prune.mjs` owns the
 * rule; `scripts/prune-mirror.mjs` is what the sync runs.
 */
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import {
  MIRROR_OWN_PATHS_KEY,
  parseMirrorOwnPaths,
  planMirrorPrune,
  pruneMirror,
  readMirrorOwnPaths
} from "../../../../scripts/_lib/mirror-prune.mjs";
import {
  readMirroredPackageDirs,
  readMirroredRootPaths,
  readMirroredSupportPackageDirs
} from "../../../../scripts/no-install/config/lib/mirror-manifests.mjs";
import { executedShell, stepNamed, syncSteps, WORKFLOW_PATH } from "./support/mirror-sync";

const DECLARED = {
  packageDirs: ["cli", "sdk", "support"],
  rootPaths: ["scripts/kept.mjs", "packages/config/lib/kept.mjs"],
  ownPaths: [".github", "README.md", "LICENSE"]
} as const;

describe("planMirrorPrune deletes exactly what no declaration covers", () => {
  const files = [
    // Kept — each by a different rule.
    "packages/cli/package.json",
    "packages/support/src/index.ts",
    "scripts/kept.mjs",
    "packages/config/lib/kept.mjs",
    "pnpm-lock.yaml",
    ".github/workflows/release-cli.yml",
    "README.md",
    "LICENSE",
    // Pruned — each a distinct way to be undeclared.
    "packages/config/lib/strip-comments-old.mjs", // a root path dropped from its list
    "packages/dropped/package.json", // a package dropped from its list
    "packages/cli-old/index.js", // a prefix of a declared package, not the package
    "scripts/kept.mjs.bak", // a prefix of a declared root path, not the path
    ".github-extra/x.yml", // a prefix of an own directory, not beneath it
    "packages/config/lib/other.mjs" // a sibling of a declared root path
  ];
  const plan = planMirrorPrune({ files, ...DECLARED });

  it("prunes every undeclared file and nothing else", () => {
    expect(plan.prune).toEqual(
      [
        "packages/config/lib/strip-comments-old.mjs",
        "packages/dropped/package.json",
        "packages/cli-old/index.js",
        "scripts/kept.mjs.bak",
        ".github-extra/x.yml",
        "packages/config/lib/other.mjs"
      ].sort()
    );
    expect(plan.missingOwnPaths).toEqual([]);
  });

  it("reports a declared own-path the mirror does not hold", () => {
    const misspelt = planMirrorPrune({ files, ...DECLARED, ownPaths: ["READM.md", ".github"] });
    expect(misspelt.missingOwnPaths).toEqual(["READM.md"]);
    // CONTROL — the misspelling is exactly what would have pruned the real file.
    expect(misspelt.prune).toContain("README.md");
  });
});

describe("pruneMirror acts on a mirror on disk", () => {
  let root = "";
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  const plant = (files: readonly string[]): void => {
    root = mkdtempSync(join(tmpdir(), "mirror-prune-"));
    for (const file of files) {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      writeFileSync(join(root, file), file);
    }
  };

  it("deletes the stale file, keeps the declared ones, and never reads .git", () => {
    plant([
      ".git/HEAD",
      "README.md",
      ".github/CODEOWNERS",
      "LICENSE",
      "scripts/kept.mjs",
      "scripts/_lib/stale.mjs"
    ]);
    const plan = pruneMirror({ mirrorRoot: root, ...DECLARED });
    expect(plan.prune).toEqual(["scripts/_lib/stale.mjs"]);
    expect(existsSync(join(root, "scripts/_lib/stale.mjs"))).toBe(false);
    // CONTROLS — the survivors are still there, so the deletion above was selective.
    for (const kept of [
      ".git/HEAD",
      "README.md",
      ".github/CODEOWNERS",
      "LICENSE",
      "scripts/kept.mjs"
    ]) {
      expect(existsSync(join(root, kept)), kept).toBe(true);
    }
  });

  it("deletes NOTHING when a declared own-path is missing", () => {
    plant(["README.md", ".github/CODEOWNERS", "scripts/_lib/stale.mjs"]);
    const plan = pruneMirror({ mirrorRoot: root, ...DECLARED });
    expect(plan.missingOwnPaths).toEqual(["LICENSE"]);
    expect(existsSync(join(root, "scripts/_lib/stale.mjs"))).toBe(true);
  });
});

describe("MIRROR_OWN_PATHS is readable, and refuses what would disarm or misdirect the prune", () => {
  it("reads the live declaration", () => {
    expect(readMirrorOwnPaths(WORKFLOW_PATH)).toContain("LICENSE");
  });

  it.each([
    ["absent", 'OTHER: "x"\n', /Could not find/],
    ["empty", `  ${MIRROR_OWN_PATHS_KEY}: ""\n`, /declared but empty/],
    ["'.'", `  ${MIRROR_OWN_PATHS_KEY}: ". README.md"\n`, /not a plain relative path/],
    ["absolute", `  ${MIRROR_OWN_PATHS_KEY}: "/etc"\n`, /not a plain relative path/],
    ["climbing", `  ${MIRROR_OWN_PATHS_KEY}: "a/../b"\n`, /not a plain relative path/],
    ["trailing slash", `  ${MIRROR_OWN_PATHS_KEY}: ".github/"\n`, /not a plain relative path/]
  ])("refuses an %s declaration", (_label: string, source: string, message: RegExp) => {
    expect(() => parseMirrorOwnPaths(source)).toThrow(message);
  });

  // The live lists must not overlap: an own-path that is also synced would be overwritten by
  // the sync while the prune treated it as the mirror's — two owners for one file.
  it("names no path the sync itself writes", () => {
    const own = readMirrorOwnPaths(WORKFLOW_PATH);
    const synced = [
      ...readMirroredRootPaths(WORKFLOW_PATH),
      ...[
        ...readMirroredPackageDirs(WORKFLOW_PATH),
        ...readMirroredSupportPackageDirs(WORKFLOW_PATH)
      ].map((dir) => `packages/${dir}`),
      "pnpm-lock.yaml"
    ];
    // CONTROL — the population is the real lists, not an empty read.
    expect(synced.length).toBeGreaterThan(3);
    expect(
      synced.filter((path) => own.some((o) => path === o || path.startsWith(`${o}/`)))
    ).toEqual([]);
  });
});

describe("the sync workflow runs the prune and commits its deletions", () => {
  const steps = syncSteps();
  const prune = stepNamed(steps, "Prune what no declaration covers");
  const at = (name: string): number => steps.indexOf(stepNamed(steps, name));

  it("calls the pruner with every live list, in the step's executed shell", () => {
    const shell = executedShell(prune);
    expect(shell).toContain("node source/scripts/prune-mirror.mjs");
    for (const flag of [
      "--mirror-root mirror",
      '--mirrored "${MIRROR_PACKAGES}"',
      '--support "${MIRROR_SUPPORT_PACKAGES}"',
      '--mirrored-root-paths "${MIRROR_ROOT_PATHS}"',
      '--own-paths "${MIRROR_OWN_PATHS}"'
    ]) {
      expect(shell).toContain(flag);
    }
    // CONTROL — the read is the step, so a later step's command is not in it.
    expect(shell).not.toContain("pnpm install --lockfile-only");
  });

  it("refuses a step name that is not there, rather than answering with nothing", () => {
    expect(() => stepNamed(steps, "Prune what no declaration covers (renamed)")).toThrow(/is gone/);
  });

  it("prunes after both copies and before the commit", () => {
    const pruneAt = steps.indexOf(prune);
    expect(pruneAt).toBeGreaterThan(at("Sync packages into mirror"));
    expect(pruneAt).toBeGreaterThan(at("Copy the repo-root paths the mirrored builds read"));
    expect(pruneAt).toBeLessThan(at("Commit synced packages"));
  });

  // A deletion outside the explicitly added paths is never staged without this, so the
  // prune would run, print, and change nothing on the mirror.
  it("stages tracked deletions in the commit step", () => {
    expect(executedShell(stepNamed(steps, "Commit synced packages"))).toMatch(
      /^\s*git add -u\s*$/m
    );
  });
});
