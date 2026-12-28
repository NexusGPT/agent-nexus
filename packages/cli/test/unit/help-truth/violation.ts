/**
 * THE RULES' ONE OUTPUT. One pass over every command, one violation list.
 *
 * Each violation carries a stable {@link Violation.key} — the rule plus the
 * thing that broke, never a line number or a message — because the ledger is
 * keyed on it and a key that moves when prose is reflowed would make the ledger
 * rot on every unrelated edit.
 *
 * ── WHAT EACH RULE CAN AND CANNOT SEE ────────────────────────────────────────
 *
 * R1 and R5 are TOTAL: commander is the real parser, so an example it refuses is
 * an example a reader cannot run, with no judgement involved.
 *
 * R2, R3 and R4 reach only as far as the route resolves. Every command whose
 * route does not resolve is counted in `ScanReport.unresolvedCommands` and
 * reported, because "this arm is blind here" and "this arm found nothing here"
 * are the same silence otherwise.
 *
 * None of the seven can see a defect where the HELP IS HONEST AND THE PRODUCT IS
 * BROKEN — a documented value the server 500s on, a 2xx that does nothing, a
 * poll that never terminates. That class needs a live call and is out of reach
 * of anything static, by construction rather than by omission.
 */

export interface Violation {
  /** `workflow node create` — the command path a caller types. */
  readonly command: string;
  readonly rule: RuleId;
  /** Stable identity, used as the ledger key. */
  readonly key: string;
  /** What to read when it goes red: the example and the refusal, verbatim. */
  readonly detail: string;
}

export type RuleId =
  | "R0-no-example"
  | "R0-no-notes"
  | "R1-example-refused"
  | "R2-body-field-refused"
  | "R3-flag-id-refused"
  | "R4-path-id-refused"
  | "R5b-required-option-unexampled"
  | "R6-path-placeholder-unrunnable";

/**
 * Two examples on one command can break identically; the ledger wants one row.
 *
 * 🚨 THE SEPARATOR IS WRITTEN AS A BACKSLASH-u ESCAPE AND MUST STAY AN ESCAPE. It used to be a
 * RAW NUL byte, which is the same code unit at runtime and a different FILE:
 * `file(1)` reported this source as `data` rather than text, `grep` classified
 * it as binary, and a `grep` wrapper that suppresses binary matches then printed
 * NOTHING for every pattern — including controls like `the` and `export`. A
 * silent empty result on the gate's own source, with no error and no exit code
 * to notice. Pasting a literal NUL back in restores that.
 */
export function dedupe(list: readonly Violation[]): Violation[] {
  const seen = new Set<string>();
  const out: Violation[] = [];
  for (const v of list) {
    const id = `${v.command}\u0000${v.key}`;
    if (seen.has(id)) continue;
    seen.add(id);
    out.push(v);
  }
  return out;
}
