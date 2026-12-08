/**
 * HOW MUCH OF THE `--json` POPULATION THE DRIVEN SCAN ACTUALLY REACHED — the
 * DENOMINATOR behind `json-one-document.ledger.ts`, not a violation count.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * THESE TWO NUMBERS RATCHET IN THE OPPOSITE DIRECTION FROM EVERY ROW IN THAT FILE
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * `json-one-document.ledger.ts` holds three maps of commands that BREAK the output
 * contract, each pinned to a ceiling that may only go DOWN: the violation is the
 * thing being driven to zero, and a map at zero is the strictest setting of a
 * ratchet. Nothing here is a violation. These two bound what the harness could
 * OBSERVE — one run it could not judge, one run that reached a real payload — so
 * `UNCHECKED_CEILING` falls as drivability improves and `PAYLOAD_FLOOR` rises.
 *
 * That is why they are their own file. A reader draining a violation row and a
 * reader improving the harness are doing opposite work, and a number answering
 * "how many commands are still wrong" sitting beside one answering "how many
 * commands did we manage to ask" invites each to be read as the other.
 *
 * 🔴 NOTHING IN A NUMBER'S NAME SAYS WHICH OF THE TWO IT IS — ONLY HOW IT IS USED
 * DOES. Both kinds are spelled `export const <NAME>_CEILING = <n>` and both are
 * compared with the same matcher, so the only test is what the number COUNTS:
 * things that are WRONG, or things that were MEASURED.
 *
 * Raising a bound on what is wrong admits another broken command, and is never how
 * a red build is fixed — the neighbouring file's three maps are that kind, which is
 * why its own header says deleting a line is never the cure either. Moving a bound
 * on what was measured is the measurement changing, and is the ordinary cost of
 * reaching more of the population. The two therefore want opposite reviews, and
 * keeping them in two files is what stops one file's rule being applied to the
 * other's number by a reader who only read the identifier.
 *
 * `json-one-document.test.ts` consumes both, beside the ledgers next door.
 */

/**
 * Runs no clause could check at all.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * THE FIRST PASS COUNTED 153 HERE, AND ALMOST NONE OF THE DROP IS NEW COVERAGE.
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * The first pass counted 153 runs as an unmeasured shadow: 93 `silent` plus 59
 * `error-path` plus one `undrivable`. That was the honest reading of ONE clause
 * — none of those runs reaches a success payload, because the harness feeds them
 * synthesized arguments a real command rightly refuses.
 *
 * It was the wrong reading of the CONTRACT. Those runs were not unobserved; they
 * were observed on a clause nothing was checking. 59 already answered with a
 * proper error document — measured, and compliant. 93 answered with prose on
 * stderr — measured, and RED. Calling all 153 "unmeasured" flattened a passing
 * majority and a failing majority into one number that looked like ignorance.
 *
 * So the shadow is redefined to what it always should have been: a run checked
 * by NEITHER clause — it produced no document, and it did not fail either.
 * `error-path` leaves the shadow because a compliant error document is a
 * measurement, not an absence.
 *
 * A CEILING rather than an equality, so improving drivability is never blocked
 * by this file; only losing coverage is. A run counts as `undrivable` only after
 * a second timeout, driven alone (`util/driven-run-budget.ts`), so a slow runner
 * cannot reach it.
 *
 * The stdin-reading commands — `eval conv new`'s authoring REPL and `auth
 * login`'s prompter — sat here only because the harness gave them a pipe that
 * never closed. Every driven run now gets a stdin already at EOF
 * (`util/closed-stdin.ts`), which is what a scripted caller hands
 * them, and both end on it as they are built to.
 */
export const UNCHECKED_CEILING = 0;

/**
 * The floor on runs that reached a real payload document.
 *
 * 347 when this landed. Far enough below that only a broken harness crosses it —
 * the ratchets that bite are the violation ceilings in
 * `json-one-document.ledger.ts`, never this floor.
 */
export const PAYLOAD_FLOOR = 300;
