import { createRequire } from "node:module";
import { availableParallelism } from "node:os";
import path from "node:path";

import { defineConfig } from "vitest/config";

import { WORKSPACE_SOURCE_ALIASES } from "./vitest.aliases";

/**
 * The widest fork pool this suite is measured healthy at.
 *
 * Without a cap vitest starts `availableParallelism() - 1` forks, and a CI pod carries a CPU
 * REQUEST and no LIMIT, so that count is the NODE's cores, not the pod's share. About twenty
 * spec files here load the whole command tree (every module in `src/commands/`, the root
 * program, the id graph) before their first case, and every fork loads it cold. On the usual
 * node the pool is 7 wide; on a wider one it ran 20-24 files at once, and every tree-loading
 * file in that first wave slowed roughly tenfold — `command-universe.test.ts`'s `beforeAll`
 * went from 3-20 s to past its 60 s budget.
 *
 * Measured over the 43 `Tests: Vitest [3/3]` jobs of `pr-checks.yml` on 2026-12-19 (concurrency
 * read as the most files whose test phase overlapped, off each job log): 38 ran 7 wide, with
 * `command-universe.test.ts` at median 9.3 s, p90 15.5 s, max 19.8 s and no failure; 5 ran 20-24
 * wide, and 3 of those 5 failed on that hook. The wide pool bought no wall time worth keeping:
 * vitest's `Duration` median 315 s against 366 s, over n=5 against n=38.
 *
 * debt: 7 is the width every green run used, not a derivation of the pod's CPU share.
 *       Upgrade trigger: the runner pods gain a CPU LIMIT (libuv then reads `cpu.max` and the
 *       default is right on its own), or this suite's `Tests: Vitest [3/3]` wall time becomes
 *       the PR's critical path. The `[test-workers]` line in the job log names the count used.
 */
const MEASURED_WORKER_CAP = 7;

/**
 * vitest's own run-mode default, `availableParallelism() - 1`, lowered to the cap — so a
 * machine with fewer cores is sized exactly as before, and only a wider one changes.
 *
 * Local to this package rather than `@nexusgpt/config/test-runner/worker-budget.mjs`'s `cap`,
 * because that module is in the toolchain unit, which leaves this repository for
 * NexusGPT/nexus-toolchain; a pool size this suite depends on must not move with it.
 */
function cappedForkCount(): number {
  const cores = availableParallelism();
  const workers = Math.min(MEASURED_WORKER_CAP, Math.max(cores - 1, 1));
  if (process.env.CI)
    process.stderr.write(
      `[test-workers] ${workers} worker(s) — availableParallelism()=${cores}, minus one for ` +
        `the main process, capped at ${MEASURED_WORKER_CAP} (packages/cli/vitest.config.ts)\n`
    );
  return workers;
}

const { anchoredAliasEntries }: typeof import("@nexusgpt/config/lib/source-aliases.cjs") =
  createRequire(__filename)("@nexusgpt/config/lib/source-aliases.cjs");

export default defineConfig({
  resolve: {
    alias: anchoredAliasEntries(WORKSPACE_SOURCE_ALIASES, __dirname)
  },
  test: {
    // Literal, not imported: this package is mirrored to NexusGPT/agent-nexus, which
    // carries no packages/config/test-runner/. The spec
    // test-runners-start-without-sparkplug.spec.ts pins it to `V8_WORKAROUND_FLAGS`
    // in packages/config/test-runner/v8-workaround.mjs.
    poolOptions: { forks: { execArgv: ["--no-sparkplug"] } },
    // See `MEASURED_WORKER_CAP` above for why this suite is not left at vitest's default.
    maxWorkers: cappedForkCount(),
    environment: "node",
    // BOTH TREES, ONE RUNNER. `test/` used to be a SECOND runner — the package's
    // `test` script was `vitest run && tsx --test test/unit/*.test.ts`, so the
    // obvious command (`vitest run`) executed the whole `src/` tree and silently
    // skipped the 114 assertions in `test/` that hold the `--help` truth ledger
    // and the contract-blocked ledger. A half-suite is worse than no suite: it
    // reports PASSED over the ratchets it never read. Keep every test glob this
    // package owns in this one list, so `pnpm test` and a bare `vitest run` can
    // never diverge again.
    //
    // `orphanTestFileViolations` (`scripts/typecheck-guards/orphan-test-files.ts`) reads this array
    // and reports any test file no glob here reaches, which is what stops a new
    // directory going invisible the way `test/unit` did.
    include: ["src/**/*.test.ts", "test/**/*.test.ts"],
    // THE FILE BELOW JUDGES THE DOCS SITE'S `content/docs/cli/commands/*.mdx` AGAINST THIS
    // PACKAGE'S COMMAND TREE. The pages are in NexusGPT/nexus and the tree is here, so in
    // this repository it fails on ENOENT rather than on the CLI, and nothing runs it.
    //
    // debt: excluded, not re-homed — the generated CLI pages are judged by nothing.
    //       Upgrade trigger: this package ships its rendered pages inside the published
    //       @agent-nexus/cli and NexusGPT/nexus checks its copies against them; then
    //       delete this file and this list.
    exclude: ["src/cli-docs-are-generated.test.ts"],
    // THE REPOSITORY'S EVENT-LOOP STALL GUARD, the one the root config installs for
    // `scripts/__tests__`: a turn of the worker's loop before and after every test,
    // and a refusal for a test or hook that holds it past a third of vitest's 60s
    // worker-RPC timeout. Without it a file of synchronous cases never turns the
    // loop, its `onTaskUpdate` replies go unread, and the run ends `Timeout calling
    // "onTaskUpdate"` with every test passed and no file named — `main` post-merge
    // run 40474993876, from `src/exit-code-reachability.test.ts`. The guard's header
    // carries the mechanism; `test/unit/event-loop-stall-guard-is-installed.test.ts`
    // proves this line put it in the worker.
    //
    // debt: the agent-nexus mirror strips `@nexusgpt/types-testing`, so a `vitest run` there
    //       fails at setup rather than running unguarded. Nothing there runs vitest today —
    //       its workflows are e2e shell flows, the sweep and releases.
    //       Upgrade trigger: the mirror starts running this suite.
    setupFiles: [path.resolve(__dirname, "test/event-loop-stall-guard.setup.ts")],
    // `test/unit/help-truth.test.ts` and `descriptor-match.test.ts` build the
    // WHOLE command tree and scan every leaf's `--help` in a `beforeAll`, which
    // runs for tens of seconds. Under `tsx --test` that was free: node:test
    // defaults to no timeout. vitest defaults to 5s for both a test and a hook,
    // so the migration would have turned a slow gate into a failing one. The
    // ceiling is deliberate rather than infinite — a scan that stops terminating
    // must still fail rather than hang a CI job forever.
    testTimeout: 120_000,
    hookTimeout: 180_000
  }
});
