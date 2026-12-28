// Every `!` below follows an explicit bounds or length check, or a regex match already
// tested for null. A widening `?? ""` would turn an impossible index into a SILENTLY
// EMPTY value, the exact false green this scanner exists to prevent.
/* eslint-disable @typescript-eslint/no-non-null-assertion -- see the note above */

import { tokenize } from "./tokenize";

/** The document an upstream `echo '<doc>'` stage puts on stdin, if it is one. */
export function echoedDocument(stage: string): string | undefined {
  const { argv } = tokenize(stage);
  if (argv[0] !== "echo") return undefined;
  const words = argv.slice(1).filter((w) => w !== "-n" && w !== "-e");
  return words.length > 0 ? words.join(" ") : undefined;
}

/**
 * The token `xargs` will REPLACE with each line it reads, if this stage is one.
 *
 * `… | xargs -n1 -I{} nexus prompt-assistant delete-thread {} --yes` is a
 * genuinely runnable line whose `{}` is never sent: xargs rewrites it per input
 * line, so the id the route receives is whatever the previous stage printed.
 * Judging `{}` against the slot's UUID format reports the SCANNER'S reading of a
 * shell feature as a defect in the help — the same class as the unquoted `$( … )`
 * masking above, and it arrived the same way, from a printed example that only
 * became visible once the population widened.
 *
 * Both spellings every xargs accepts: `-I<repl>` and `-I <repl>`, plus `-i` and
 * GNU's `--replace`, whose replacement defaults to `{}`.
 */
export function xargsReplacement(argv: readonly string[]): string | undefined {
  if (argv[0] !== "xargs") return undefined;
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i]!;
    if (token.startsWith("-I") && token.length > 2) return token.slice(2);
    if (token === "-I") return argv[i + 1];
    if (token.startsWith("--replace=")) return token.slice("--replace=".length);
    if (token === "-i" || token === "--replace") return "{}";
  }
  return undefined;
}
