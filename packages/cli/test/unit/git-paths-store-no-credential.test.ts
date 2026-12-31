import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

import { stripComments } from "@nexusgpt/config/lib/strip-comments.mjs";
import { describeCensus, takeCensus } from "@nexusgpt/types";
import { describe, expect, it } from "vitest";

import { buildCloneArgs } from "../../src/commands/apps/git-local/build-clone-args";
import { buildPullArgs } from "../../src/commands/apps/git-local/build-pull-args";

/**
 * Every CLI code path that gives git a credential stores it NOWHERE and never
 * carries the org-wide token — found by SCANNING the production tree, never
 * listed.
 *
 * The org-wide Forgejo token (`GET /api/vibe/git-credentials`, the platform
 * admin's) was handed to git by `git-project clone|pull`, and git stored it in
 * every credential helper the user had configured — the macOS keychain on every
 * Homebrew or Apple git — because a `-c credential.helper=…` is APPENDED to that
 * list rather than replacing it. Four kinds of site can reopen that, and all four
 * are the population:
 *
 * - `spawn`  — a `git` subprocess. Covered when its argv carries no credential at
 *   all, or it is the one credential-bearing spawn in `run-git-with-credential.ts`
 *   and every argv builder this folder hands it resets the helper list first.
 * - `runner` — a `runGitWithCredential(` call. Covered when its builder is one of
 *   those argv builders.
 * - `helper` — a `credential.helper=` literal. Covered when it is the empty
 *   reset, or the scoped store file in `credential-helper-args.ts`.
 * - `route`  — a credential route the CLI names. Covered when it is the
 *   per-project `/api/vibe/git-projects/:id/credentials`; the org-wide route is
 *   never covered.
 */
/**
 * It lives here rather than beside the code because `packages/cli` is mirrored as a
 * standalone package, so a CLI spec may not import `@nexusgpt/types`, where the census
 * rule is.
 */
const SRC = join(__dirname, "..", "..", "src");

function productionSources(dir: string): { file: string; lines: string[] }[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return productionSources(path);
    if (!entry.name.endsWith(".ts") || entry.name.endsWith(".test.ts")) return [];
    // Prose names the org-wide route to explain why nothing calls it; a comment
    // is no site. The shared stripper keeps a block comment's newlines, so the
    // line numbers in every site key are the file's own.
    return [
      { file: relative(SRC, path), lines: stripComments(readFileSync(path, "utf8")).split("\n") }
    ];
  });
}

const sources = productionSources(SRC);

const SPAWN = /\b(?:execFileSync|execFile|spawnSync|spawn|execSync|exec)\(\s*["'`]git["'`]/;
const RUNNER = /\brunGitWithCredential\(/;
const HELPER = /credential\.helper=/g;
const ROUTE = /\/api\/vibe\/[^"'`\s]*credentials/g;

const RUNNER_FILE = "commands/apps/git-local/run-git-with-credential.ts";
const HELPER_FILE = "commands/apps/git-local/credential-helper-args.ts";
const PER_PROJECT_ROUTE = "/api/vibe/git-projects/${encodeURIComponent(projectId)}/credentials";

interface Site {
  key: string;
  covered: boolean;
}

/** The helper list git ends up with for one argv: the reset first, then the store file alone. */
function resetsThenStoresOnly(argv: readonly string[]): boolean {
  const helpers = argv.filter((arg) => arg.startsWith("credential.helper="));
  return (
    helpers.length === 2 &&
    helpers[0] === "credential.helper=" &&
    /^credential\.helper=store --file='[^']+'$/.test(helpers[1] ?? "") &&
    argv.indexOf(helpers[0]) < argv.indexOf(helpers[1] ?? "")
  );
}

/** The builders answer for a read-only copy too, and its pass is a secret like the push token. */
const COPY = { cloneUrl: "https://h/o/r.git", copyUrl: "https://b/copy/r.git" };

const buildersReset =
  resetsThenStoresOnly(buildCloneArgs("/tmp/c", "https://h/o/r.git", "r", "main")) &&
  resetsThenStoresOnly(
    buildCloneArgs("/tmp/c", "https://h/o/r.git", "r", "main", { copy: COPY })
  ) &&
  resetsThenStoresOnly(buildPullArgs("/tmp/c", ".")) &&
  resetsThenStoresOnly(buildPullArgs("/tmp/c", ".", COPY));

const sites: Site[] = sources.flatMap(({ file, lines }) =>
  lines.flatMap((text, index): Site[] => {
    const at = `${file}:${index + 1}`;
    const found: Site[] = [];
    if (SPAWN.test(text)) {
      const credentialFree = !/credential|"-c"|buildArgs/.test(text);
      const theRunner = file === RUNNER_FILE && /buildArgs\(/.test(text) && buildersReset;
      found.push({ key: `${at} spawn`, covered: credentialFree || theRunner });
    }
    if (RUNNER.test(text) && !/export async function/.test(text)) {
      const window = lines.slice(index, index + 3).join(" ");
      found.push({ key: `${at} runner`, covered: /build(Clone|Pull)Args\(/.test(window) });
    }
    for (const match of text.matchAll(HELPER)) {
      const next = text.charAt((match.index ?? 0) + match[0].length);
      const isReset = next === "" || /["'`\s]/.test(next);
      const isScopedStore = file === HELPER_FILE && text.includes("store --file=${quoted}");
      found.push({ key: `${at}@${match.index ?? 0} helper`, covered: isReset || isScopedStore });
    }
    for (const match of text.matchAll(ROUTE)) {
      found.push({ key: `${at} route ${match[0]}`, covered: match[0] === PER_PROJECT_ROUTE });
    }
    return found;
  })
);

describe("no CLI git path stores a credential or carries the org-wide token", () => {
  it("CONTROL: the scan reads the real tree and finds every kind of site", () => {
    expect(sources.length, "scanned no source tree — the path is wrong").toBeGreaterThan(200);
    const kinds = new Set(sites.map((site) => site.key.split(" ")[1]));
    expect([...kinds].sort()).toEqual(["helper", "route", "runner", "spawn"]);
    expect(sites.filter((site) => site.key.includes(RUNNER_FILE))).not.toHaveLength(0);
  });

  it("every git spawn, runner, helper and credential route is covered", () => {
    // Floored at the sites observed 2026-10-02: three spawns (two probes and the
    // runner), two runner calls, the reset and the store in the helper file, the
    // reset in each push hint, and one per-project route.
    const verdict = takeCensus(
      {
        name: "CLI sites that give git a credential",
        source:
          "packages/cli/src, every git spawn, runGitWithCredential call, " +
          "credential.helper literal and /api/vibe/…credentials route",
        members: sites.map((site) => site.key),
        floor: 10
      },
      sites.filter((site) => site.covered).map((site) => site.key)
    );
    expect(verdict.kind, describeCensus(verdict)).toBe("complete");
  });
});
