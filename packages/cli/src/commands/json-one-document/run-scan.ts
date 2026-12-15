import { indexCommandTree } from "../../command-tree-index";
import { deriveCommandLeaves } from "../../command-universe";
import type { DriveDeps } from "./drive-deps";
import { EXEMPT_LEAVES } from "./leaves";
import type { ErrorOutcome, LeafRun, Outcome, ScanReport } from "./outcome";
import { createRedrivingDriver } from "./redrive";
import { synthesizeArgv } from "./synthesize-argv";

/**
 * HAND THE EVENT LOOP BACK between leaves.
 *
 * Most of a driven command settles in microtasks, so a thousand runs back to back
 * never reach the poll phase, and vitest's worker RPC answers nothing until they
 * do. `packages/types-testing/src/event-loop-stall-guard.ts` refuses a hook span over a
 * third of that RPC's 60 s timeout, and this scan crossed it — 20,622 ms of CPU in
 * one span — once no run timed out any more, because the eight-second timers were
 * what had been breaking the loop up. A macrotask per leaf is the only yield that
 * reaches the poll phase.
 */
const yieldToEventLoop = (): Promise<void> =>
  new Promise((resolve) => {
    setImmediate(resolve);
  });

export async function runOneDocumentScan(deps: DriveDeps): Promise<ScanReport> {
  const leaves = await deriveCommandLeaves();
  // The scan drives the REAL command, so it needs the live tree keyed by path.
  // `indexCommandTree` takes the program rather than building one — see its
  // header on why that argument is the design and not a convenience.
  const index = indexCommandTree(deps.buildProgram());

  const runs: LeafRun[] = [];
  let runsWithSynthesizedArgs = 0;
  const driver = createRedrivingDriver(deps);

  for (const leaf of leaves) {
    await yieldToEventLoop();
    if (EXEMPT_LEAVES.includes(leaf)) continue;

    const command = index.get(leaf);
    if (command === undefined) {
      runs.push({
        key: leaf,
        leaf,
        argv: [],
        outcome: "undrivable",
        detail: "the real root program registers no command at this path",
        errorOutcome: "not-an-error",
        errorDetail: "",
        errorCode: undefined,
        requestsAttempted: 0,
        refusedByCommander: false
      });
      continue;
    }

    const plan = synthesizeArgv(leaf, command, deps.sandboxDir);
    if (plan.synthesized) runsWithSynthesizedArgs += 1;

    await driver.driveInto(runs, leaf, leaf, plan.argv);

    // A `--dry-run` arm is a DIFFERENT terminal result of the same command, and
    // three of them printed prose and returned. Derived from the declaration, so
    // a new one joins the population by being declared.
    if (plan.hasDryRun) {
      await driver.driveInto(runs, `${leaf} --dry-run`, leaf, [...plan.argv, "--dry-run"]);
    }
  }

  const redriven = await driver.redriveTimeouts(runs);

  const { counts, errorCounts } = tally(runs);

  return {
    leafCount: leaves.length,
    runs,
    violations: runs.filter((run) => run.outcome === "violation"),
    counts,
    runsWithSynthesizedArgs,
    redriven,
    errorCounts,
    errorViolations: runs.filter(
      (run) =>
        run.errorOutcome === "error-prose" ||
        run.errorOutcome === "error-mute" ||
        run.errorOutcome === "error-masked"
    ),
    miscoded: runs.filter((run) => run.errorOutcome === "error-miscoded"),
    commanderRefusals: runs.filter((run) => run.refusedByCommander).length
  };
}

/** Both axes counted over the FINAL runs — after every re-drive has replaced its row. */
function tally(runs: readonly LeafRun[]): {
  counts: Record<Outcome, number>;
  errorCounts: Record<ErrorOutcome, number>;
} {
  const counts: Record<Outcome, number> = {
    clean: 0,
    violation: 0,
    "error-path": 0,
    silent: 0,
    undrivable: 0
  };
  for (const run of runs) counts[run.outcome] += 1;

  const errorCounts: Record<ErrorOutcome, number> = {
    "not-an-error": 0,
    "error-document": 0,
    "error-prose": 0,
    "error-mute": 0,
    "error-masked": 0,
    "error-miscoded": 0
  };
  for (const run of runs) errorCounts[run.errorOutcome] += 1;
  return { counts, errorCounts };
}
