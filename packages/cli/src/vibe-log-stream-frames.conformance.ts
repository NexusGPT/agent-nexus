/**
 * THE DRIFT GATE for the `vibe apps logs --follow` SSE FRAME UNION, split out of
 * `vibe-log-wire-types.conformance.ts` because it is a different comparison.
 *
 * That file gates the log PAGE — a line, the pipeline verdict, the response
 * envelope and the request ceilings — all of them objects, compared as field
 * sets. This one gates the live STREAM: a discriminated union, which has to be
 * compared arm by arm (see below) and whose contract has no `TApi` entry at all.
 * Mechanism and vocabulary are unchanged, and every assertion here is typed
 * `true` only while the CLI's hand-declared shape matches the contract, so
 * `pnpm typecheck` fails naming the field the day one drifts. Compiled, never
 * executed, unreachable from `src/index.ts`.
 */

import type * as NexusTypes from "@nexusgpt/types";

import type { VibeAppLogStreamEndReason, VibeAppLogStreamFrame } from "./vibe-log-wire-types";
import { type SameMembers } from "./vibe-wire-vocabulary.conformance";
import { AGREES, type Mirrors, type Wire } from "./wire-conformance.types";

/**
 * The SSE frame union, arm by arm.
 *
 * `Mirrors` compares object KEYS, and `keyof` a union is only the keys every arm
 * shares — which for a discriminated union is `type` alone. Comparing the unions
 * whole would therefore assert almost nothing while looking thorough. Extracting
 * each arm on its discriminant is what makes `lines`, `reason` and `message`
 * actually get checked.
 *
 * The frame contract has no `TApi` entry by design — the stream sits outside the
 * codegen — so this reads the Zod schema's own output type. `["_output"]` rather
 * than `z.infer<…>` because it needs no `zod` import, which this package does not
 * have even as a devDependency.
 */
type WireStreamFrame = Wire<(typeof NexusTypes.VibeAppLogStreamEventSchema)["_output"]>;
type ArmOf<TUnion, TType extends string> = Extract<TUnion, { type: TType }>;

const _logFrameLines: Mirrors<
  "VibeAppLogStreamFrame(lines)",
  ArmOf<VibeAppLogStreamFrame, "lines">,
  ArmOf<WireStreamFrame, "lines">
> = AGREES;

const _logFrameEnd: Mirrors<
  "VibeAppLogStreamFrame(end)",
  ArmOf<VibeAppLogStreamFrame, "end">,
  ArmOf<WireStreamFrame, "end">
> = AGREES;

const _logFrameError: Mirrors<
  "VibeAppLogStreamFrame(error)",
  ArmOf<VibeAppLogStreamFrame, "error">,
  ArmOf<WireStreamFrame, "error">
> = AGREES;

/** Every `type` the wire union spells, and no others. */
type Discriminants<TUnion> = TUnion extends { type: infer TType } ? TType : never;

const _logFrameDiscriminants: SameMembers<
  "VibeAppLogStreamFrame",
  Discriminants<VibeAppLogStreamFrame>,
  Discriminants<WireStreamFrame>
> = true;

/**
 * The end reasons, so a second reason added upstream fails here rather than
 * arriving as a value the CLI's own union calls impossible.
 */
const _logEndReasons: SameMembers<
  "VIBE_APP_LOG_STREAM_END_REASONS",
  VibeAppLogStreamEndReason,
  (typeof NexusTypes.VIBE_APP_LOG_STREAM_END_REASONS)[number]
> = true;

/** Compiled, never executed; the export keeps `noUnusedLocals` off the assertions. */
export const VIBE_LOG_STREAM_FRAME_WIRE_TYPES_CONFORM = [
  _logFrameLines,
  _logFrameEnd,
  _logFrameError,
  _logFrameDiscriminants,
  _logEndReasons
] as const;
