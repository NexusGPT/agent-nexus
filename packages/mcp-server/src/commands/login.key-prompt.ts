/**
 * The one question `nexus-mcp login` asks, and the spelling its refusals quote.
 *
 * Its own file because TWO modules quote it and NEITHER owns it: the gate in
 * `login.ask-gate.ts`, which fires when no stream can carry the question, and
 * the input-ended path in `login.read-key.ts`, which fires when nothing can
 * answer it. Importing one from the other would make whichever lost the toss
 * depend on a sibling it has nothing else to do with, and a copy in each would
 * let the question and the refusals that name it drift apart.
 */

/** The question itself, with the trailing punctuation a prompt carries. */
export const KEY_PROMPT = "Paste your API key (nxs_...): ";

/**
 * {@link KEY_PROMPT} as a refusal quotes it — without the trailing punctuation a
 * prompt carries and a sentence does not.
 *
 * Derived rather than written out a second time, so there is one spelling of the
 * question in this package and the refusals cannot name a question nobody asks.
 */
export const PROMPTED_FOR = KEY_PROMPT.replace(/[\s:]+$/, "");
