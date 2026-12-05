import type { AwaitThreadResult, WaitForThreadResult } from "@agent-nexus/sdk";

import { waitDocumentFields } from "../../../wait-document-fields";

/**
 * Every outcome either of the SDK's two thread waits can end on.
 *
 * The two unions are NOT the same and the difference is real rather than an
 * oversight: `waitForThread` polls from the client and can stop on `generating`
 * under `until: "assistant-reply"`, which a single held request has no way to
 * report, so `AwaitThreadResult` has three members where `WaitForThreadResult`
 * has four. Both contain `timed-out`, which is the only member the derivation
 * below reads — so one function serves both verbs without flattening them.
 */
export type ThreadWaitOutcome = WaitForThreadResult["outcome"] | AwaitThreadResult["outcome"];

/**
 * THE PACKAGE'S WAITING KEYS, FOR A WAIT THE SDK REPORTS AS AN `outcome`.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * 🚨 A SECOND WAITING VOCABULARY IS THE SAME DEFECT `wait-document-fields.ts`
 *    WAS WRITTEN TO CLOSE, ARRIVING AS A DIVERGENCE INSTEAD OF AN ABSENCE.
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * `wait-document-fields.ts` exists because three verbs each wrote their own
 * answer to "what became of the wait" and a consumer could not ask one question
 * of all three. `prompt-assistant chat` routes through it, via `wait-document.ts`.
 * `get-thread --wait` and `await-thread` did not: they emit the SDK's own
 * `{thread, outcome, waitedMs}`, so of the three prompt-assistant verbs that wait,
 * TWO answered `outcome` and one answered `wait` — over the same `waitForThread`
 * result type, in the same command group. A script reading `.wait` across the CLI's
 * waiting verbs got an answer from four of them and `null` from these two.
 *
 * ── THE END STATE IS BOTH KEYS, AND THAT IS NOT A WAYPOINT ────────────────────
 *
 * 🔴 `outcome` IS NOT DEPRECATED AND MUST NOT BE, BECAUSE `wait` CANNOT CARRY IT.
 * `WaitDisposition` has three members and the only distinction it draws over a
 * wait that ran is timed-out versus not; `outcome` separates `terminal` from
 * `assistant-replied` from `generating`, and `wait-exit-code.ts` branches on
 * exactly that — `generating` is the outcome NEX-2923 was filed about, and no
 * projection onto `wait` can express it. So this is one fact at two
 * granularities, never two vocabularies: `wait` is a pure function of `outcome`,
 * computed here and nowhere else, so the two cannot disagree.
 *
 * Reshaping into `waitDocument` was the other candidate and it is a BREAKING
 * change wearing a tidy-up's clothes: that function returns
 * `{threadId, status, response, …}` and would delete `thread`, `outcome` and
 * `waitedMs` from two published `--json` documents. `COMPATIBILITY.md` puts the
 * per-command envelope shape in EVOLVING — additions land in any release,
 * removals only after a deprecation cycle — and `waitDocumentFields`' own `debt:`
 * marker names the next MAJOR as the first release that may drop a published key.
 * The spread is additive for that reason, not for convenience.
 *
 * ── WHY `waited` IS A LITERAL `true` ──────────────────────────────────────────
 *
 * Both call sites reach this only on a branch where a wait has already run:
 * `await-thread` waits unconditionally and has no flag to decline, and
 * `get-thread` reaches it only under `--wait`. `not-requested` is therefore
 * unreachable here, and the key ships anyway for the reason
 * `template-create.document.ts` gives at its own unconditional poll — a consumer
 * reading every waiting verb with one expression is the point.
 *
 * ⚠️ SO `get-thread` WITHOUT `--wait` CARRIES NO WAITING KEYS, deliberately. Its
 * document there is the thread resource itself, which is the route's own response
 * unnarrowed; the ABSENCE of the wait envelope is what "did not wait" looks like
 * on this verb, exactly as the absence of the whole `approval` object is on
 * `template create --submit`. Spreading `not-requested` into a passthrough
 * document would put three CLI-assembled keys inside the one shape a caller can
 * diff against `nexus api GET`.
 *
 * ── WHY EVERY NON-TIMEOUT OUTCOME IS `settled` ────────────────────────────────
 *
 * `wait-document.ts` makes this argument in full for the same `outcome` union and
 * it is not restated here: `settled` asks whether the poll reached its declared
 * target, never whether the answer was good news, and three of the four members
 * are the poll reaching it. A `failed` thread is `wait: "resolved"` with a failed
 * `status`, the same way a `failed` delivery is.
 */
export function threadWaitFields(outcome: ThreadWaitOutcome): Record<string, unknown> {
  // Both parameters are booleans, so the shared helper takes them by NAME:
  // transposed positionally they type-check and invert the document.
  return waitDocumentFields({ waited: true, settled: outcome !== "timed-out" });
}
