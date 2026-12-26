import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

/**
 * `src/deprecation-cycle.test.ts` allows exactly ONE changelog heading newer than
 * `src/cli-surface.baseline.generated.ts`: the release in flight. Only the release job
 * can keep that true, because it is the one moment the published tree is known, and a
 * skipped advance is green on its own release pull request and reds the NEXT one, which
 * the job force-pushes, so no hand commit can fix it there.
 *
 * So the release job must run the generator after `changeset version` and before it
 * commits. This repository's copy of the job lost that step once, and the 3.16.0 release
 * pull request went red on it.
 */
const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const WORKFLOW = resolve(REPO_ROOT, ".github/workflows/release-version.yml");

describe("the release job advances the CLI surface baseline", () => {
  const text = readFileSync(WORKFLOW, "utf8");
  const version = text.indexOf("pnpm changeset version");
  const advance = text.indexOf("run gen:cli-surface-baseline");
  const commit = text.indexOf('git commit -q -m "chore(release): version packages"');

  it("reads the release job it judges", () => {
    // CONTROL: both anchors exist, so the order below is a statement about this file.
    expect(version, "`pnpm changeset version` is not in release-version.yml").toBeGreaterThan(-1);
    expect(commit, "the release commit is not in release-version.yml").toBeGreaterThan(-1);
  });

  it("runs the generator after `changeset version` and before the release commit", () => {
    expect(advance, "release-version.yml never runs gen:cli-surface-baseline").toBeGreaterThan(-1);
    expect(advance).toBeGreaterThan(version);
    expect(advance).toBeLessThan(commit);
  });
});
