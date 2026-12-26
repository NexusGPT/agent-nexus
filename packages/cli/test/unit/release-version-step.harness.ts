import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  isolatedGitEnv,
  silenceBackgroundMaintenance
} from "@nexusgpt/types-testing/throwaway-git-repo";
import { parseWorkflow, workflowSteps } from "@nexusgpt/types-testing/workflow-steps";

import { type ChildResult, spawnAsync } from "./support/child-process-async";

/**
 * `release-version.yml`'s "Apply the pending changesets on the release branch" step, run as
 * the runner runs it: its REAL `run:` text under `bash -c`, in a throwaway repository whose
 * `origin` is a local bare repository, with only `pnpm` stubbed. `git` is real, so the commit
 * and the force-push the step makes are the evidence, not a model of them.
 *
 * Every child process here is awaited, through `support/child-process-async.ts`.
 */

const REPO_ROOT = join(__dirname, "..", "..", "..", "..");
export const WORKFLOW_PATH = ".github/workflows/release-version.yml";
export const APPLY_STEP = "Apply the pending changesets on the release branch";
const BASELINE = "packages/cli/src/cli-surface.baseline.generated.ts";

const workflowText = readFileSync(join(REPO_ROOT, WORKFLOW_PATH), "utf8");

/** The step named {@link APPLY_STEP}, refusing zero or several. */
export function applyStep() {
  const found = workflowSteps(workflowText, WORKFLOW_PATH).filter(
    ({ step }) => step.name === APPLY_STEP
  );
  if (found.length !== 1) throw new Error(`"${APPLY_STEP}": ${found.length} steps carry the name`);
  return found[0];
}

/** The job-level `env` of the job that holds {@link APPLY_STEP}. */
function jobEnv(): Record<string, string> {
  return parseWorkflow(workflowText, WORKFLOW_PATH).jobs[applyStep().job]?.env ?? {};
}

const scratch: string[] = [];
/** Remove every scratch directory a run made. */
export function removeScratch(): void {
  for (const dir of scratch.splice(0)) rmSync(dir, { recursive: true, force: true });
}

/** Git with no global or system config, so nothing on this machine reaches the repository. */
const gitEnv = (extra: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv =>
  isolatedGitEnv({
    ...process.env,
    GIT_CONFIG_GLOBAL: "/dev/null",
    GIT_CONFIG_NOSYSTEM: "1",
    ...extra
  });

const manifest = (version: string): string =>
  `${JSON.stringify({ name: "@agent-nexus/cli", version })}\n`;

export interface ApplyOutcome extends ChildResult {
  /** Every `pnpm` argument line the step ran, in order. */
  readonly calls: string[];
  /** The release branch on `origin` after the step, or null when nothing was pushed. */
  readonly pushed: {
    readonly commitsOverMain: number;
    readonly cliVersion: string;
    readonly baseline: string | null;
  } | null;
}

/**
 * Run the step against a CLI at `before` that `changeset version` moves to `after`.
 * `generator` is what the stubbed `gen:cli-surface-baseline` does.
 */
export async function runApplyStep({
  before,
  after,
  generator = "ok"
}: {
  before: string;
  after: string;
  generator?: "ok" | "refuses" | "spent";
}): Promise<ApplyOutcome> {
  const root = mkdtempSync(join(tmpdir(), "release-apply-"));
  scratch.push(root);
  const origin = join(root, "origin.git");
  const work = join(root, "work");
  const bin = join(root, "bin");
  const temp = join(root, "runner-temp");
  for (const dir of [work, bin, temp, join(work, "packages", "cli", "src")]) {
    mkdirSync(dir, { recursive: true });
  }
  const git = async (cwd: string, ...args: string[]): Promise<ChildResult> => {
    const result = await spawnAsync("git", args, { cwd, env: gitEnv() });
    if (result.status !== 0) throw new Error(`git ${args.join(" ")}: ${result.stderr}`);
    return result;
  };
  await git(root, "init", "-q", "--bare", origin);
  await git(work, "init", "-q", "-b", "main");
  silenceBackgroundMaintenance(work);
  writeFileSync(join(work, "packages", "cli", "package.json"), manifest(before));
  await git(work, "add", "-A");
  await git(work, "-c", "user.name=t", "-c", "user.email=t@t.t", "commit", "-qm", "base");
  await git(work, "remote", "add", "origin", origin);
  await git(work, "push", "-q", "origin", "main");

  // The stub. `changeset version` writes what the real one would — the CLI's new version and
  // a changelog line for the release — and the generator writes the baseline it owns.
  const calls = join(bin, "calls.txt");
  const generated =
    generator === "refuses"
      ? 'echo "REFUSED: the baseline was not advanced, and nothing was written."; exit 1'
      : generator === "spent"
        ? `printf 'export const BASELINE = "%s";\\n' "${after}" > ${BASELINE}; echo "wrote 524 promised paths"; echo "1 deprecation record(s) are now SPENT — their leaves are gone"; exit 0`
        : `printf 'export const BASELINE = "%s";\\n' "${after}" > ${BASELINE}; echo "wrote 524 promised paths"; exit 0`;
  writeFileSync(
    join(bin, "pnpm"),
    [
      "#!/bin/sh",
      `echo "$*" >> ${JSON.stringify(calls)}`,
      'case "$*" in',
      `  "changeset version") printf '%s' '${manifest(after)}' > packages/cli/package.json; echo "- released" >> CHANGELOG.md;;`,
      `  *gen:cli-surface-baseline*) ${generated};;`,
      "esac",
      "exit 0",
      ""
    ].join("\n"),
    { mode: 0o755 }
  );
  writeFileSync(calls, "");

  const { step } = applyStep();
  const result = await spawnAsync("bash", ["-c", step.run ?? ""], {
    cwd: work,
    env: gitEnv({
      ...jobEnv(),
      PATH: `${bin}:${process.env.PATH ?? ""}`,
      RUNNER_TEMP: temp,
      GITHUB_OUTPUT: join(temp, "github-output")
    })
  });

  const branch = `refs/heads/${jobEnv().BRANCH ?? ""}`;
  const exists = await spawnAsync(
    "git",
    ["--git-dir", origin, "rev-parse", "--verify", "-q", branch],
    {
      cwd: root,
      env: gitEnv()
    }
  );
  let pushed: ApplyOutcome["pushed"] = null;
  if (exists.status === 0) {
    const show = (path: string) =>
      spawnAsync("git", ["--git-dir", origin, "show", `${branch}:${path}`], {
        cwd: root,
        env: gitEnv()
      });
    const count = await git(root, "--git-dir", origin, "rev-list", "--count", `main..${branch}`);
    const baseline = await show(BASELINE);
    pushed = {
      commitsOverMain: Number(count.stdout.trim()),
      cliVersion: (
        JSON.parse((await show("packages/cli/package.json")).stdout) as { version: string }
      ).version,
      baseline: baseline.status === 0 ? baseline.stdout : null
    };
  }
  return {
    ...result,
    calls: readFileSync(calls, "utf8").split("\n").filter(Boolean),
    pushed
  };
}
