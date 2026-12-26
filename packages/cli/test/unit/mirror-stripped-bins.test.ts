/**
 * The mirror's third rewrite — a bin of a stripped dependency becomes `node <path>` — and the
 * reach check over the SUPPORT packages, which the per-package arms in
 * `mirror-manifests.test.ts` iterate past (they read `MIRROR_PACKAGES` alone, while the sync
 * rewrites and refuses both lists).
 *
 * `scripts/_lib/mirror-stripped-bins.mjs` owns the rule and why it rewrites rather than drops;
 * `scripts/rewrite-mirror-manifests.mjs` applies it during the sync.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { eachOrRefuse } from "@nexusgpt/types-testing/each-or-refuse";
import { describe, expect, it } from "vitest";

import {
  type MirrorStripEntry,
  privateScopes,
  withPrivateScopes
} from "../../../../scripts/_lib/mirror-private-scopes.mjs";
import {
  parseInstalledPackages,
  readWorkspaceBins,
  rewriteStrippedBins
} from "../../../../scripts/_lib/mirror-stripped-bins.mjs";
import {
  classifyManifest,
  classifyScriptReach,
  readMirroredPackageDirs,
  readMirroredRootPaths,
  readMirroredSupportPackageDirs
} from "../../../../scripts/no-install/config/lib/mirror-manifests.mjs";
import { INSTALLED_CONFIG, REPO_ROOT, WORKFLOW_PATH } from "./support/mirror-sync";

type Manifest = { name?: string; scripts?: Record<string, string> };

// A synthetic owner, so the unit arms do not move when the real `@nexusgpt/config` adds a bin.
// The live arms below read the real tree.
const CONFIG_STRIP: MirrorStripEntry[] = [
  { field: "devDependencies", name: "@fixture/config", spec: "workspace:*" }
];
const BINS = new Map([
  [
    "@fixture/config",
    { dir: "packages/fixture-config", bin: { "assert-declarations": "./bin/assert.mjs" } }
  ]
]);

const rewrite = (build: string, strip: MirrorStripEntry[] = CONFIG_STRIP, packageDir = "sdk") =>
  rewriteStrippedBins({
    manifest: { scripts: { build } },
    packageDir,
    strip,
    workspaceBins: BINS
  });

describe("rewriteStrippedBins", () => {
  it("rewrites a REGISTRY dependency only where its owner is keyed with registry: true", () => {
    // The mirrored packages declare `@nexusgpt/config` from the registry; the sync names its
    // unpacked copy with `--installed`, and the reader keys it by its published name with
    // `registry: true`. Without that key a registry range is left alone, because nothing says
    // where its bins are.
    const registryStrip: MirrorStripEntry[] = [
      { field: "devDependencies", name: "@fixture/config", spec: "^5.0.0" }
    ];
    const owner = {
      dir: "packages/fixture-config",
      bin: { "assert-declarations": "./bin/assert.mjs" }
    };
    const withRegistryOwner = rewriteStrippedBins({
      manifest: { scripts: { build: "tsup && assert-declarations dist" } },
      packageDir: "sdk",
      strip: registryStrip,
      workspaceBins: new Map([["@fixture/config", { ...owner, registry: true }]])
    });
    expect(withRegistryOwner.manifest.scripts?.build).toBe(
      "tsup && node ../fixture-config/bin/assert.mjs dist"
    );
    // CONTROL: the same registry range against a plain workspace owner is not rewritten.
    expect(rewrite("tsup && assert-declarations dist", registryStrip).rewrites).toEqual([]);
  });

  it("rewrites a stripped dependency's bin to node over its file, relative to the package", () => {
    expect(rewrite("tsup && assert-declarations dist").manifest.scripts?.build).toBe(
      "tsup && node ../fixture-config/bin/assert.mjs dist"
    );
  });

  it("reports each rewrite with the repo-relative path the reach check judges", () => {
    expect(rewrite("tsup && assert-declarations dist").rewrites).toEqual([
      {
        script: "build",
        command: "assert-declarations",
        path: "packages/fixture-config/bin/assert.mjs"
      }
    ]);
  });

  it("rewrites the bin as the first word, after any separator, past assignments", () => {
    expect(
      rewrite("assert-declarations a; X=1 assert-declarations b | assert-declarations c").manifest
        .scripts?.build
    ).toBe(
      "node ../fixture-config/bin/assert.mjs a; X=1 node ../fixture-config/bin/assert.mjs b | node ../fixture-config/bin/assert.mjs c"
    );
  });

  it("leaves an argument that merely spells the bin's name alone", () => {
    // A command-position matcher, not a substring replace: `echo assert-declarations` runs echo.
    expect(rewrite("echo assert-declarations").rewrites).toEqual([]);
  });

  it("rewrites nothing when the owning dependency is NOT stripped", () => {
    // Wherever the dependency is kept, the bin is installed and its bare name is correct.
    expect(rewrite("tsup && assert-declarations dist", []).rewrites).toEqual([]);
  });

  it("does not resolve a non-workspace strip, whose manifest is not in this checkout", () => {
    expect(
      rewrite("assert-declarations dist", [{ ...CONFIG_STRIP[0], spec: "catalog:default" }])
        .rewrites
    ).toEqual([]);
  });

  it("returns the input manifest itself when nothing matched", () => {
    const manifest = { scripts: { build: "tsup" } };
    expect(
      rewriteStrippedBins({ manifest, packageDir: "sdk", strip: CONFIG_STRIP, workspaceBins: BINS })
        .manifest
    ).toBe(manifest);
  });

  it("puts the rewritten call in front of the reach check, which refuses an uncarried file", () => {
    // The two halves are one contract: the rewrite is only safe because the reach check then
    // demands the path in MIRROR_ROOT_PATHS.
    const { manifest } = rewrite("tsup && assert-declarations dist");
    expect(
      classifyScriptReach({ manifest, packageDir: "sdk", mirroredRootPaths: [] }).unmirrored
    ).toHaveLength(1);
    expect(
      classifyScriptReach({
        manifest,
        packageDir: "sdk",
        mirroredRootPaths: ["packages/fixture-config/bin/assert.mjs"]
      }).unmirrored
    ).toEqual([]);
  });
});

describe("readWorkspaceBins reads the live tree", () => {
  it("reads @nexusgpt/config's bins out of its installed copy, at the path the mirror carries it to", () => {
    // The live half of every arm above: a reader that resolved nothing would make the sync
    // rewrite nothing and the mirrored build die on a bare command. This repository holds no
    // copy of @nexusgpt/config, so the sync names its unpacked package with `--installed`; the
    // installed one stands in for it here.
    const owner = readWorkspaceBins(REPO_ROOT, [INSTALLED_CONFIG]).get("@nexusgpt/config");
    expect(owner?.dir).toBe("packages/config");
    expect(owner?.registry).toBe(true);
    expect(owner?.bin["assert-declarations"]).toBe("./scripts/assert-declarations.mjs");
  });

  it("CONTROL: without --installed the reader finds no @nexusgpt/config at all", () => {
    expect(readWorkspaceBins(REPO_ROOT).has("@nexusgpt/config")).toBe(false);
    // ...while it does read the workspace, so the absence above is not an empty read.
    expect(readWorkspaceBins(REPO_ROOT).get("@agent-nexus/cli")?.dir).toBe("packages/cli");
  });

  it("refuses an --installed entry that is not <name>=<packageRoot>=<mirrorDir>", () => {
    expect(() => parseInstalledPackages("@nexusgpt/config=/x")).toThrow(
      /is not <name>=<packageRoot>=<mirrorDir>/
    );
    expect(parseInstalledPackages("@nexusgpt/config=/x=packages/config")).toEqual([
      { name: "@nexusgpt/config", packageRoot: "/x", mirrorDir: "packages/config" }
    ]);
  });
});

const manifestOf = (dir: string): Manifest =>
  JSON.parse(readFileSync(join(REPO_ROOT, "packages", dir, "package.json"), "utf8")) as Manifest;
const supportDirs = readMirroredSupportPackageDirs(WORKFLOW_PATH);
const mirroredNames = new Set(
  [...readMirroredPackageDirs(WORKFLOW_PATH), ...supportDirs].map(
    (dir) => manifestOf(dir).name as string
  )
);
/** As the sync reads them: the workspace, plus the unpacked @nexusgpt/config it names with `--installed`. */
const workspaceBins = readWorkspaceBins(REPO_ROOT, [INSTALLED_CONFIG]);
const mirroredRootPaths = readMirroredRootPaths(WORKFLOW_PATH);

describe.each(
  eachOrRefuse(supportDirs, "MIRROR_SUPPORT_PACKAGES, parsed out of the mirror workflow")
)("support package packages/%s builds in the mirror", (dir) => {
  // The sync rewrites and reach-checks support packages exactly as it does published ones, so
  // the PR gate has to as well — a support package whose build reaches an uncarried path
  // stops every release that depends on it.
  it("reads no repo-root path at publish time that the mirror does not carry", () => {
    const manifest = manifestOf(dir);
    const { strip } = withPrivateScopes(
      manifest,
      classifyManifest(manifest, mirroredNames),
      privateScopes(REPO_ROOT)
    );
    const rewritten = rewriteStrippedBins({ manifest, packageDir: dir, strip, workspaceBins });
    // The floor under the claim below: the root paths it is judged against and the bins it is
    // rewritten against were both read, or an empty `unmirrored` means nothing was compared.
    expect(mirroredRootPaths).toContain("packages/config/scripts/assert-declarations.mjs");
    expect([...workspaceBins.keys()]).toContain("@nexusgpt/config");
    expect(
      classifyScriptReach({ manifest: rewritten.manifest, packageDir: dir, mirroredRootPaths })
        .unmirrored
    ).toEqual([]);
  });
});
