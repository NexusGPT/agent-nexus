import { flagValuesIn } from "./flag-values";
import type { JudgedCommand } from "./judged-command";
import type { ExampleParser } from "./parse-example";
import type { ExampleInvocation } from "./printed-help";
import { bodyFieldsAreAccepted } from "./rule-body-fields";
import { exampleIsRefused } from "./rule-example-parses";
import { flagIdsAreAccepted } from "./rule-flag-ids";
import { helpIsExampled } from "./rule-help-is-exampled";
import { pathIdsAreAccepted } from "./rule-path-ids";
import { requiredOptionsAreExampled } from "./rule-required-options";
import type { ScanTally } from "./scan-tally";
import type { Violation } from "./violation";

/** R1 to R4 and R6, over one printed invocation. */
async function judgeExample(
  command: JudgedCommand,
  invocation: ExampleInvocation,
  parse: ExampleParser,
  tally: ScanTally
): Promise<Violation[]> {
  const { argv, stdin } = invocation;
  if (argv.includes("--help") || argv.includes("-h")) return [];
  if (invocation.truncated) tally.truncated++;
  tally.examplesChecked++;
  if (stdin !== undefined) tally.statedStdinDocuments++;

  const outcome = await parse(argv, stdin ?? "");
  // An example that cannot parse produces no request to check.
  if (outcome.kind === "refused")
    return exampleIsRefused(command.label, invocation, outcome, tally);
  // Counted once per command by `blindSpotsIn`.
  if (command.routes.length === 0) return [];

  const judged = { ...invocation, command, outcome, flags: flagValuesIn(argv) };
  return [
    ...bodyFieldsAreAccepted(judged, tally),
    ...flagIdsAreAccepted(judged),
    ...pathIdsAreAccepted(judged, tally)
  ];
}

/**
 * Every rule over one command.
 *
 * One printed line can hold more than one invocation — a `$(…)` that computes
 * an argument, then the command that uses it — and each is separately
 * runnable, so each is separately judged.
 */
export async function judgeCommand(
  command: JudgedCommand,
  parse: ExampleParser,
  tally: ScanTally
): Promise<Violation[]> {
  const violations = [...helpIsExampled(command), ...requiredOptionsAreExampled(command, tally)];
  for (const invocation of command.invocations) {
    violations.push(...(await judgeExample(command, invocation, parse, tally)));
  }
  return violations;
}
