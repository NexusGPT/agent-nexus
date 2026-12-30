/**
 * Parsing one tri-state cap flag. Reached only by `set`.
 */

import type { CapPatchValue } from "../../../admin-vibe-cost-safety-wire-types";
import { AdminCliError } from "../../../util/admin-errors";

/**
 * The largest value a cap column can hold. PostgreSQL `INTEGER` is 32-bit
 * signed, so 2^31-1.
 *
 * Hand-declared rather than imported: this package publishes standalone and
 * `@nexusgpt/types` cannot be a runtime dependency, which is the trade
 * `COST_SAFETY_STATUS_VALUES` documents in
 * `admin-vibe-cost-safety-wire-types.ts`. Like that copy, this one fails
 * before the HTTP call and names the bound in the refusal — it does not
 * enforce the policy. `SetVibeOrgConsumptionCapBodySchema` in `@nexusgpt/types`
 * is what enforces it, and refuses the same values with a 400.
 *
 * 🔴 NOTHING KEEPS THE TWO NUMBERS IN SYNC, AND NO `.conformance.ts` GATE IN
 * THIS PACKAGE CAN. Those gates are TYPE-level and `.max()` does not change
 * `z.infer`, so a drifting bound is invisible to every one of them. It drifts
 * only if a migration widens a cap column, and then this copy refuses a value
 * the server would accept — loudly, naming the ceiling, which is the safe
 * direction.
 *
 * debt: a second copy of a number the contract also carries.
 *       Upgrade trigger: a migration widening any cap column to `BigInt`.
 */
const CAP_COLUMN_MAX = 2_147_483_647;

/**
 * Parse a tri-state cap flag value. Returns:
 *   - null  for the literal string "none" (case-insensitive)
 *   - the parsed integer for anything else
 *
 * Throws `AdminCliError.localValidation` on NaN / negative / non-integer, and
 * on a value past `CAP_COLUMN_MAX`. Those are two refusals rather than one on
 * purpose: 3000000000 IS a non-negative integer, so widening the condition
 * below would hand the operator a message that is false about their input. The
 * out-of-range message names the ceiling, which is the only thing that makes
 * the refusal actionable.
 *
 * The caller is responsible for deciding whether to put the result in the
 * body (because the flag was present) or skip it (because the flag was
 * omitted). This function never sees the omitted case.
 */
export function parseCapFlag(flag: string, raw: string): CapPatchValue {
  if (raw.trim().toLowerCase() === "none") return null;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed < 0) {
    throw AdminCliError.localValidation(
      `Invalid ${flag} value "${raw}". Expected a non-negative integer or "none".`
    );
  }
  if (parsed > CAP_COLUMN_MAX) {
    throw AdminCliError.localValidation(
      `${flag} value "${raw}" is too large. The cap column is a 32-bit integer, so the maximum is ${CAP_COLUMN_MAX}.`
    );
  }
  return parsed;
}
