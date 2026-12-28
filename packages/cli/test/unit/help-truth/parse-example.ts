import type { Command, CommanderError } from "commander";

import { inIsolatedProcess } from "./isolated-process";
import { walkTree } from "./walk-tree";

export type ParseOutcome =
  | {
      readonly kind: "ok";
      readonly operands: string[];
      /** The command the example SELECTED — not the help block it was found in. */
      readonly selected?: string;
      /** That command's own `<arg>` descriptions, in order. */
      readonly argumentDescriptions: string[];
    }
  | { readonly kind: "refused"; readonly code: string; readonly message: string };

/** Parses one example's argv, with the document its stdin carries. */
export type ExampleParser = (args: string[], stdin?: string) => Promise<ParseOutcome>;

/** What the replacement action was handed by the last parse. */
interface Selection {
  operands: string[];
  command: Command | undefined;
}

/**
 * Replace EVERY command's action with one that records what it was handed.
 *
 * Every command's, not only each leaf's: `nexus docs` has a real action AND
 * subcommands, and left in place it executes and fetches the live documentation
 * site into the test output.
 *
 * The replacement action is also how the positional OPERANDS are recovered.
 * Commander hands an action `(arg1, …, argN, options, command)`, so the leading
 * arguments are exactly what the caller typed in the `<id>` slots — which is what
 * rule 4 needs and what no amount of re-tokenising can reliably rebuild.
 */
function recordSelections(program: Command): { last: Selection; pathOf: Map<Command, string> } {
  const last: Selection = { operands: [], command: undefined };
  const pathOf = new Map<Command, string>();
  for (const node of walkTree(program)) {
    pathOf.set(node.cmd, node.path.join(" "));
    node.cmd.exitOverride();
    node.cmd.configureOutput({ writeOut: () => {}, writeErr: () => {} });
    node.cmd.action((...handed: unknown[]) => {
      last.command = handed[handed.length - 1] as Command;
      last.operands = handed.slice(0, Math.max(0, handed.length - 2)).flatMap((a) => {
        if (typeof a === "string") return [a];
        if (Array.isArray(a)) return a.filter((x): x is string => typeof x === "string");
        return [];
      });
    });
  }
  return { last, pathOf };
}

/** What commander refused, or nothing when it accepted the argv or printed help. */
async function refusalOf(program: Command, args: string[]): Promise<ParseOutcome | undefined> {
  try {
    await program.parseAsync(args, { from: "user" });
    return undefined;
  } catch (err) {
    const e = err as CommanderError;
    if (e?.code === "commander.helpDisplayed" || e?.code === "commander.version") return undefined;
    return {
      kind: "refused",
      code: e?.code ?? "threw",
      message: (e?.message ?? String(err)).replace(/^error:\s*/, "")
    };
  }
}

/**
 * A parser for many examples against ONE tree, with every action replaced.
 *
 * ── WHY ONE TREE ANSWERS FOR EVERY EXAMPLE ───────────────────────────────────
 *
 * Commander stores parsed option values on the `Command` objects, so a parse that
 * inherited them would let one example's arguments satisfy the next one's required
 * options and turn a real defect green. Commander 13 closes that itself: `parseAsync`
 * on the root, and the dispatch into every subcommand on the argv's path, first put
 * the option values back to what they were before that command was ever parsed
 * (`_prepareForParse` in its `lib/command.js`). Only commands on that path are read
 * by a parse, and this CLI's own writes into the option store — the `--body` backfill,
 * `--api-region` — land on that path too, so they are undone with the rest.
 *
 * ⚠️ THAT IS THE DEPENDENCY'S BEHAVIOUR AND NOT OURS, so it is held by a test rather
 * than by this paragraph: the two `CONTROL: … the next example's` arms in
 * `help-truth.test.ts` drive this function with a satisfied call and then the same
 * call unsatisfied, and go red if the second is ever accepted.
 *
 * The one thing a re-parse does not undo is a value parser that MUTATES its default
 * in place — `workspace search --frontmatter` pushes into its `[]`. That grows a list
 * nothing here reads, and an option with a default is never a missing one, so it
 * moves no verdict.
 */
export function exampleParser(program: Command): ExampleParser {
  const { last, pathOf } = recordSelections(program);

  return async (args, stdin = "") => {
    last.operands = [];
    last.command = undefined;
    const refusal = await inIsolatedProcess(stdin, () => refusalOf(program, args));
    if (refusal) return refusal;

    const registered =
      (last.command as unknown as { registeredArguments?: { description?: string }[] } | undefined)
        ?.registeredArguments ?? [];
    return {
      kind: "ok",
      operands: last.operands,
      selected: last.command ? pathOf.get(last.command) : undefined,
      argumentDescriptions: registered.map((a) => a.description ?? "")
    };
  };
}

/** One parse against a tree the caller owns. Many parses: {@link exampleParser}. */
export function parseExample(program: Command, args: string[], stdin = ""): Promise<ParseOutcome> {
  return exampleParser(program)(args, stdin);
}
