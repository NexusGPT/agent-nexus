import { packLines } from "../../../util/pack-lines";
import { CONTINUATION } from "./key-column";

/**
 * Render a closed union's members as a quoted alternation.
 *
 * Read off a `Record<Union, true>` for the reason the whole file exists: a value
 * added to the union is a compile error at the record rather than a `--help`
 * that omits it.
 *
 * `width` goes to `packLines` UNCHANGED: `CONTINUATION` prefixes the continuation
 * lines through the JOIN rather than the measured column, so it is not part of
 * the width this function has always promised. The trailing `|` says the
 * alternation continues, exactly as `wrap-members.ts`'s comma does.
 */
export function renderUnion(members: Record<string, true>, width = Infinity): string {
  const quoted = Object.keys(members).map((member) => JSON.stringify(member));
  const lines = packLines(quoted, width, "|");

  return lines
    .map((line, at) => (at === lines.length - 1 ? line : `${line}|`))
    .join(`\n${CONTINUATION}`);
}
