import type { JudgedCommand } from "./judged-command";
import type { ScanTally } from "./scan-tally";
import type { Violation } from "./violation";

/**
 * R5b — a required option this command never shows in an example.
 *
 * ⚠️ THIS RULE CORRECTLY REPORTS ZERO, AND ZERO IS WHY IT NEEDS A COUNTER.
 * R1 already refuses any example that omits a required option, so on a tree
 * where R1 is clean R5b is entailed and finds nothing. "Entailed" and "never
 * executed" produce the identical output, so the gate floors
 * `ScanReport.requiredOptionsExamined` instead of reading the zero as
 * evidence. An assertion nobody proved ran is not an assertion.
 */
export function requiredOptionsAreExampled(
  { node, label, invocations }: JudgedCommand,
  tally: ScanTally
): Violation[] {
  if (!node.isLeaf || invocations.length === 0) return [];
  const violations: Violation[] = [];
  for (const option of node.cmd.options) {
    if (!option.mandatory || !option.long) continue;
    tally.requiredOptionsExamined++;
    const named = invocations.some(
      (i) => i.example.includes(`${option.long} `) || i.example.includes(`${option.long}=`)
    );
    if (named) continue;
    violations.push({
      command: label,
      rule: "R5b-required-option-unexampled",
      key: `R5b ${option.long}`,
      detail: `${option.long} is required and appears in none of the ${invocations.length} example(s)`
    });
  }
  return violations;
}
