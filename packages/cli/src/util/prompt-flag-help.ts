/**
 * A PROMPT FLAG'S OWN DESCRIPTION, IN ONE PLACE, FOR EVERY GATED SITE.
 *
 * ── WHY IT IS NOT WRITTEN OUT AT THE FOUR `.option(...)` CALLS ──────────────
 *
 * Four copies of one sentence drift silently. A reader comparing two `--help`
 * screens side by side sees the difference; a reader on ONE screen never does,
 * and that is the reader this sentence exists for. The sentence describes
 * `./prompt-file-input.ts`'s behaviour, so it changes exactly when that
 * behaviour changes, and a single declaration is what makes those two one act.
 *
 * ── WHY IT IS ITS OWN FILE RATHER THAN A CONST BESIDE THE GATE ──────────────
 *
 * It started beside the gate and took that file to 156 lines against the
 * `max-lines` cap of 150 for `packages/cli/src/util/**`. That cap is configured
 * with `skipComments: false` and the `.oxlintrc.json` comment above it states
 * the act it prescribes: *"the addition that does not fit is the signal to
 * split, which is the whole point."* So this is the split, and it is a real
 * seam rather than a line-count dodge — HELP COPY and the RESOLUTION it
 * describes are different concerns with different readers, and two of the four
 * sites need only one of them. `agent/update.command.ts` declares the flag and
 * never resolves a value, so it imports this and not the gate.
 *
 * ── THE TAIL IS INTERPOLATED, NOT REPEATED ──────────────────────────────────
 *
 * The entries differ only in the noun, and that is the whole of the
 * difference. Spelling the tail twice would reintroduce, at two copies, the
 * drift this file exists to remove at four.
 *
 * 🔴 EVERY SPELLING HERE MUST KEEP THE CLAUSE `'-' for stdin`. `readsStdin` in
 * `./one-stdin-reader.ts` detects a stdin-capable option by its PLACEHOLDER
 * (`/-or-{1,2}>/` over `option.flags`) OR by that clause in the DESCRIPTION, and
 * `refuseMultipleStdinReaders` is what stops two flags both claiming the one
 * standard input — an invocation that otherwise exits 0 having sent nothing.
 * The `<file-or-->` placeholder carries it here too, so the clause is currently
 * belt AND braces; a future reword of the metavar would make it load-bearing
 * alone, which is why it is stated as a requirement rather than as a nicety.
 */

const PROMPT_FLAG_HELP_TAIL =
  "literal text, a .md/.txt path (REFUSED if unreadable), or '-' for stdin";

export const PROMPT_FLAG_HELP = {
  system: `System prompt: ${PROMPT_FLAG_HELP_TAIL}`,
  task: `Task prompt: ${PROMPT_FLAG_HELP_TAIL}`,
  inboundCall: `Added to the prompt on calls the agent RECEIVES, "" to remove: ${PROMPT_FLAG_HELP_TAIL}`,
  outboundCall: `Added to the prompt on calls the agent PLACES, "" to remove: ${PROMPT_FLAG_HELP_TAIL}`
} as const;
