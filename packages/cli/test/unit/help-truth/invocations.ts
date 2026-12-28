// Every `!` below follows an explicit bounds or length check, or a regex match already
// tested for null. A widening `?? ""` would turn an impossible index into a SILENTLY
// EMPTY value, the exact false green this scanner exists to prevent.
/* eslint-disable @typescript-eslint/no-non-null-assertion -- see the note above */

import { pipelineStages, substitutions } from "./shell-line";
import { tokenize } from "./tokenize";
import { echoedDocument, xargsReplacement } from "./upstream-stage";

/** One `nexus …` invocation lifted out of the shell line that prints it. */
export interface Invocation {
  /** Everything after the `nexus` token — what commander is handed. */
  readonly argv: string[];
  /** A `#`, `;`, `&&` or ` >` cut the tail of this invocation short. */
  readonly truncated: boolean;
  /**
   * What an upstream stage puts on this command's stdin, when the example says
   * so. `echo '<doc>' | nexus …` states it exactly; `cat file.json | nexus …`
   * does not, and `undefined` is that difference rather than an empty document.
   */
  readonly stdin?: string;
  /**
   * The token an upstream `xargs` REWRITES before this command ever runs — `{}`
   * under `xargs -I{}`. Whatever the previous stage printed goes there, so the
   * token itself never reaches the CLI and no format rule may judge it.
   */
  readonly substituted?: string;
}

/**
 * Every `nexus …` invocation a printed example contains.
 *
 * A shell line can hold more than one — `cfg=$(nexus agent-tool get …)` on one
 * line, the command that uses `$cfg` on the next — and each is separately
 * runnable, so each is separately checked.
 *
 * A stage counts as an invocation when one of its TOKENS is exactly `nexus`.
 * Substring matching would promote `rm ~/nexus/support-docs/…` into a command
 * and then report the refusal of a path as a help defect.
 */
export function invocationsIn(example: string): Invocation[] {
  const line = example.replace(/^\$\s*/, "");
  const { inner, masked } = substitutions(line);
  const out: Invocation[] = [];
  for (const candidate of [masked, ...inner]) {
    const stages = pipelineStages(candidate);
    for (let i = 0; i < stages.length; i++) {
      const { argv, truncated } = tokenize(stages[i]!);
      const at = argv.indexOf("nexus");
      if (at === -1) continue;
      out.push({
        argv: argv.slice(at + 1),
        // A pipe AFTER the invocation (`… --json | jq`) cut its tail; a pipe
        // BEFORE it did not, and the old tokenizer reported the second as a
        // truncation because it counted pipes rather than position.
        truncated: truncated || i < stages.length - 1,
        stdin: i > 0 ? echoedDocument(stages[i - 1]!) : undefined,
        // Read from the xargs prefix ONLY, never from the invocation's own
        // flags: `nexus … -I x` is this CLI's argument, not the shell's.
        substituted: xargsReplacement(argv.slice(0, at))
      });
    }
  }
  return out;
}
