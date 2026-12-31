/**
 * THE DRIFT GATE for `vibe-deployment-wire-types.ts`.
 *
 * Same mechanism, same vocabulary as `vibe-wire-types.conformance.ts`: every
 * assertion is a `const` whose declared type is `true` only while the CLI's
 * hand-declared shape matches the endpoint contract, so `pnpm typecheck` fails
 * — naming the field — the day one of them drifts. Compiled, never executed,
 * and unreachable from `src/index.ts`.
 */

/**
 * The whole module as a TYPE namespace, so the contract's status unions can be
 * read in type position without importing a value — the bundle gate admits
 * `@nexusgpt/types` here and nowhere a published module can reach.
 */
import type * as NexusTypes from "@nexusgpt/types";

import type { WatchDeploymentStatus } from "./commands/apps/watch/watch-deployment-status";
import type {
  VibeBuildJobDto,
  VibeBuildJobStatus,
  VibeDeploymentDisplacerDto,
  VibeDeploymentDto
} from "./vibe-deployment-wire-types";
import { type SameMembers, type VibeData } from "./vibe-wire-vocabulary.conformance";
import { AGREES, type Mirrors } from "./wire-conformance.types";

type WireDeployment = VibeData<"GetDeployment">["deployment"];

/**
 * `organizationId` and `updatedAt` are on every row and are never rendered — the org is
 * the API key's, and a deployment is immutable after its terminal status. `shipGateMode`
 * is the app's setting captured on the row, printed by neither. `triggerSource`,
 * `createdByUserId` and `createdByName` are the console's "who shipped this" column;
 * the CLI's caller is the person asking.
 */
type DeploymentOmissions =
  | "organizationId"
  | "triggerSource"
  | "shipGateMode"
  | "createdByUserId"
  | "createdByName"
  | "updatedAt";

/**
 * `image` is mirrored AHEAD of the contract this package compiles against, so it
 * is held out of this assertion and into the next. Reds the day the contract
 * carries it, on a wire field the mirror omits: the `Omit` goes then, and
 * `_deploymentWithImage` with it.
 */
const _deployment: Mirrors<
  "VibeDeploymentDto",
  Omit<VibeDeploymentDto, "image">,
  WireDeployment,
  DeploymentOmissions
> = AGREES;

/**
 * THE ANSWER WITH `image`, as a backend ahead of this binary's contract sends it.
 * Reds when `VibeDeploymentDto.image` becomes required, loses its `null`, or
 * narrows `identifier` to a string: such an answer no longer satisfies the mirror.
 */
const _deploymentWithImage: Mirrors<
  "VibeDeploymentDto, answered with image",
  VibeDeploymentDto,
  WireDeployment & { image?: { identifier: string | null } | null },
  DeploymentOmissions
> = AGREES;

type WireBuildJob = NonNullable<VibeData<"GetDeployment">["buildJob"]>;

/**
 * Same two as the deployment above, for the same two reasons. `step` is the
 * console's progress label for a running build, and `steps` the console's step
 * history; the CLI's watch prints the status line and never a step. `runningAt`
 * is when the executor gave the build compute, for a console's elapsed-time
 * readout; the CLI prints a build's status and its final `durationMs`, never a
 * running clock. `finishedAt` is the end of that clock, for the console's
 * per-step timings, and the CLI renders no step.
 */
const _buildJob: Mirrors<
  "VibeBuildJobDto",
  VibeBuildJobDto,
  WireBuildJob,
  "organizationId" | "updatedAt" | "step" | "steps" | "runningAt" | "finishedAt"
> = AGREES;

/**
 * THE ANSWER WITHOUT `logsRef`. The field is leaving the build job's answer and
 * the client goes first, so the mirror is held to BOTH shapes: `_buildJob` above
 * against the contract that still sends the key, this one against the same
 * contract with the key optional — what a backend ahead of this binary answers.
 *
 * Reds when `VibeBuildJobDto.logsRef` goes back to a required `string`: an answer
 * that omits the key then no longer satisfies the mirror, and the third member
 * of the tuple says the mirror narrows a shared field. When the contract drops
 * the key outright, `_buildJob` reds instead and the mirror's field goes with it;
 * this assertion then reds too, on a wire field the mirror omits, and goes as well.
 */
const _buildJobWithoutLogsRef: Mirrors<
  "VibeBuildJobDto, answered without logsRef",
  VibeBuildJobDto,
  Omit<WireBuildJob, "logsRef"> & { logsRef?: string },
  "organizationId" | "updatedAt" | "step" | "steps" | "runningAt" | "finishedAt"
> = AGREES;

const _deploymentDisplacer: Mirrors<
  "VibeDeploymentDisplacerDto",
  VibeDeploymentDisplacerDto,
  NonNullable<WireDeployment["displacedBy"]>
> = AGREES;

/**
 * The two status vocabularies `colorizeStatus` keys its exhaustive Record by.
 * The DTOs hold `status: string` on purpose (see `VibeBuildJobStatus`), so
 * nothing about a shape comparison can see a status added upstream. The
 * membership itself has to be asserted. Without this, a new status compiles
 * clean and prints in no colour at all. Held to the READER lists, which lead
 * the database by a release (`status-read.schemas.ts`), so a status gets its
 * colour here before any backend can send it.
 */
const _deploymentStatuses: SameMembers<
  "WatchDeploymentStatus",
  WatchDeploymentStatus,
  NexusTypes.VibeDeploymentStatusReadValue
> = true;

const _buildJobStatuses: SameMembers<
  "VibeBuildJobStatus",
  VibeBuildJobStatus,
  NexusTypes.VibeBuildJobStatusReadValue
> = true;

/**
 * Nothing imports this module — it is compiled, never executed. The export
 * keeps `noUnusedLocals` from deleting the assertions' reason to exist.
 */
export const VIBE_DEPLOYMENT_WIRE_TYPES_CONFORM = [
  _deployment,
  _deploymentWithImage,
  _buildJob,
  _buildJobWithoutLogsRef,
  _deploymentDisplacer,
  _deploymentStatuses,
  _buildJobStatuses
] as const;
