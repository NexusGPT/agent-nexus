import { readFileSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { shellCode } from "@nexusgpt/types-testing/shell-code";
import { type LocatedStep, workflowSteps } from "@nexusgpt/types-testing/workflow-steps";

import { MIRROR_WORKFLOW_PATH } from "../../../../../scripts/no-install/config/lib/mirror-manifests.mjs";

/**
 * What the `mirror-*.test.ts` guards share: where the repository and the mirror workflow
 * are, where the pinned `@nexusgpt/config` is installed, and the one step reader they all
 * read the sync through.
 *
 * The subjects are the repository's own `scripts/` modules — `scripts/prune-mirror.mjs` and
 * `scripts/rewrite-mirror-manifests.mjs` import `scripts/no-install/config/lib/
 * mirror-manifests.mjs`, so the guards import that copy too, never the installed one. The
 * asserted rule is then the applied rule.
 */
export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../..");
export const WORKFLOW_PATH = join(REPO_ROOT, MIRROR_WORKFLOW_PATH);
export const workflowText = (): string => readFileSync(WORKFLOW_PATH, "utf8");

/**
 * The installed `@nexusgpt/config`, at its REAL path — resolved from the repository root's
 * manifest the way a root CI step resolves it. The sync unpacks the same pinned version as
 * `$NEXUS_CONFIG_DIR` and names it to the rewrite with `--installed`.
 */
export const INSTALLED_CONFIG_ROOT = dirname(
  realpathSync(
    createRequire(join(REPO_ROOT, "package.json")).resolve("@nexusgpt/config/package.json")
  )
);

/** The `--installed` owner the sync hands the rewrite: the pinned config at `packages/config`. */
export const INSTALLED_CONFIG = {
  name: "@nexusgpt/config",
  packageRoot: INSTALLED_CONFIG_ROOT,
  mirrorDir: "packages/config"
} as const;

/**
 * Where the copy step READS a `MIRROR_ROOT_PATHS` entry from: a `packages/config/…` entry is
 * a file of the pinned `@nexusgpt/config`, anything else the repository's own file — the
 * `case` in the workflow's "Copy the repo-root paths the mirrored builds read" step.
 */
export function mirroredRootSource(entry: string): string {
  const prefix = "packages/config/";
  return entry.startsWith(prefix)
    ? join(INSTALLED_CONFIG_ROOT, ...entry.slice(prefix.length).split("/"))
    : join(REPO_ROOT, ...entry.split("/"));
}

/** Every step of the sync workflow, parsed, in file order. */
export const syncSteps = (): LocatedStep[] => workflowSteps(workflowText(), MIRROR_WORKFLOW_PATH);

/**
 * The ONE step named `name`, refusing zero or several. An absent step answered as an empty
 * one would turn every `not.toContain` arm over its shell into a pass, so a rename refuses.
 */
export function stepNamed(steps: readonly LocatedStep[], name: string): LocatedStep {
  const hits = steps.filter(({ step }) => step.name === name);
  if (hits.length !== 1) {
    throw new Error(`the step "${name}" is gone, or is declared more than once: ${hits.length}`);
  }
  return hits[0];
}

/**
 * A step's `run:` as the shell executes it: the YAML parse has already dropped YAML comments,
 * and `shellCode` blanks shell comments, heredocs and multi-line strings inside the block, so a
 * comment that quotes a command is never read as the command.
 */
export const executedShell = (located: LocatedStep): string => shellCode(located.step.run ?? "");
