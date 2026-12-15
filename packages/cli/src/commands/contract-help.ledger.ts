/**
 * THE ROLLOUT LEDGER for contract-generated help — DATA ONLY.
 *
 * One entry per namespace that has been converted, naming the v1 descriptors it
 * calls. `contract-help.namespaces.ts` pairs each entry with the registrar that
 * hangs it off a program; the generator reads this file alone.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * 🚨 THIS FILE IMPORTS NOTHING, AND THAT IS THE WHOLE REASON IT EXISTS
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * The ledger and the registrars used to be one module. A registrar is a VALUE,
 * so naming 39 of them made that module import all 39 command files, and every
 * one of those imports its own `<namespace>.contract.generated.ts` — the very
 * artifacts the generator writes. Reading the ledger therefore required the
 * generator's own output to already exist.
 *
 * That is invisible in ordinary use, because the output is committed and always
 * on disk. It is fatal to the one check that exists to prove the output is
 * current: `scripts/generated-drift.mjs` DELETES a target's committed files
 * before re-running its generator, precisely so a generator that silently does
 * nothing leaves deletions rather than comparing files against themselves. With
 * the ledger carrying registrars, that deletion made the generator fail to LOAD:
 *
 *   Error: Cannot find module './analytics.contract.generated'
 *   Require stack:
 *     - src/commands/analytics.ts
 *     - src/commands/contract-help.namespaces.ts
 *
 * The generator was already two-phase for this reason — it writes first and
 * imports `contract-binding` afterwards — but the ledger import sat BEFORE the
 * write, because the write needs the list. Splitting the data out is what
 * actually lets phase 1 run against a wiped tree, which is the state the drift
 * check always puts it in.
 *
 * ⚠️ SO: THIS FILE IMPORTS ITS OWN DATA PARTS AND NOTHING ELSE. The list lives in
 * `contract-help.ledger.part-<n>.ts`, contiguous slices concatenated here in order,
 * so every consumer iterates exactly the sequence one list would give it. Each part
 * imports NOTHING — not a type, not a constant, not a registrar — so phase 1 still
 * loads against a wiped generated tree. `contract-help.ledger.test.ts` fails on any
 * import here that is not a part, and on any import at all inside a part, because
 * an `import type` is erased today and one refactor away from not being. Anything
 * that needs a value belongs in `contract-help.namespaces.ts`. A new namespace goes
 * in the last part; a part nearing the CLI's 150-line ceiling gives way to a new
 * part rather than a raised row.
 *
 * ── CONVERTING A NAMESPACE TAKES TWO PASSES, AND THE ORDER IS FORCED ─────────
 *
 *   1. Add the entry to the last part AND its registrar in `contract-help.namespaces.ts`,
 *      with no bindings in the command file yet, then run
 *      `pnpm --filter @agent-nexus/cli run gen:contract-help`. That WRITES
 *      `<namespace>.contract.generated.ts`.
 *   2. Then bind the flags in the command file against the constants that file
 *      now exports, and run the generator again plus the suite.
 *
 * Binding first cannot work: the command file would import a generated module
 * that does not exist. Between the two passes the gate is legitimately red on
 * "binds at least one command per namespace" — that is the half-finished state,
 * not a failure.
 *
 * REMOVING an entry is never how a build is fixed. A namespace whose flags stop
 * matching the contract is the exact event this ledger exists to catch.
 *
 * ── Why an explicit list and not a sweep over every namespace ───────────────
 *
 * Because a sweep would be red from the first commit to the last and would be
 * deleted long before it went green — the reasoning `help-completeness.test.ts`
 * records for its own list.
 *
 * 🚨 THE DENOMINATOR IS NOT WRITTEN DOWN HERE, AND THE REASON IS THAT IT WAS.
 * This header said 46, derived as "64 top-level names MINUS the 18 hidden
 * `upgrade` aliases". Both halves aged: `known-issues` landed, the tree went to
 * 65 top-level names and 47 visible namespaces, and the sentence carried on
 * reading like a measurement. Worse, the missing namespace was in NO list at
 * all — so the ratio was wrong in the numerator too, and nothing said so.
 *
 * `test/unit/contract-blocked-audit.ts` now derives the whole partition and
 * fails on a namespace that is in neither this ledger, nor
 * `UNCONTRACTED_NAMESPACES`, nor a `BLOCKED_DESCRIPTORS` leaf. Read the ratio
 * off it, never off a comment:
 *
 *   pnpm --filter @agent-nexus/cli exec tsx test/unit/contract-blocked-audit.ts
 *
 * The count of hidden aliases is likewise not stated anywhere that matters: the
 * census filters with `isHiddenCommand`, so a nineteenth alias changes the
 * output rather than falsifying a sentence.
 */

import { CONTRACT_HELP_LEDGER_PART_1 } from "./contract-help.ledger.part-1";
import { CONTRACT_HELP_LEDGER_PART_2 } from "./contract-help.ledger.part-2";
import { CONTRACT_HELP_LEDGER_PART_3 } from "./contract-help.ledger.part-3";
import { CONTRACT_HELP_LEDGER_PART_4 } from "./contract-help.ledger.part-4";
import { CONTRACT_HELP_LEDGER_PART_5 } from "./contract-help.ledger.part-5";

/** One converted namespace and the `ZPublicApiV1` keys its leaves call. */
export interface LedgerEntry {
  /** The top-level command name, e.g. `analytics`. */
  readonly namespace: string;
  /** Keys into `ZPublicApiV1`. Sorted by the generator, never by hand. */
  readonly descriptors: readonly string[];
}

export const GENERATED_NAMESPACE_LEDGER = [
  ...CONTRACT_HELP_LEDGER_PART_1,
  ...CONTRACT_HELP_LEDGER_PART_2,
  ...CONTRACT_HELP_LEDGER_PART_3,
  ...CONTRACT_HELP_LEDGER_PART_4,
  ...CONTRACT_HELP_LEDGER_PART_5
] as const satisfies readonly LedgerEntry[];

/**
 * The namespace names, as a literal union.
 *
 * `contract-help.namespaces.ts` keys its registrar map by this, so a namespace
 * added here without a registrar — or a registrar named for a namespace that is
 * not here — is a compile error rather than a runtime hole. That is what keeps
 * the split from becoming two lists that drift.
 */
export type GeneratedNamespaceName = (typeof GENERATED_NAMESPACE_LEDGER)[number]["namespace"];
