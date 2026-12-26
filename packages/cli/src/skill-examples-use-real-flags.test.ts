import { eachOrRefuse } from "@nexusgpt/types-testing/each-or-refuse";
import { shrinkOnlyLedger } from "@nexusgpt/types-testing/shrink-only-ledger";
import { describe, expect, it } from "vitest";

import { buildRootProgram, VERSION } from "./root-program";
import { bundledSkillTexts, flaggedExamplesIn, knownCommands } from "./skill-example-flags.testkit";
import {
  EXAMPLES_WITH_AN_UNKNOWN_FLAG,
  EXAMPLES_WITH_AN_UNKNOWN_FLAG_CEILING
} from "./skill-examples-use-real-flags.ledger";

/**
 * A command the bundled skills teach takes the flags they write it with.
 *
 * The skills are written in another repository and shipped by this package, so a flag can be
 * renamed here, or guessed there, and nothing else compares the two. A reader who follows such
 * an example gets `unknown option` on the first try, and an agent then guesses the next flag.
 */
const known = knownCommands(buildRootProgram(VERSION));

describe("the bundled skills", () => {
  const examples = bundledSkillTexts().flatMap((text) => flaggedExamplesIn(text, known));

  const gate = shrinkOnlyLedger({
    population: "bundled skill examples that name a flag their command does not take",
    findings: examples.flatMap(({ file, command, unknown }) =>
      unknown.map((flag) => `${file} · ${command} ${flag}`)
    ),
    keyOf: (key) => key,
    ledgerCounts: EXAMPLES_WITH_AN_UNKNOWN_FLAG,
    ceiling: EXAMPLES_WITH_AN_UNKNOWN_FLAG_CEILING,
    remedy:
      "Read `nexus <command> --help` for the real flag. If a new pin brought the example, fix it " +
      "in NexusGPT/claude-code-skills-nexus and pin that commit. If a command changed here, keep " +
      "the old flag as a deprecated alias, or fix the skills first.",
    drainProofControl: {
      name: "examples written with at least one flag",
      size: examples.length,
      floor: 1_000
    }
  });

  it.each(
    eachOrRefuse(
      gate.checks.map((check) => [check.name, check] as const),
      "the arms shrinkOnlyLedger emits for the bundled skill examples"
    )
  )("%s", (_name, check) => {
    expect(check.actual, check.message).toEqual(check.expected);
  });
});

describe("the reader of an example", () => {
  const read = (text: string) =>
    flaggedExamplesIn({ file: "a.md", text }, known).map(({ command, flags, unknown }) => ({
      command,
      flags,
      unknown
    }));

  it.each([
    ["a shell line", "nexus execution list --workflow w1 --json", ["--workflow", "--json"]],
    ["a line that continues", "nexus execution list \\\n  --workflow w1", ["--workflow"]],
    ["prose", "Run `nexus execution list --workflow <id>`, then `x --y`.", ["--workflow"]],
    ["the first of two", "nexus execution list --workflow w1 | jq --raw-output .", ["--workflow"]]
  ])("finds the wrong flag in %s", (_label, text, flags) => {
    expect(read(text)).toEqual([{ command: "execution list", flags, unknown: ["--workflow"] }]);
  });

  it.each([
    ["the command's own flag", "nexus execution list --workflow-id w1"],
    ["a flag of the root", "nexus execution list --profile p"],
    ["a flag inside a quoted value", 'nexus execution list --workflow-id "--workflow"'],
    ["an argument before the flags", "nexus agent-tool list agent-1 --json"]
  ])("accepts %s", (_label, text) => {
    expect(read(text).map(({ unknown }) => unknown)).toEqual([[]]);
  });

  it.each([
    ["a command with no flag", "nexus execution list"],
    ["another program", "gh pr list --workflow w1"],
    ["a command the CLI does not have", "nexus no-such-command --workflow w1"]
  ])("does not judge %s", (_label, text) => {
    expect(read(text)).toEqual([]);
  });
});
