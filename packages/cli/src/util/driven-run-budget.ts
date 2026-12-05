/**
 * The per-run budget for a gate that DRIVES real commands in-process, and the
 * one re-drive that keeps a slow machine from reading as a stuck command.
 *
 * Shared by the one-document gate (`commands/json-one-document/`) and the
 * destructive-confirmation gate (`destructive-confirmation.drive-one.ts`): both
 * race a command's promise against this budget, and both used to treat a
 * single lost race as a fact about the COMMAND.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * ONE TIMEOUT IS A MEASUREMENT OF THE RUNNER. TWO, ALONE, ARE ONE OF THE COMMAND.
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * Promotion #10700 went red on the one-document gate with three `undrivable`
 * runs over a ceiling of two, on a job that ran the spec in 238 s where a green
 * one took 155 s. So a run that misses its budget is queued and driven ONCE
 * MORE, after the whole population, with nothing else in flight; only a second
 * timeout is a verdict. A command that genuinely cannot finish times out both
 * times, so nothing is hidden — it is only no longer confused with a slow run.
 *
 * "Nothing else in flight" is enforced, not assumed: a command's promise has no
 * cancel, so an attempt that lost its race keeps running. It is given one more
 * budget to finish INSIDE the driver's capture — {@link raceThenDrain} — so a late
 * `process.exit` still meets the neutraliser, late output lands in its own run,
 * and a late `process.exitCode` is read and discarded rather than saved by the
 * next run as its "previous" value. Draining after the capture is restored hands
 * a late `process.exit` the real one, which ends the test worker.
 *
 * debt: an attempt STILL pending after the drain runs with the real process
 *       streams and `process.exit`. It is idle — waiting on input nobody sends —
 *       so nothing reaches them; one that wakes after two budgets and exits
 *       ends the worker.
 *       Upgrade trigger: a driven gate's worker dies mid-scan with no failing test.
 */
export const RUN_BUDGET_MS = 8_000;

/**
 * Race one run against the budget. `true` when the BUDGET won.
 *
 * A rejection from the run propagates, because a thrown command is data the
 * caller classifies. The timer is cleared whichever side wins, so a run that
 * finishes in 40 ms leaves no 8-second timer behind it.
 */
export async function budgetExpires(
  run: Promise<unknown>,
  budgetMs = RUN_BUDGET_MS
): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const expiry = new Promise<boolean>((resolve) => {
    timer = setTimeout(() => resolve(true), budgetMs);
    timer.unref?.();
  });
  try {
    return await Promise.race([run.then(() => false), expiry]);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * {@link budgetExpires}, and on a lost race one more budget for the run to
 * finish on its own. Call it while the driver's capture is still IN PLACE —
 * the whole point is that nothing is restored until this returns.
 *
 * Only the first race can reject; a rejection after the run lost is a late
 * command's own business and is swallowed, since the run is already a timeout.
 */
export async function raceThenDrain(
  run: Promise<unknown>,
  budgetMs = RUN_BUDGET_MS
): Promise<boolean> {
  if (!(await budgetExpires(run, budgetMs))) return false;
  await budgetExpires(
    run.then(
      () => undefined,
      () => undefined
    ),
    budgetMs
  );
  return true;
}

/** One driven attempt: what it measured, and whether the budget won. */
export interface TimedAttempt<R> {
  readonly run: R;
  /** The budget expired first, and a second budget to settle was spent. */
  readonly timedOut: boolean;
}

/** A queued input and what its second, solitary attempt measured. */
export interface Redriven<I, R> {
  readonly input: I;
  readonly second: TimedAttempt<R>;
}

export interface Redriver<I, R> {
  /** Drive once. A timeout is queued for one more attempt after the population. */
  drive(input: I): Promise<TimedAttempt<R>>;
  /** Drive every queued input once more, in queue order, alone. */
  redriveTimeouts(): Promise<ReadonlyArray<Redriven<I, R>>>;
}

/**
 * Wrap a gate's own single attempt in the policy above. The attempt must race
 * through {@link raceThenDrain}, so it returns only once a late command has
 * finished or a second budget has passed.
 */
export function createRedriver<I, R>(
  attempt: (input: I) => Promise<TimedAttempt<R>>
): Redriver<I, R> {
  const queued: I[] = [];

  return {
    async drive(input) {
      const first = await attempt(input);
      if (first.timedOut) queued.push(input);
      return first;
    },
    async redriveTimeouts() {
      const out: Array<Redriven<I, R>> = [];
      for (const input of queued) out.push({ input, second: await attempt(input) });
      return out;
    }
  };
}
