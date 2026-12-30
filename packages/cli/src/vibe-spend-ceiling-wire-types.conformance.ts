/**
 * THE DRIFT GATE for `vibe-spend-ceiling-wire-types.ts` — the organization's monthly
 * spend ceiling.
 *
 * Same mechanism as `vibe-wire-types.conformance.ts`. Compiled, never executed, and
 * unreachable from `src/index.ts`.
 *
 * `Data` is re-declared here rather than taken from `vibe-wire-vocabulary.conformance.ts`:
 * `wire-types-bundle.test.ts` requires every `.conformance.ts` to import `@nexusgpt/types`,
 * so a module reading the shared `VibeData` would carry that import unused, which
 * `unused-imports/no-unused-imports` reports and this package has no warning budget for.
 */

import type { TApi } from "@nexusgpt/types";

import type {
  ClearVibeSpendCeilingResponse,
  VibeSpendCeilingResponse
} from "./vibe-spend-ceiling-wire-types";
import { AGREES, type Mirrors, type Wire } from "./wire-conformance.types";

/** The response body of a tenant Vibe endpoint, unwrapped from its envelope. */
type Data<Op extends keyof TApi["Vibe"]> = Wire<
  TApi["Vibe"][Op] extends { Response: { data: infer D } } ? D : never
>;

const _get: Mirrors<
  "VibeSpendCeilingResponse (get)",
  VibeSpendCeilingResponse,
  Data<"GetSpendCeiling">
> = AGREES;

const _set: Mirrors<
  "VibeSpendCeilingResponse (set)",
  VibeSpendCeilingResponse,
  Data<"SetSpendCeiling">
> = AGREES;

const _clear: Mirrors<
  "ClearVibeSpendCeilingResponse",
  ClearVibeSpendCeilingResponse,
  Data<"ClearSpendCeiling">
> = AGREES;

/**
 * Nothing imports this module — it is compiled, never executed. The export
 * keeps `noUnusedLocals` from deleting the assertions' reason to exist.
 */
export const VIBE_SPEND_CEILING_WIRE_TYPES_CONFORM = [_get, _set, _clear] as const;
