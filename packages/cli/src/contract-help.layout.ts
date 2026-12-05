import type { Slot } from "./contract-help.types";
import { packLines } from "./util/pack-lines";

/**
 * THE TWO LAYOUT FACTS the contract `--help` block needs: how wide a wrapped
 * value list may run, and what a slot is called on the page.
 *
 * Separate from `contract-help.render.ts` so the rendering rule and the
 * typography it obeys can each be read on their own.
 */

const WRAP_AT = 76;

/**
 * Comma-joined values, wrapped at {@link WRAP_AT} columns including the indent.
 *
 * `WRAP_AT - indent.length` is what keeps "including the indent" true: `packLines`
 * measures CONTENT, so the indent is subtracted here rather than counted there.
 * No trailing comma — a wrapped value list reads as one list because it is
 * introduced by a `— one of:` line, unlike `wrap-members.ts`'s enumerations.
 */
export function wrapValues(values: readonly string[], indent: string): string[] {
  return packLines(values, WRAP_AT - indent.length, ", ").map((line) => indent + line);
}

export const SLOT_LABEL: Record<Slot, string> = {
  PathVars: "Path",
  Params: "Query",
  Body: "Body"
};
