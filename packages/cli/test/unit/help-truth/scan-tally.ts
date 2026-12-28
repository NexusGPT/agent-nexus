/** What the rules count while they judge. `ScanReport` documents each figure. */
export interface ScanTally {
  examplesChecked: number;
  truncated: number;
  statedStdinDocuments: number;
  stdinBodiesJudged: number;
  unstatedStdinBodies: number;
  requiredOptionsExamined: number;
  readonly pathOperandsJudged: Map<string, number>;
  readonly pathOperandsSkipped: Map<string, number>;
}

export function newScanTally(): ScanTally {
  return {
    examplesChecked: 0,
    truncated: 0,
    statedStdinDocuments: 0,
    stdinBodiesJudged: 0,
    unstatedStdinBodies: 0,
    requiredOptionsExamined: 0,
    pathOperandsJudged: new Map(),
    pathOperandsSkipped: new Map()
  };
}

/** One counter per namespace, created on first use. */
export function bump(counter: Map<string, number>, namespace: string): void {
  counter.set(namespace, (counter.get(namespace) ?? 0) + 1);
}
