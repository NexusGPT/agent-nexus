/**
 * The pull-request half of the mirror-manifest rule.
 *
 * `mirror-public-packages.yml` is the one place this repository's workspace and the public
 * mirror's workspace are compared, and it runs on `main` after merge. A `workspace:*`
 * dependency on a package the mirror does not carry is correct here and unresolvable there,
 * and a build that reads a repo-root file the mirror does not carry dies there too — in a
 * repository whose red runs notify nobody here. This spec makes that comparison at PR time:
 * `pr-checks.yml` runs every package's `test` on every pull request, with no path filter, so it
 * fires on the PR that edits `packages/sdk` alone, or `MIRROR_PACKAGES` alone.
 *
 * It imports `scripts/no-install/config/lib/mirror-manifests.mjs`, the module the sync's
 * `scripts/rewrite-mirror-manifests.mjs` applies, so the thing asserted here is the same thing
 * applied there.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, posix } from "node:path";

import { readPublishedPackages } from "@nexusgpt/config/lib/published-packages.mjs";
import { stripComments } from "@nexusgpt/config/lib/strip-comments.mjs";
import { eachOrRefuse, emptyTableIsExpected } from "@nexusgpt/types-testing/each-or-refuse";
import { parseWorkflow } from "@nexusgpt/types-testing/workflow-steps";
import { describe, expect, it } from "vitest";

import {
  privateScopes,
  withPrivateScopes
} from "../../../../scripts/_lib/mirror-private-scopes.mjs";
import {
  readWorkspaceBins,
  rewriteStrippedBins
} from "../../../../scripts/_lib/mirror-stripped-bins.mjs";
import {
  applyStrip,
  classifyManifest,
  classifyScriptReach,
  classifyStrippedImports,
  CONSUMER_DEPENDENCY_FIELDS,
  DEV_DEPENDENCY_FIELD,
  escapingScriptPaths,
  inertSourcesManifestOf,
  MIRROR_SUPPORT_PACKAGES_KEY,
  MIRROR_WORKFLOW_PATH,
  readInertSources,
  readMirroredPackageDirs,
  readMirroredRootPaths,
  readMirroredSupportPackageDirs
} from "../../../../scripts/no-install/config/lib/mirror-manifests.mjs";
import {
  executedShell,
  INSTALLED_CONFIG,
  mirroredRootSource,
  REPO_ROOT,
  stepNamed,
  syncSteps,
  WORKFLOW_PATH,
  workflowText
} from "./support/mirror-sync";

type DependencyMap = Record<string, string>;
type Manifest = {
  name?: string;
  private?: boolean;
  publishConfig?: { registry?: string };
  scripts?: Record<string, string>;
} & Partial<Record<string, unknown>>;

const mirroredDirs = readMirroredPackageDirs(WORKFLOW_PATH);
const mirroredRootPaths = readMirroredRootPaths(WORKFLOW_PATH);

/**
 * Every module a declared root path loads by a RELATIVE specifier, as the mirror path it would
 * need. The copy step carries only the paths MIRROR_ROOT_PATHS names, so a relative import it
 * omits is a MODULE_NOT_FOUND in the mirror's build. Comments are stripped first, so a specifier
 * quoted in prose is not an edge.
 */
