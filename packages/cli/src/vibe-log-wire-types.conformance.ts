/**
 * THE DRIFT GATE for the log PAGE shapes in `vibe-log-wire-types.ts`
 * (`--follow`’s SSE frame union is `vibe-log-stream-frames.conformance.ts`) — the mechanism and vocabulary of
 * `vibe-wire-types.conformance.ts`: each `const` is typed `true` only while the
 * CLI's hand-declared shape matches the contract, so `pnpm typecheck` fails,
 * naming the field, the day one drifts. Unreachable from `src/index.ts`.
 */

import type * as NexusTypes from "@nexusgpt/types";

import type {
  GetVibeAppLogsResponse,
  VIBE_LOG_WIRE_MAX_CONTAINS_LENGTH,
  VIBE_LOG_WIRE_MAX_LIMIT,
  VibeLogColor,
  VibeLogLineDto,
  VibeLogPipelineHealthDto
} from "./vibe-log-wire-types";
import {
  type SameLiteral,
  type SameMembers,
  type VibeData
} from "./vibe-wire-vocabulary.conformance";
import { AGREES, type Mirrors } from "./wire-conformance.types";

// ============================================================
// Runtime logs — the page, the follow, and the three ceilings
// ============================================================

const _logLine: Mirrors<"VibeLogLineDto", VibeLogLineDto, VibeData<"GetAppLogs">["lines"][number]> =
  AGREES;

/**
 * The pipeline verdict, field by field. `status` and `reason` are deliberately
 * wider (`string`) on the CLI side — `Mirrors` compares KEYS, so it holds the
 * field set in lockstep while leaving the published binary tolerant of a value
 * a newer platform adds.
 */
const _logPipeline: Mirrors<
  "VibeLogPipelineHealthDto",
  VibeLogPipelineHealthDto,
  NonNullable<VibeData<"GetAppLogs">["pipeline"]>
> = AGREES;

const _getAppLogs: Mirrors<
  "GetVibeAppLogsResponse",
  GetVibeAppLogsResponse,
  VibeData<"GetAppLogs">
> = AGREES;

const _logColors: SameMembers<
  "VIBE_LOG_COLORS",
  VibeLogColor,
  (typeof NexusTypes.VibeLogColorSchema)["_output"]
> = true;

/**
 * The two numeric ceilings, compared as LITERAL types.
 *
 * This works only because both constants are declared as bare numeric literals,
 * which TypeScript widens to a literal type on a `const`. `VIBE_LOG_GATEWAY_MAX_RANGE_MS`
 * is `7 * 24 * 60 * 60 * 1000` — a computed expression, inferred as `number` — so
 * it cannot be gated this way and is mirrored by reading instead, with that said
 * out loud where the CLI declares it (`util/log-window.ts`).
 *
 * `SameLiteral` checks BOTH directions on purpose. A one-way `extends` would pass
 * vacuously the day the upstream type widens to `number`, which is the exact
 * moment the gate stops meaning anything.
 */
const _maxLimit: SameLiteral<
  "VIBE_LOG_WIRE_MAX_LIMIT",
  typeof VIBE_LOG_WIRE_MAX_LIMIT,
  typeof NexusTypes.VIBE_LOG_GATEWAY_MAX_LIMIT
> = true;

const _maxContains: SameLiteral<
  "VIBE_LOG_WIRE_MAX_CONTAINS_LENGTH",
  typeof VIBE_LOG_WIRE_MAX_CONTAINS_LENGTH,
  typeof NexusTypes.VIBE_LOG_GATEWAY_MAX_CONTAINS_LENGTH
> = true;

/** Compiled, never executed; the export keeps `noUnusedLocals` off the assertions. */
export const VIBE_LOG_WIRE_TYPES_CONFORM = [
  _logLine,
  _logPipeline,
  _getAppLogs,
  _logColors,
  _maxLimit,
  _maxContains
] as const;
