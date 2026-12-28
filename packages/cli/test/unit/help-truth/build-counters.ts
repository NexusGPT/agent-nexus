/**
 * How many trees have been built, and how much origin recording they paid for.
 *
 * ⚠️ MODULE-LEVEL AND MONOTONIC, so a reader is never handed a figure whose
 * population is "whatever ran before me". `runHelpTruthScan` snapshots these
 * on entry and reports its own DELTA, which is what makes the reported numbers a
 * measurement of the scan rather than of the file that happens to import it.
 */
let programBuilds = 0;
let originRecordingBuilds = 0;
let stackCaptures = 0;

/** One reading of the build counters. Deltas of two readings bound one scan. */
export interface BuildCounters {
  /** Every `buildProgram` call, whatever it asked for. */
  readonly programBuilds: number;
  /** Those of them that recorded origins — the expensive kind. */
  readonly originRecordingBuilds: number;
  /** `new Error().stack` captures: the cost itself, not a proxy for it. */
  readonly stackCaptures: number;
}

/**
 * The counters as they stand right now.
 *
 * This is the instrument the cost gate reads. It is deliberately a count and not a
 * duration: this package's suite runs on a pool whose run-to-run spread is wide
 * enough that any duration ceiling is either loose enough to guard nothing or tight
 * enough to red on a quiet tree. A build count cannot vary with load, so it can be
 * pinned exactly — and `command-universe.test.ts` makes the same choice for the
 * lazy-help getter for the same reason.
 */
export function buildCounters(): BuildCounters {
  return { programBuilds, originRecordingBuilds, stackCaptures };
}

/** The difference of two readings: what happened between them. */
export function countersSince(before: BuildCounters): BuildCounters {
  return {
    programBuilds: programBuilds - before.programBuilds,
    originRecordingBuilds: originRecordingBuilds - before.originRecordingBuilds,
    stackCaptures: stackCaptures - before.stackCaptures
  };
}

export function countBuild(recordsOrigins: boolean): void {
  programBuilds++;
  if (recordsOrigins) originRecordingBuilds++;
}

export function countStackCapture(): void {
  stackCaptures++;
}