function relativeImportsOf(entry: string): string[] {
  const code = stripComments(readFileSync(mirroredRootSource(entry), "utf8"));
  const specifiers = code.matchAll(/\b(?:from|import)\s*\(?\s*["'](\.\.?\/[^"']+)["']/g);
  return [...specifiers].map((m) => posix.normalize(posix.join(posix.dirname(entry), m[1] ?? "")));
}
// SUPPORT packages are in the mirror's workspace too, so a `workspace:*` naming one resolves
// there and must be neither stripped nor fatal. Leaving them out would model a mirror that is
// not the one the sync builds.
const supportDirs = readMirroredSupportPackageDirs(WORKFLOW_PATH);

const manifestFor = (dir: string): Manifest =>
  JSON.parse(readFileSync(join(REPO_ROOT, "packages", dir, "package.json"), "utf8")) as Manifest;

const mirroredPackageNames = new Set<string>(
  [...mirroredDirs, ...supportDirs].map((dir) => manifestFor(dir).name as string)
);
const ALL_DEPENDENCY_FIELDS: string[] = [...CONSUMER_DEPENDENCY_FIELDS, DEV_DEPENDENCY_FIELD];

/** As the sync reads them: the workspace, plus the unpacked @nexusgpt/config it names with `--installed`. */
const workspaceBins = readWorkspaceBins(REPO_ROOT, [INSTALLED_CONFIG]);
const scopes = privateScopes(REPO_ROOT);

const verdictFor = (manifest: Manifest) =>
  withPrivateScopes(manifest, classifyManifest(manifest, mirroredPackageNames), scopes);

/**
 * The manifest as the sync leaves it for the reach check: every call to a bin of a stripped
 * dependency rewritten to `node <path>`, exactly as `scripts/rewrite-mirror-manifests.mjs` does
 * before it classifies a reach.
 */
function mirroredManifest(dir: string): Manifest {
  const manifest = manifestFor(dir);
  const { strip } = verdictFor(manifest);
  return rewriteStrippedBins({ manifest, packageDir: dir, strip, workspaceBins }).manifest;
}

/** Every `.ts` file under `packages/<dir>/src`, relative to the PACKAGE root. */
function sourceFilesFor(dir: string): string[] {
  const walk = (absolute: string, prefix: string): string[] =>
    readdirSync(absolute, { withFileTypes: true }).flatMap((entry) => {
      if (entry.isDirectory()) {
        return entry.name === "node_modules" || entry.name === "dist"
          ? []
          : walk(join(absolute, entry.name), `${prefix}${entry.name}/`);
      }
      return entry.name.endsWith(".ts") ? [`${prefix}${entry.name}`] : [];
    });
  return walk(join(REPO_ROOT, "packages", dir, "src"), "src/");
}

describe("MIRROR_PACKAGES is readable, and the reader can fail", () => {
  // The control. Every assertion below is derived from this list, so a parser that quietly
  // returned nothing would make the whole file vacuous while staying green.
  it("finds the live declaration", () => {
    expect(mirroredDirs).toContain("cli");
    expect(mirroredDirs).toContain("sdk");
  });

  it("resolves every listed directory to a real, uniquely named package", () => {
    // A directory whose manifest has no name, or two directories declaring the SAME name, both
    // collapse the Set and are caught here rather than surfacing as a mystery strip in a sync.
    expect(mirroredPackageNames.size).toBe(mirroredDirs.length + supportDirs.length);
    for (const name of mirroredPackageNames) expect(name).toMatch(/^@?[\w.-]+(\/[\w.-]+)?$/);
  });
});

describe.each(eachOrRefuse(mirroredDirs, "mirroredDirs, parsed out of the mirror workflow"))(
  "packages/%s is publishable from the mirror",
  (dir) => {
    const manifest = manifestFor(dir);
    const { strip, fatal } = verdictFor(manifest);

    // THE GATE. `dependencies`, `peerDependencies` and `optionalDependencies` are installed by
    // whoever installs the tarball, so a specifier the mirror cannot resolve is a shipped break,
    // not something the sync step may rewrite away.
    it("declares no consumer-facing dependency the mirror workspace cannot resolve", () => {
      expect(fatal).toEqual([]);
    });

    // The property: after the sync's rewrite nothing outside the registry is left except
    // workspace references the mirror itself satisfies — what `pnpm install --lockfile-only`
    // needs to be true, stated directly.
    it("resolves entirely from npm plus mirrored packages once stripped", () => {
      const rewritten = applyStrip(manifest, strip) as Record<string, DependencyMap | undefined>;
      const unresolvable: string[] = [];
      for (const field of ALL_DEPENDENCY_FIELDS) {
        for (const [name, spec] of Object.entries(rewritten[field] ?? {})) {
          // A range in a scope only GitHub Packages serves is not on npm, so the mirror cannot
          // install it: it counts as unresolvable, never as a registry spec.
          const isRegistrySpec =
            !/^(workspace|catalog|link|file|portal):/.test(spec) && !scopes.has(name.split("/")[0]);
          if (isRegistrySpec || (spec.startsWith("workspace:") && mirroredPackageNames.has(name))) {
            continue;
          }
          unresolvable.push(`${field} ${name}@${spec}`);
        }
      }
      expect(unresolvable).toEqual([]);
    });

    // A manifest that resolves is not a package that builds. The reach is DERIVED from this
    // manifest and the carried set is DECLARED in the workflow, so this cannot be satisfied by
    // computing its own expectation.
    it("reads no repo-root path at publish time that the mirror does not carry", () => {
      const { unmirrored } = classifyScriptReach({
        manifest: mirroredManifest(dir),
        packageDir: dir,
        mirroredRootPaths
      });
      expect(unmirrored.map((r) => `scripts.${r.script} -> ${r.path}`)).toEqual([]);
    });

    // A manifest that resolves is not a BUNDLE that builds. Stripping an unmirrored
    // devDependency is safe only while nothing the published bundle reaches imports it; the
    // strip would make the mirror's install succeed and its tsup build fail with `Could not
    // resolve`, and npm would simply never receive the release.
    it("has no stripped dependency that a shipped module imports", () => {
      const sources = sourceFilesFor(dir);
      // THE FLOOR over the DISCOVERED population: the assertion below is an empty-array check,
      // so a walk that resolved nothing would satisfy it. `src/index.ts` is tsup's entrypoint,
      // so reaching it proves the walk is rooted where the bundle starts.
      expect(sources).toContain("src/index.ts");

      const offenders = classifyStrippedImports({
        strip,
        packageDir: dir,
        listSourceFiles: () => sources,
        readSourceFile: (relativePath: string) =>
          readFileSync(join(REPO_ROOT, "packages", dir, relativePath), "utf8"),
        inertSources: readInertSources(inertSourcesManifestOf(join(REPO_ROOT, "packages", dir)))
      });
      expect(offenders.map((o) => `${o.name} <- ${o.importers.join(", ")}`)).toEqual([]);
    });
  }
);

describe("MIRROR_ROOT_PATHS is readable, and the reader can fail", () => {
  it("finds the live declaration", () => {
    expect(mirroredRootPaths).toContain("packages/config/scripts/assert-declarations.mjs");
    expect(mirroredRootPaths).toContain("packages/config/scripts/assert-published-imports.mjs");
  });

  // The floor under the import arm below: it asserts an EMPTY difference, which a reader that
  // found no import at all would satisfy.
  it("reads the relative imports of a declared root path", () => {
    expect(relativeImportsOf("packages/config/scripts/assert-published-imports.mjs")).toContain(
      "packages/config/lib/is-entrypoint.mjs"
    );
  });
});

describe("the publish-time reach deriver fires in every direction", () => {
  // ANTI-VACUITY: a deriver that silently matched nothing would make the per-package gate above
  // pass over every possible manifest.
  it("finds at least one live reach across the mirrored packages", () => {
    const live = mirroredDirs.flatMap((dir) =>
      escapingScriptPaths(mirroredManifest(dir), dir).map((r) => `${dir}: ${r.path}`)
    );
    // Reached through `@nexusgpt/config`'s bin, which the sync rewrites to a path — so this
    // entry also proves the rewrite fires on the live tree.
    expect(live).toContain("sdk: packages/config/scripts/assert-declarations.mjs");
  });

  // `pnpm run build` is not one script: npm runs prebuild, build, postbuild, and each may chain.
  it.each([
    ["a pre hook", { prebuild: "node ../../scripts/x.mjs", build: "tsup" }],
    ["a post hook", { build: "tsup", postbuild: "node ../../scripts/x.mjs" }],
    ["a chained pnpm run", { build: "pnpm run emit", emit: "node ../../scripts/x.mjs" }],
    ["prepublishOnly", { prepublishOnly: "node ../../scripts/x.mjs" }],
    ["prepack", { prepack: "node ../../scripts/x.mjs" }],
    ["prepare", { prepare: "node ../../scripts/x.mjs" }]
  ])("follows %s", (_label, scripts) => {
    expect(escapingScriptPaths({ scripts }, "sdk").map((r) => r.path)).toContain("scripts/x.mjs");
  });

  // A script reached twice is ONE reach: the gate prints a line per reach.
  it.each([
    [
      "two entries calling one script",
      { build: "pnpm run emit", prepack: "pnpm run emit", emit: "node ../../scripts/x.mjs" },
      "emit"
    ],
    [
      "one body naming the path twice",
      { build: "node ../../scripts/x.mjs && node ../../scripts/x.mjs" },
      "build"
    ],
    [
      "two spellings of one path",
      { build: "node ../../scripts/x.mjs && node ../../scripts/./x.mjs" },
      "build"
    ]
  ])("reports %s once", (_label, scripts, script) => {
    const reaches = escapingScriptPaths({ scripts }, "sdk");
    expect(reaches.map((r) => `${r.script}: ${r.path}`)).toEqual([`${script}: scripts/x.mjs`]);
  });

  // `path` is compared against the declared set by exact string, so a token spelled with an
  // empty or `.` segment must collapse to the declared spelling.
  it.each([
    ["a `.` segment", "../../scripts/./x.mjs"],
    ["an empty segment", "../../scripts//x.mjs"],
    ["a `..` segment", "../../scripts/../scripts/x.mjs"]
  ])("normalises %s", (_label, token) => {
    const reaches = escapingScriptPaths({ scripts: { build: `node ${token}` } }, "sdk");
    expect(reaches.map((r) => r.path)).toEqual(["scripts/x.mjs"]);
  });
});

describe("the gate's carry rule and the sync's copier cannot drift apart", () => {
  const steps = syncSteps();
  const COPY_STEP = "Copy the repo-root paths the mirrored builds read";
  const copy = stepNamed(steps, COPY_STEP);
  const copyShell = executedShell(copy);

  // The controls. Every arm below reads this step's executed shell, so a read of the wrong step
  // would make them true over the wrong population.
  it("finds the copy step, and reads only it", () => {
    expect(copyShell).toContain("MIRROR_ROOT_PATHS");
    const later = steps.slice(steps.indexOf(copy) + 1);
    expect(
      later.some(({ step }) => (step.run ?? "").includes("pnpm install --lockfile-only"))
    ).toBe(true);
    expect(copyShell).not.toContain("pnpm install --lockfile-only");
  });

  it("refuses a step name that is not there, rather than answering with nothing", () => {
    expect(() => stepNamed(steps, `${COPY_STEP} (renamed)`)).toThrow(/is gone/);
  });

  // THE LOCK. `classifyScriptReach` matches a declared path EXACTLY, which is only correct while
  // the sync carries exactly that path. Teach the copier `cp -R` and the classifier is wrong in
  // the other direction. Neither side can move alone without this going red.
  it("copies with a non-recursive cp, which is what the exact match is matched to", () => {
    // Every entry is copied from `${src}`: the repository's own file under `source/`, or a
    // `packages/config/…` entry from the pinned `@nexusgpt/config` the job unpacked.
    expect(copyShell).toMatch(/\*\)\s*src="source\/\$\{p\}"/);
    expect(copyShell).toMatch(/packages\/config\/\*\)\s*src="\$\{NEXUS_CONFIG_DIR\}\//);
    expect(copyShell).toMatch(/\bcp\s+"\$\{src\}"\s+"mirror\//);
    expect(copyShell).not.toMatch(/\bcp\s+-[a-zA-Z]*[Rr]/);
  });

  // The sync refuses a non-file itself rather than relying on `cp` to fail, so the two ends give
  // the same answer for the same reason.
  it("refuses a declared path that exists and is not a regular file", () => {
    expect(copyShell).toMatch(/\[\s*!\s*-f\s+"\$\{src\}"/);
    expect(copyShell).toContain("not a regular");
  });
});

describe.each(
  emptyTableIsExpected(
    mirroredRootPaths,
    "MIRROR_ROOT_PATHS is legitimately empty when no mirrored package's publish-time build " +
      "reaches outside its own directory; the live-declaration arm above pins the current " +
      "entries, so an accidental emptying is caught there rather than here."
  )
)("the declared root path %s", (p) => {
  // A directory here passes every reach assertion above by covering nothing, and then kills
  // the sync on `main`.
  it("is a regular file the sync can carry", () => {
    const target = mirroredRootSource(p);
    expect(existsSync(target), target).toBe(true);
    expect(statSync(target).isFile()).toBe(true);
  });

  it("names every module it imports by a relative path", () => {
    expect(relativeImportsOf(p).filter((q) => !mirroredRootPaths.includes(q))).toEqual([]);
  });
});

// The `sync` arm of `concurrency.group` and the `mirror` job's own `if:` are ONE CONTRACT — a
// run belongs in the `sync` group exactly when the job that mutates the mirror can run.
// `cancel-in-progress: false` keeps ONE pending run per group and evicts it when a newer one
// arrives, so a non-syncing run (a scheduled reconciliation, an alert drill) in the sync group
// can cancel a queued `main` publish. Concurrency is evaluated at the RUN level, before the
// job's `if:` refuses anything, so the grouping is the only thing that can prevent it.
describe("the concurrency group and the sync job's own condition cannot drift apart", () => {
  const parsed = parseWorkflow(workflowText(), MIRROR_WORKFLOW_PATH) as {
    concurrency?: { group?: unknown; "cancel-in-progress"?: unknown };
    jobs: Record<string, { if?: string }>;
  };
  const group = typeof parsed.concurrency?.group === "string" ? parsed.concurrency.group : "";
  const mirrorIf = parsed.jobs.mirror?.if ?? "";

  // The controls: a renamed key or job would make every arm below vacuous over "".
  it("reads both expressions off the parsed workflow", () => {
    expect(group).not.toBe("");
    expect(mirrorIf).not.toBe("");
  });

  it.each([
    ["a push", "github.event_name == 'push'"],
    ["a non-drill dispatch", "inputs.alert_drill == 'off'"],
    ["a dispatch at all", "github.event_name == 'workflow_dispatch'"]
  ])("names %s on both sides", (_label, token) => {
    expect(mirrorIf).toContain(token);
    expect(group).toContain(token);
  });

  // A bare literal is the shape that could cancel the publish.
  it("is not a single flat group", () => {
    expect(group).toMatch(/\$\{\{/);
    expect(group).toContain("github.event_name");
    expect(group).toContain("github.ref");
  });

  // `true` would cancel a RUNNING sync mid-push rather than merely evicting a queued one.
  it("does not cancel runs already in progress", () => {
    expect(parsed.concurrency?.["cancel-in-progress"]).toBe(false);
  });
});

describe("MIRROR_SUPPORT_PACKAGES is readable, and absence is legal", () => {
  it("finds the live declaration", () => {
    // The floor: every arm below is vacuously true over an empty declaration.
    expect(supportDirs.length).toBeGreaterThan(0);
    expect(workflowText()).toContain(`${MIRROR_SUPPORT_PACKAGES_KEY}:`);
  });

  // A support package is copied so a mirrored build can RESOLVE it, and nothing on the mirror
  // publishes it. Two shapes satisfy that: `private: true`, or a package
  // `.github/published-packages.json` names whose `publishConfig` sends it to GitHub Packages —
  // released by `publish-private-packages.yml`, never to npm, so never by a mirror tag. Anything
  // else is an npm package, and belongs in MIRROR_PACKAGES.
  const GITHUB_PACKAGES_REGISTRY = "https://npm.pkg.github.com";
  const releasedElsewhere = new Set<string>(
    readPublishedPackages(REPO_ROOT).map((entry) => entry.dir)
  );
  const neverReleasedByTheMirror = (dir: string, manifest: Manifest): boolean =>
    manifest.private === true ||
    (releasedElsewhere.has(`packages/${dir}`) &&
      manifest.publishConfig?.registry === GITHUB_PACKAGES_REGISTRY);

  it("resolves every listed directory to a real package the mirror never releases", () => {
    for (const dir of supportDirs) {
      const manifest = manifestFor(dir);
      expect(manifest.name, `packages/${dir} declares no name`).toBeTruthy();
      expect(
        neverReleasedByTheMirror(dir, manifest),
        `packages/${dir} is neither private: true nor published to GitHub Packages by ` +
          ".github/published-packages.json — a package npm receives belongs in MIRROR_PACKAGES"
      ).toBe(true);
    }
  });

  it("refuses, by that same rule, the shapes that would reach npm", () => {
    // The control: the predicate is not satisfied by every manifest.
    expect([
      neverReleasedByTheMirror("vibe-app-vendoring", { publishConfig: {} }),
      neverReleasedByTheMirror("not-a-published-dir", {
        publishConfig: { registry: GITHUB_PACKAGES_REGISTRY }
      }),
      neverReleasedByTheMirror("vibe-app-vendoring", {
        publishConfig: { registry: GITHUB_PACKAGES_REGISTRY }
      })
    ]).toEqual([false, false, true]);
  });
});
