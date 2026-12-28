import { type Descriptor, pathVarsOf } from "./descriptors";
import { type FieldIssue, fieldIssues, isIdFormatIssue } from "./field-issues";
import { agreedIssues, type JudgedExample, routeName } from "./judged-command";
import { bump, type ScanTally } from "./scan-tally";
import { isPlaceholder } from "./tokenize";
import type { Violation } from "./violation";

/** One value a caller typed in a path slot. */
interface PathOperand {
  readonly index: number;
  readonly supplied: string;
  /** How many operands the example gave: a route with another arity is not this one. */
  readonly arity: number;
}

function pathIdIssues(route: Descriptor, { index, supplied, arity }: PathOperand): FieldIssue[] {
  const vars = pathVarsOf(route);
  const name = vars[index];
  if (!route.PathVars || vars.length !== arity || name === undefined) return [];
  return fieldIssues(route.PathVars, name, supplied).filter(isIdFormatIssue);
}

/**
 * Is this value resolved before the route sees it, so no format rule applies?
 *
 * An argument the CLI resolves client-side declares itself:
 * `.argument("<role>", "Role name or UUID")`. The route still wants a
 * UUID, and the help is still correct, because a lookup runs first.
 *
 * A token an upstream `xargs` REWRITES before the command runs is the other:
 * `… | xargs -I{} nexus prompt-assistant delete-thread {} --yes` sends
 * the id the previous stage printed, never the literal `{}`. It is exempt HERE and
 * NOT through `isPlaceholder`, which would hand it to R6 and report the shell's own
 * syntax as a placeholder the reader cannot run.
 */
function isResolvedBeforeTheRoute(judged: JudgedExample, operand: PathOperand): boolean {
  const description = judged.outcome.argumentDescriptions[operand.index] ?? "";
  return (
    /\bname or\b/i.test(description) ||
    (judged.substituted !== undefined && operand.supplied === judged.substituted)
  );
}

/**
 * R4 — a literal id in a path slot the route demands a format for.
 * R6 — a placeholder standing in a slot whose FORMAT is fixed.
 *
 * The reader cannot run `nexus x get <thing-id>` any more than they can
 * run `nexus x get thing-123`: the shell eats the angle brackets and
 * the route refuses the literal. Skipping both would certify a namespace
 * clean having waved through every path id it ships.
 */
function pathIdViolation(judged: JudgedExample, operand: PathOperand, text: string): Violation {
  const { command, example } = judged;
  const slot = `arg${operand.index}=${operand.supplied}`;
  const refused = `${example}\n      -> ${routeName(command.routes)} PathVars refuses ${text}`;
  if (!isPlaceholder(operand.supplied)) {
    return {
      command: command.label,
      rule: "R4-path-id-refused",
      key: `R4 ${slot}`,
      detail: refused
    };
  }
  return {
    command: command.label,
    rule: "R6-path-placeholder-unrunnable",
    key: `R6 ${slot}`,
    detail: `${refused}\n      the slot's format is fixed, so this placeholder is not runnable either`
  };
}

/**
 * R4 and R6, over every path operand of one example.
 *
 * Judged against the command the example SELECTED, never the help block it
 * sits in: a Notes block legitimately shows a sibling's invocation
 * ("read the ids first: nexus role responsibilities …"), and attributing
 * that to the owning command validates it against the wrong route.
 */
export function pathIdsAreAccepted(judged: JudgedExample, tally: ScanTally): Violation[] {
  const { command, outcome } = judged;
  if (outcome.selected !== undefined && outcome.selected !== command.label) return [];

  const arity = outcome.operands.length;
  // Does any resolved route actually CONSTRAIN these slots? It is what separates
  // "R4 asked and the answer was fine" from "R4 never asked", which produce the
  // identical silence. One counter per namespace carries each.
  const constrained = command.routes.some(
    (d) => d.PathVars !== undefined && pathVarsOf(d).length === arity
  );
  const namespace = command.node.path[0] ?? command.label;

  return outcome.operands.flatMap((supplied, index) => {
    const operand = { index, supplied, arity };
    const resolved = isResolvedBeforeTheRoute(judged, operand);
    if (constrained) {
      const waved = resolved || isPlaceholder(supplied);
      bump(waved ? tally.pathOperandsSkipped : tally.pathOperandsJudged, namespace);
    }
    if (resolved) return [];
    return agreedIssues(command.routes, (d) => pathIdIssues(d, operand)).map((issue) =>
      pathIdViolation(judged, operand, issue.text)
    );
  });
}
