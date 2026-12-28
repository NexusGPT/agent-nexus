import { isHiddenCommand } from "../../../src/command-universe";
import type { JudgedCommand } from "./judged-command";
import type { Violation } from "./violation";

/**
 * R0 — a leaf a caller lands on must show a runnable example and Notes.
 *
 * This is the TRIPWIRE for R1–R4 as much as a rule of its own: every one of
 * them iterates examples, so a command with none satisfies all four
 * vacuously. A gate whose population can silently become empty is the false
 * green this folder exists to prevent, one command at a time.
 *
 * A HIDDEN command is exempt from R0 and from R0 only, because nothing
 * lists one and no reader browses to it. The exemption applies to nothing
 * today — the tree carries no hidden command — and it is kept rather than
 * deleted because the reasoning is about what a reader is SHOWN, which does
 * not change with the population. A hidden command's examples and flags are
 * still judged by R1-R4.
 */
export function helpIsExampled({ node, label, help, invocations }: JudgedCommand): Violation[] {
  if (!node.isLeaf || isHiddenCommand(node.cmd)) return [];
  const violations: Violation[] = [];
  if (invocations.length === 0) {
    violations.push({
      command: label,
      rule: "R0-no-example",
      key: "R0-no-example",
      detail: "no `nexus …` invocation in --help, so rules 1-4 cannot see this command"
    });
  }
  if (!help.includes("Notes:")) {
    violations.push({
      command: label,
      rule: "R0-no-notes",
      key: "R0-no-notes",
      detail: "no `Notes:` block in --help"
    });
  }
  return violations;
}
