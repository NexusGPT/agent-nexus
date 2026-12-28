// Every `!` below follows an explicit bounds or length check, or a regex match already
// tested for null. A widening `?? ""` would turn an impossible index into a SILENTLY
// EMPTY value, the exact false green this scanner exists to prevent.
/* eslint-disable @typescript-eslint/no-non-null-assertion -- see the note above */

import type { Command } from "commander";

/**
 * The bytes a caller reads from `--help`.
 *
 * `outputHelp()`, never `helpInformation()`. Every `Examples:` and `Notes:` block
 * in this CLI is an `addHelpText("after", …)` hook, and commander appends those
 * on the OUTPUT path only. A gate reading `helpInformation()` sees the generated
 * usage and options and NONE of the prose it claims to police — green by
 * construction, which is the exact false green this whole file is against.
 */
export function helpOf(cmd: Command): string {
  let captured = "";
  cmd.configureOutput({
    writeOut: (s: string) => {
      captured += s;
    },
    writeErr: (s: string) => {
      captured += s;
    }
  });
  cmd.outputHelp();
  return captured;
}

/**
 * Every `$ …` example in a help block, with wrapped lines rejoined.
 *
 * A long example is written across two lines with a trailing backslash, exactly
 * as it would be typed. Reading the first line alone yields a truncated command
 * that fails to parse — 4 false findings on the first run of this scanner, every
 * one a continuation no reader would ever have hit.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * 🚨 THE PREFIX RULE USED TO BE `$ nexus `, AND IT EXCLUDED THE HARDEST EXAMPLES
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * `nexus` is not always the first word of the line a reader copies. It sits
 * downstream of a pipe (`cat prompt.md | nexus agent create … --prompt -`) and
 * inside a command substitution (`eval "$(nexus auth switch work --session)"`).
 * Requiring the line to START with it dropped 22 printed invocations, measured
 * 2026-08-15 — and the exclusion was not random. TWELVE of the 22 were the
 * `-`-stdin forms (`--body -`, `--prompt -`, `--content -`, `--input -`,
 * `--file -`, `--message -`), because a document piped into a command is written
 * with the pipe on the same line. Those are exactly the examples a reader copies
 * rather than reads — the body shape is the hard part — and R1 could not see one
 * of them.
 *
 * NEX-3714 is the class: `task create`'s body example was reported unrunnable,
 * and the FIRST example on that command
 * (`$ cat task-prompt.md | nexus task create …`) was outside every rule here.
 *
 * So the population is now "a shell line that invokes `nexus`", and
 * `invocationsIn` does the extraction. A line that names no `nexus`
 * COMMAND — `$ rm ~/nexus/support-docs/notes/probe.md` names a path — yields no
 * invocation and is not one.
 */
export function examplesIn(help: string): string[] {
  const lines = help.split("\n").map((l) => l.trim());
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i]!;
    if (!line.startsWith("$ ")) continue;
    while (line.endsWith("\\") && i + 1 < lines.length) {
      line = `${line.slice(0, -1).trim()} ${lines[++i]!}`;
    }
    out.push(line);
  }
  return [...new Set(out)];
}
