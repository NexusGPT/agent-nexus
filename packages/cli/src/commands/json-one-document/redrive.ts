import { createRedriver } from "../../util/driven-run-budget";
import type { DriveDeps } from "./drive-deps";
import { driveOnce } from "./drive-one";
import type { LeafRun } from "./outcome";

/**
 * The one-document gate's use of the shared re-drive policy.
 *
 * `util/driven-run-budget.ts` owns the policy and why: one timeout measures the
 * runner, a second one — driven alone after the whole population — measures the
 * command. This file only says where a run lives in the report and how a second
 * timeout reads there.
 */
const TWICE = "did not finish in the budget, twice — the second time driven alone, after the scan";

interface Slot {
  readonly index: number;
  readonly key: string;
  readonly leaf: string;
  readonly argv: readonly string[];
}

export interface RedrivingDriver {
  /** Drive one run and append it; a timeout is queued for one more attempt. */
  driveInto(runs: LeafRun[], key: string, leaf: string, argv: readonly string[]): Promise<void>;
  /** Drive every queued run once more, in place. Returns the keys re-driven. */
  redriveTimeouts(runs: LeafRun[]): Promise<readonly string[]>;
}

export function createRedrivingDriver(deps: DriveDeps): RedrivingDriver {
  const redriver = createRedriver((slot: Slot) => driveOnce(slot.key, slot.leaf, slot.argv, deps));

  return {
    async driveInto(runs, key, leaf, argv) {
      runs.push((await redriver.drive({ index: runs.length, key, leaf, argv })).run);
    },
    async redriveTimeouts(runs) {
      const redriven = await redriver.redriveTimeouts();
      for (const { input, second } of redriven) {
        runs[input.index] = second.timedOut ? { ...second.run, detail: TWICE } : second.run;
      }
      return redriven.map(({ input }) => input.key);
    }
  };
}
