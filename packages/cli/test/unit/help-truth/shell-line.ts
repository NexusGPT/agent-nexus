/** Split on `|` that is not inside quotes. Quotes are KEPT for re-tokenising. */
export function pipelineStages(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let quote: '"' | "'" | null = null;
  for (const ch of line) {
    if (quote) {
      cur += ch;
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
      continue;
    }
    if (ch === "|") {
      out.push(cur);
      cur = "";
      continue;
    }
    cur += ch;
  }
  out.push(cur);
  return out;
}

/**
 * The inside of every `$( … )`, so a substituted invocation is still one.
 *
 * `cfg=$(nexus agent-tool get … --json | jq -c '.config')` and
 * `eval "$(nexus auth switch work --session)"` both run a real command that a
 * reader will hit, and in both the `nexus` token is buried in a word rather than
 * standing alone — so neither is found by looking at argv positions.
 */
export function substitutions(line: string): { inner: string[]; masked: string } {
  const inner: string[] = [];
  let masked = "";
  for (let i = 0; i < line.length; i++) {
    if (line[i] !== "$" || line[i + 1] !== "(") {
      masked += line[i];
      continue;
    }
    let depth = 1;
    let j = i + 2;
    for (; j < line.length && depth > 0; j++) {
      if (line[j] === "(") depth++;
      else if (line[j] === ")") depth--;
    }
    if (depth > 0) {
      masked += line[i]; // unbalanced: not a substitution, leave it alone
      continue;
    }
    inner.push(line.slice(i + 2, j - 1));
    // 🚨 THE OUTER LINE KEEPS ONE TOKEN WHERE THE SUBSTITUTION WAS, because a
    // shell hands the outer command ONE argument here however many words the
    // inner one spans. `--name $(nexus x get 1)` unquoted otherwise tokenises
    // into four, and the outer command is then refused for excess arguments —
    // a defect in the scanner reported as a defect in the help.
    masked += "$SUBSTITUTION";
    i = j - 1;
  }
  return { inner, masked };
}
