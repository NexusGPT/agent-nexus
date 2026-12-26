/**
 * THE `set` VERB'S FLAG SURFACE, DECLARED ONCE — flag, option key, body key.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * WHY THIS IS A TABLE AND NOT ONE `if` BLOCK PER FLAG
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * The record view prints one override/effective PAIR per cap column and `set`
 * registers one flag per column it can write. Those two sets have to correspond,
 * and one `if` block per flag inside the action relates them to nothing: each
 * block repeats its own flag name, option key and body key, so a column added to
 * the view with no flag, or a flag registered with a mistyped option key, is
 * invisible. The second is worse, because commander accepts the flag and the
 * action reads `undefined` from a property nothing fills, so the value is
 * silently dropped and the PATCH succeeds with the column untouched. That shape
 * is attractive — it is shorter to write for one flag than a table is — and it
 * is what this replaces.
 *
 * So the four columns are declared here, ONCE, and
 * `record-view-and-set-flags-correspond.test.ts` holds this table against the
 * two surfaces it has to agree with:
 *
 *   · the options commander actually registered on `set` — read off the real
 *     root program, including `attributeName()`, which is commander's own
 *     computation of the property it fills. The `.option()` calls stay
 *     hand-written for exactly that reason: generating them from this table
 *     would make that arm assert a tautology.
 *   · the override keys {@link CONSUMPTION_CAP_RECORD_FIELDS} prints.
 *
 * The action builds its body by iterating this table, so "the flag is handled"
 * needs no gate — it is true by construction.
 */

import type { VibeOrgConsumptionCapResponse } from "../../../admin-vibe-cost-safety-wire-types";

export interface CapSetFlag {
  /** The long flag, in commander's own spelling, as `.option()` declares it. */
  readonly flag: string;
  /**
   * The property commander fills on the action's options object.
   *
   * Hand-written and CHECKED rather than derived: the gate compares it against
   * `Option#attributeName()`, so a typo here is a red row and never a flag that
   * parses and is thrown away.
   */
  readonly option: string;
  /** The PATCH body key the parsed value is sent under. */
  readonly body: keyof VibeOrgConsumptionCapResponse;
}

export const CAP_SET_FLAGS = [
  { flag: "--compute", option: "compute", body: "computeMinCap" },
  { flag: "--build", option: "build", body: "buildMinCap" },
  { flag: "--egress", option: "egress", body: "egressMbCap" },
  { flag: "--backup", option: "backup", body: "backupMinCap" }
] as const satisfies readonly CapSetFlag[];

export type CapSetOptionKey = (typeof CAP_SET_FLAGS)[number]["option"];
export type CapSetBodyKey = (typeof CAP_SET_FLAGS)[number]["body"];

/**
 * Override columns the record view prints that `set` registers NO flag for.
 *
 * 🔴 EMPTY, AND EMPTY IS THE ONLY STATE THAT NEEDS NO JUSTIFICATION. Every
 * override column the view prints is writable from `set`, and every column the
 * PATCH contract accepts — `SetVibeOrgConsumptionCapBodySchema` in
 * NexusGPT/nexus `packages/types/src/api/domains/admin/zadmin-vibe-consumption-cap.ts` declares
 * all FOUR — has a flag in {@link CAP_SET_FLAGS}. So there is nothing an operator
 * can read from this CLI and not write through it.
 *
 * 🚨 A NAME ADDED HERE IS A COLUMN THE CLI CAN READ AND NOT WRITE, so it is a
 * DECLARATION rather than a classification of "fine": it names the gap, it does
 * not excuse it, and it carries its reason beside it. The set is declared instead
 * of the exemption living inside an arm precisely so it cannot rot — the gate
 * requires every member to be a column the view still prints AND to have no
 * entry in {@link CAP_SET_FLAGS}, so a member that gains a flag reds and asks for
 * its deletion, and a member whose column leaves the view reds too.
 *
 * ⚠️ A NAME ADDED HERE ALSO REDS `no override column is unwritable` IN THE GATE,
 * and that is deliberate. Declaring a gap is otherwise the cheapest way to
 * silence `every override column the view prints has a flag` — a one-word edit
 * that turns the arm this whole table exists for green over an unwritable
 * column. That red is the price of the declaration, and the spec says what to do
 * with it.
 *
 * Annotated rather than `as const`: an empty `as const` is `readonly []`, whose
 * element type is `never`, so the gate's two honesty arms would narrow their
 * callback parameter to `never` and a member added later would be the first
 * thing ever typechecked here. The annotation states what a member must be while
 * the set is empty.
 */
export const CAP_OVERRIDES_WITH_NO_FLAG: readonly (keyof VibeOrgConsumptionCapResponse)[] = [];
