import { packLines } from "../../../util/pack-lines";

/**
 * Wrap a member list at `width`, indenting every continuation line.
 *
 * `width` is handed to `packLines` UNCHANGED, because this function's contract
 * never counted the indent: `role-namespace-index.ts` slices the first line's
 * indent back off to make room for an area label, so the indent is not part of
 * the measured column here. `contract-help.layout.ts` subtracts its own.
 */
export function wrapMembers(members: readonly string[], indent: string, width: number): string {
  const lines = packLines(members, width, ", ");

  // The trailing comma is what says the list CONTINUES. Without it a wrapped
  // enumeration reads as several complete lists, which is the one thing this
  // block exists to prevent — a caller who stops at line one has an
  // incomplete vocabulary and no way to know it.
  return lines
    .map((line, at) => `${indent}${at === lines.length - 1 ? line : `${line},`}`)
    .join("\n");
}
