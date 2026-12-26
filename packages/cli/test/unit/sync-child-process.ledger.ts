/**
 * THE SYNCHRONOUS CHILD PROCESSES A TEST, IN ANY PACKAGE, STILL RUNS WHILE IT IS IN FLIGHT —
 * one row per file, the most such calls that file may hold.
 *
 * `sync-child-process.ledger.test.ts` refuses a file these maps do not name and a row a file
 * outgrows. A row its file drops below is legal and silent; raising one, or adding one, admits a
 * new blocking spawn and is the move the gate exists to refuse — await an async spawn instead
 * (`spawnAsync` in `support/child-process-async.ts`).
 */

/** A ledger row whose block is the subject's own contract, not debt. */
export interface SyncChildProcessByDesign {
  /** The most sync child-process calls the file may hold. */
  readonly allows: number;
  /** Why the block cannot be awaited away from the test side. */
  readonly reason: string;
}

/**
 * Debt, every row, and for one reason written once here: each is a short child, and every row
 * is a `packages/cli` file, whose suite installs the event-loop stall guard
 * (`packages/cli/test/event-loop-stall-guard.setup.ts`) that turns the loop between tests, so
 * none of them can add up across cases.
 *
 * debt: 12 blocking child processes across 10 files, each held at its current count; each costs
 *       its test the loop for as long as its child runs.
 *       Upgrade trigger: a row's file named by the stall guard (`[event-loop-stall-guard]`) or a
 *       `Timeout calling "onTaskUpdate"` in an `@agent-nexus/cli` run.
 */
export const SYNC_CHILD_PROCESS_DEBT: Readonly<Record<string, number>> = {
  "packages/cli/src/commands/workspace-mount/install/install-rclone-zip.test.ts": 1,
  "packages/cli/src/id-graph.streams.test.ts": 1,
  "packages/cli/src/safe-with-fixture.test.ts": 1,
  "packages/cli/src/sweep-never-leaks-a-secret.test.ts": 2,
  "packages/cli/src/sweep-route-absence-matches-one-declared-path.test.ts": 1,
  "packages/cli/src/sweep-skips-only-a-declared-opt-out.test.ts": 2,
  "packages/cli/src/type-stripped-script.test.ts": 1,
  "packages/cli/src/util/skills-install.test.ts": 1,
  "packages/cli/src/workspace-registry-skill-compat.test.ts": 1,
  "packages/cli/test/skills-bundle/binary-round-trip.test.ts": 1
};

/** The rows above, exactly. The primitive refuses a ceiling with room in it. */
export const SYNC_CHILD_PROCESS_DEBT_CEILING = 10;

/**
 * The rows that are NOT debt: the synchronous call is the SUBJECT's contract, so the test cannot
 * await it without changing shipped code.
 */
export const SYNC_CHILD_PROCESS_BY_DESIGN: Readonly<Record<string, SyncChildProcessByDesign>> = {
  "packages/cli/test/install/the-install-step-executes.test.ts": {
    allows: 1,
    reason:
      "Its `install` is the UpgradeEnvironment the real `runUpgrade` calls, and that port is " +
      "`install(command: string): void` (packages/cli/src/commands/upgrade/_shared/environment.ts), " +
      "run synchronously by the shipped `execSync` in upgrade.ts. The test executes the install " +
      "step exactly as the CLI does; awaiting it means making the port async first."
  }
};

/** The rows above, exactly. */
export const SYNC_CHILD_PROCESS_BY_DESIGN_CEILING = 1;
