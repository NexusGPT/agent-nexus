// Every `!` below follows an explicit bounds or length check, or a regex match already
// tested for null. A widening `?? ""` would turn an impossible index into a SILENTLY
// EMPTY value, the exact false green this scanner exists to prevent.
/* eslint-disable @typescript-eslint/no-non-null-assertion -- see the note above */

/**
 * Split an example the way a shell would, so the tokens are what commander gets.
 *
 * ⚠️ `<` and `>` are NOT redirects here. `--baseline <run-uuid>` is this CLI's
 * placeholder convention and appears in hundreds of examples; treating `>` as a
 * redirect truncated 6 of them mid-flag and produced 6 false "required option not
 * specified" findings on the first run. A real redirect in this corpus is always
 * written ` > file`, so the cut requires whitespace BEFORE the operator.
 */
export function tokenize(command: string): { argv: string[]; truncated: boolean } {
  const line = command.replace(/^\$\s*/, "");
  const argv: string[] = [];
  let cur = "";
  let started = false;
  let quote: '"' | "'" | null = null;
  let truncated = false;

  const flush = (): void => {
    if (started) argv.push(cur);
    cur = "";
    started = false;
  };

  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!;
    if (quote) {
      if (ch === quote) quote = null;
      else {
        cur += ch;
        started = true;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      started = true;
      continue;
    }
    if (ch === "\\" && i + 1 < line.length) {
      cur += line[++i];
      started = true;
      continue;
    }
    if (ch === "#" || ch === "|" || ch === ";" || (ch === "&" && line[i + 1] === "&")) {
      truncated = true;
      break;
    }
    if (ch === ">" && (i === 0 || /\s/.test(line[i - 1]!))) {
      truncated = true;
      break;
    }
    if (/\s/.test(ch)) {
      flush();
      continue;
    }
    cur += ch;
    started = true;
  }
  flush();
  return { argv, truncated };
}

/**
 * A token no reader would paste verbatim, so no format rule may judge it.
 *
 * Three shapes, all measured in the shipped help: the `<agent-uuid>` convention;
 * an ELIDED id, written `4444...` because the full UUID would not fit the line (5
 * false findings before this arm existed); and the literal `null`, which several
 * commands document as the sentinel that moves a thing to the root.
 */
export function isPlaceholder(token: string): boolean {
  if (token === "" || token === "null") return true;
  if (/^<.*>$/.test(token)) return true;
  return token.includes("...") || token.includes("…");
}
