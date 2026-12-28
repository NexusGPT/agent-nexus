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
 * The pod's CPU share, written by the fleet's runner pods as the whole cores of the runner
 * container's CPU request. Same name and same reading as `@nexusgpt/config`'s
 * `test-runner/worker-budget.mjs`, spelled here rather than imported because this package is
 * copied to NexusGPT/agent-nexus, which strips `@nexusgpt/config`.
 */
const CPU_BUDGET_ENV = "NEXUS_CI_CPU_BUDGET";

/**
 * The pod's CPU budget when the runner names one, else vitest's own run-mode default
 * (`availableParallelism() - 1`); either way lowered to the cap. A budget that is not a
 * positive number refuses rather than falling back, so a broken runner value is seen.
 */
function cappedForkCount(): number {
  const raw = process.env[CPU_BUDGET_ENV];
  let workers: number;
  let source: string;
  if (raw !== undefined && raw.trim() !== "") {
    const budget = Number(raw);
    if (!Number.isFinite(budget) || budget <= 0)
      throw new Error(
        `${CPU_BUDGET_ENV}=${JSON.stringify(raw)} is not a positive CPU count. Fix the value, ` +
          `or unset it to size the pool from availableParallelism().`
      );
    workers = Math.max(1, Math.floor(budget));
    source = `${CPU_BUDGET_ENV}=${raw}`;
  } else {
    const cores = availableParallelism();
    workers = Math.max(cores - 1, 1);
    source = `availableParallelism()=${cores}, minus one for the main process`;
  }
  if (workers > MEASURED_WORKER_CAP) {
    workers = MEASURED_WORKER_CAP;
    source = `${source}, capped at ${MEASURED_WORKER_CAP}`;
  }
  if (process.env.CI)
    process.stderr.write(
      `[test-workers] ${workers} worker(s) — ${source} (packages/cli/vitest.config.ts)\n`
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
    // Literal, not imported: this package is copied to NexusGPT/agent-nexus, which
    // strips `@nexusgpt/config`. `packages/cli/test/unit/test-runners-start-without-
    // sparkplug.test.ts` pins it to `V8_WORKAROUND_FLAGS` in `@nexusgpt/config`'s
    // `test-runner/v8-workaround.mjs`.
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
