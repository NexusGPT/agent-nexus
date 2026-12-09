import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  budgetExpires,
  createRedriver,
  raceThenDrain,
  type TimedAttempt
} from "./driven-run-budget";

/**
 * The re-drive policy both driven gates rest on, proven on its own.
 *
 * The two gates prove it end to end — by plant, against the real CLI, at eight
 * real seconds a run. This spec pins the POLICY without that cost: the attempt
 * is a fake whose verdict the arm decides, and the race runs on a fake clock.
 *
 * The clock is fake because the arms assert an ORDER, and real timers do not keep
 * it. Node fires every due timer of one duration together, so on a stalled runner
 * the 25 ms drain fired ahead of a 40 ms run due before it: the stall guard's own
 * 25 ms interval, already due, took the drain with it.
 *
 * One property per `it`, because a failing arm aborts its block and the arms
 * below it would go unscored.
 */
const BUDGET_MS = 1_000;
/** When a late run settles: past the race, inside the drain. */
const LATE_MS = 1_600;

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

/** What `pending` answers, and how long after now, with the fake clock run to the end. */
async function timed<T>(pending: Promise<T>): Promise<{ answer: T; afterMs: number }> {
  const started = Date.now();
  const [outcome] = await Promise.all([
    pending.then((answer) => ({ answer, afterMs: Date.now() - started })),
    vi.runAllTimersAsync()
  ]);
  return outcome;
}

const never = new Promise<void>(() => undefined);
const done = Promise.resolve();

/** An attempt that answers from a script, one entry per call, and counts its calls. */
function scripted(script: ReadonlyArray<TimedAttempt<string>>): {
  attempt: (input: string) => Promise<TimedAttempt<string>>;
  calls: string[];
} {
  const calls: string[] = [];
  return {
    calls,
    attempt: async (input) => {
      const answer = script[calls.length];
      calls.push(input);
      if (answer === undefined) throw new Error(`attempt ${calls.length} was never scripted`);
      return answer;
    }
  };
}

describe("a run that is slow ONCE is re-driven and counts on its second attempt", () => {
  it("the first timeout is queued, and the second attempt's clean run is what stands", async () => {
    const { attempt, calls } = scripted([
      { run: "slow", timedOut: true },
      { run: "clean", timedOut: false }
    ]);
    const redriver = createRedriver(attempt);

    const first = await redriver.drive("slow-once");
    const redriven = await redriver.redriveTimeouts();

    expect(first.timedOut).toBe(true);
    expect(redriven.map(({ input, second }) => [input, second.run, second.timedOut])).toEqual([
      ["slow-once", "clean", false]
    ]);
    expect(calls).toEqual(["slow-once", "slow-once"]);
  });

  it("a run that finished in budget is never driven again", async () => {
    const { attempt, calls } = scripted([{ run: "clean", timedOut: false }]);
    const redriver = createRedriver(attempt);

    await redriver.drive("fast");

    expect(await redriver.redriveTimeouts()).toEqual([]);
    expect(calls).toEqual(["fast"]);
  });
});

describe("a run that can NEVER finish still counts — twice timed out, never more", () => {
  it("the second attempt times out too, and that is the verdict", async () => {
    const { attempt, calls } = scripted([
      { run: "hung", timedOut: true },
      { run: "hung", timedOut: true }
    ]);
    const redriver = createRedriver(attempt);

    await redriver.drive("repl");
    const redriven = await redriver.redriveTimeouts();

    expect(redriven.map(({ input, second }) => [input, second.timedOut])).toEqual([["repl", true]]);
    // ONCE more, never a loop: a third attempt would be re-running until green.
    expect(calls).toEqual(["repl", "repl"]);
  });
});

describe("raceThenDrain — a run that lost the race is given time to finish INSIDE the capture", () => {
  it("returns only after a late run has finished, so nothing of it outlives the capture", async () => {
    let finished = false;
    const late = new Promise<void>((resolve) => {
      setTimeout(() => {
        finished = true;
        resolve();
      }, LATE_MS);
    });
    const drained = raceThenDrain(late, BUDGET_MS).then((timedOut) => ({ timedOut, finished }));

    // `finished` is read the moment it returns, and it returns WHEN the run does,
    // not at the end of the drain's budget.
    expect(await timed(drained)).toEqual({
      answer: { timedOut: true, finished: true },
      afterMs: LATE_MS
    });
  });

  it("gives a run that never finishes exactly one more budget, then reports the timeout", async () => {
    expect(await timed(raceThenDrain(never, BUDGET_MS))).toEqual({
      answer: true,
      afterMs: BUDGET_MS * 2
    });
  });

  it("swallows a rejection that arrives after the race was lost — the run is already a timeout", async () => {
    const lateRefusal = new Promise<void>((_resolve, reject) => {
      setTimeout(() => reject(new Error("process.exit(1)")), LATE_MS);
    });
    expect(await timed(raceThenDrain(lateRefusal, BUDGET_MS))).toEqual({
      answer: true,
      afterMs: LATE_MS
    });
  });

  it("propagates a rejection that WINS the race, because a thrown command is data", async () => {
    await expect(raceThenDrain(Promise.reject(new Error("refused")), 60_000)).rejects.toThrow(
      "refused"
    );
  });

  it("is false, with no drain, when the run wins", async () => {
    expect(await raceThenDrain(done, 60_000)).toBe(false);
  });
});

describe("budgetExpires — the race itself", () => {
  it("is true when the budget wins", async () => {
    expect(await timed(budgetExpires(never, BUDGET_MS))).toEqual({
      answer: true,
      afterMs: BUDGET_MS
    });
  });

  it("is false when the run wins", async () => {
    expect(await budgetExpires(done, 60_000)).toBe(false);
  });

  it("propagates the run's rejection, because a thrown command is data", async () => {
    await expect(budgetExpires(Promise.reject(new Error("refused")), 60_000)).rejects.toThrow(
      "refused"
    );
  });
});
