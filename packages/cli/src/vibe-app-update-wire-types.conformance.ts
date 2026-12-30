/**
 * THE DRIFT GATE for `vibe-app-update-wire-types.ts`.
 *
 * Same mechanism as `vibe-wire-types.conformance.ts`, whose header owns it in full,
 * and the same per-arm split as `vibe-deployment-trigger-wire-types.conformance.ts`:
 * `keyof` a union yields only the keys every arm shares, so each arm is asserted on
 * its own or the check degenerates to comparing `{ status }` with `{ status }`.
 */

import type { TApi } from "@nexusgpt/types";

import type { UpdateVibeAppResponse } from "./vibe-app-update-wire-types";
import type { VibeUnlistedVariant } from "./vibe-unlisted-variant";
import type {
  ListedArms,
  UnlistedArmAdmitted,
  VibeEnvelopedOp
} from "./vibe-wire-vocabulary.conformance";
import { AGREES, type Mirrors, type Wire } from "./wire-conformance.types";

/** Re-declared rather than imported: `vibe-wire-types.conformance.ts` owns why. */
type VibeData<Op extends VibeEnvelopedOp> = Wire<
  TApi["Vibe"][Op] extends { Response: { data: infer D } } ? D : never
>;

type WireUpdate = ListedArms<VibeData<"UpdateApp">, "status">;
type UpdatedArm = { status: "updated" };
type PriceArm = { status: "price_confirmation_required" };

const _updated: Mirrors<
  "UpdateVibeAppResponse (updated)",
  Extract<UpdateVibeAppResponse, UpdatedArm>,
  Extract<WireUpdate, UpdatedArm>
> = AGREES;

const _priceQuestion: Mirrors<
  "UpdateVibeAppResponse (price_confirmation_required)",
  Extract<UpdateVibeAppResponse, PriceArm>,
  Extract<WireUpdate, PriceArm>
> = AGREES;

const _quote: Mirrors<
  "VibeAppSizeQuoteResponse",
  Extract<UpdateVibeAppResponse, PriceArm>["quote"],
  VibeData<"QuoteAppSize">
> = AGREES;

/** Every arm above is non-empty: an `Extract` that yields `never` satisfies every assertion. */
const _armsNonEmpty: [
  [Extract<WireUpdate, UpdatedArm>] extends [never]
    ? ["the wire update union has no updated arm — the check above compares nothing"]
    : true,
  [Extract<WireUpdate, PriceArm>] extends [never]
    ? ["the wire update union has no price arm — the check above compares nothing"]
    : true
] = [true, true];

/** A status a newer backend adds: the update flow prints the server's word for it. */
const _updateUnlisted: UnlistedArmAdmitted<
  "UpdateVibeAppReadResponse",
  VibeUnlistedVariant<"status">,
  VibeData<"UpdateApp">,
  "status"
> = true;

/** Compiled, never executed; the export keeps `noUnusedLocals` from deleting the assertions. */
export const VIBE_APP_UPDATE_WIRE_TYPES_CONFORM = [
  _updated,
  _priceQuestion,
  _quote,
  _armsNonEmpty,
  _updateUnlisted
] as const;
