/**
 * THE ONE GREEDY LINE FILL THIS PACKAGE OWNS.
 *
 * Pack `tokens` into lines no wider than `width`, joining what shares a line
 * with `separator` and breaking BEFORE the token that would overflow.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * IT PACKS. IT DOES NOT PRESENT — AND THAT SEAM IS WHY THE CONVERGENCE IS A
 * REFACTOR RATHER THAN A SURFACE CHANGE.
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * Four sites wrote this loop separately: `wrapValues` in
 * `contract-help.layout.ts`, `wrapMembers` and `renderUnion` under
 * `commands/role/body-shapes/`, and the private `wrap` in
 * `probe-barrier-help.ts`. They were measured against each other before any of
 * them was touched, on three questions:
 *
 *   - THE UNIT. All four pack elements of a sequence of strings. Three are handed
 *     one already; `probe-barrier-help.ts` splits a sentence on single spaces
 *     first. That split is a TOKENISATION and it stays at the call site, which
 *     is the only reason the four reduce to one loop.
 *   - THE WIDTH. All four compare `String.prototype.length` — UTF-16 code units
 *     — against a number. None measures bytes, code points or display cells, so
 *     none is correct for a full-width or combining character, and this function
 *     inherits that exactly rather than quietly improving it.
 *   - AN OVER-LONG SINGLE TOKEN. All four emit it ALONE, unsplit, overflowing.
 *     That is the `line !== ""` conjunct below, and it is deliberate: a broken
 *     identifier is not greppable, and a help page that is one column too wide
 *     is readable.
 *
 * They disagreed only on what goes BETWEEN and AFTER items — a separator, a
 * trailing comma or pipe that marks the list as continuing, an indent, a
 * continuation prefix, and whether the result is lines or one string. Every one
 * of those stays with its caller.
 *
 * 🔴 `width` IS THE CONTENT WIDTH, AND TWO OF THE FOUR CALLERS COUNTED THEIR
 * INDENT INSIDE IT WHILE TWO DID NOT. That asymmetry is real and is PRESERVED,
 * not reconciled: a caller whose own contract measured the indent passes
 * `WRAP_AT - indent.length`, and a caller whose `width` argument never counted
 * the indent passes it straight through. Reconciling them here would move the
 * break column at two of the four sites, which is published `--help` bytes.
 * Byte-equality at all four was proven by rendering every node of the real
 * commander tree before and after.
 */
export function packLines(tokens: readonly string[], width: number, separator: string): string[] {
  const lines: string[] = [];
  let line = "";

  for (const token of tokens) {
    const candidate = line === "" ? token : `${line}${separator}${token}`;
    // `line !== ""` is what lets a token wider than `width` through on its own.
    if (candidate.length > width && line !== "") {
      lines.push(line);
      line = token;
    } else {
      line = candidate;
    }
  }

  if (line !== "") lines.push(line);
  return lines;
}
