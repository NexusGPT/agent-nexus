// The workspace schemas are reached through the package root, not through
// `/public-api-v1`: `public/v1/contract/workspaces.ts` imports them from
// `api/domains/workspaces/schemas` and `public/v1/index.ts` deliberately does
// not re-export that module — 25 identifiers would otherwise collide with their
// internal namesakes, which `contract-layering.test.ts` pins. Same schema
// objects either way, so the gate below is against the exact symbols the
// handler validates with.
import { WorkspaceSummarySchema } from "@nexus/types/contracts";
// The avatar settings group is a DEPLOYMENT-SETTINGS schema, not a v1 route
// schema: the v1 deployment bodies carry `settings` as a bounded record and
// validate each group against this object by deployment type. It is reached
// through `/json-schemas` because that is the entry the settings schemas are
// published from; the same object backs `EMBED` and `API` deployments.
import { EmbedAvatarSettingsSchema } from "@nexus/types/json-schemas";
import {
  AgentFolderSchema,
  AgentModelSchema,
  AgentToolConfigTypeSchema,
  ApiKeyConnectionSchema,
  ApiKeyServiceSchema,
  AssetDeleteResultSchema,
  AssetSchema,
  AssignAgentToFolderBodySchema,
  AssignAgentToFolderResponseSchema,
  AssignDeploymentToFolderBodySchema,
  AssignDeploymentToFolderResponseSchema,
  AssignSkillToFolderBodySchema,
  AssignSkillToFolderResponseSchema,
  AssignTemplateToFolderBodySchema,
  AssignTemplateToFolderResponseSchema,
  AvailablePhoneNumberItemSchema,
  AvatarProviderNotConfiguredV1DetailsSchema,
  BuyPhoneNumberBodySchema,
  ConnectToolBodySchema,
  ConnectToolHttpBodySchema,
  ConnectToolOAuthBodySchema,
  CreateCollectionBodySchema,
  CreateDeploymentFolderBodySchema,
  CreateDocumentTemplateFolderBodySchema,
  CreateFolderBodySchema,
  CreateModelConfigInputSchema,
  CreateSkillFolderBodySchema,
  CreateUserGroupV1BodySchema,
  DeleteDeploymentFolderResponseSchema,
  DeleteUserGroupV1ResponseSchema,
  DeploymentDetailSchema,
  DeploymentFolderSchema,
  DeploymentTypeSchema,
  DocumentDetailSchema,
  DocumentTemplateFolderSchema,
  EvalSessionDetailSchema,
  ExternalToolDetailSchema,
  GenerationDetailSchema,
  GenerationSummarySchema,
  GetOrgPermissionSettingsV1ResponseSchema,
  GrantPermissionV1BodySchema,
  GrantPermissionV1ResponseSchema,
  ListDeploymentFoldersResponseSchema,
  ListDocumentTemplateFoldersResponseSchema,
  ListExternalToolsResponseSchema,
  ListFoldersResponseSchema,
  ListModelsResponseSchema,
  ListResourceAccessV1ResponseSchema,
  ListSkillFoldersResponseSchema,
  ListUserGroupsV1ResponseSchema,
  ModelConfigInputSchema,
  ModelConfigSchema,
  ModelProviderSchema,
  ModelSummarySchema,
  PhoneNumberSummarySchema,
  PublicPermissionGrantSchema,
  PublicUserGroupSchema,
  ReleasePhoneNumberResponseSchema,
  RevokePermissionV1BodySchema,
  RevokePermissionV1ResponseSchema,
  RoleAccessRequestsV1ResponseSchema,
  RoleAccessRequestV1ResponseSchema,
  RoleAutomationSettingsV1BodySchema,
  RoleCollectionGrantsV1ResponseSchema,
  RoleCoverageV1ResponseSchema,
  RoleCreationRequestsV1ResponseSchema,
  RoleCreationRequestV1ResponseSchema,
  RoleDeletionRequestsV1ResponseSchema,
  RoleDeletionRequestV1ResponseSchema,
  RoleJobTypesV1ResponseSchema,
  RoleJobTypeV1BodySchema,
  RoleJobTypeV1DeleteResponseSchema,
  RoleJobTypeV1WriteResponseSchema,
  RoleManagementRequestReviewV1BodySchema,
  RoleManagementSettingsV1ResponseSchema,
  RoleMembershipV1ResponseSchema,
  RolePermissionSetsV1ResponseSchema,
  RolePermissionSetV1ResponseSchema,
  RoleResourcesV1ResponseSchema,
  RoleScopeLinesV1BodySchema,
  RoleScopeLinesV1ResponseSchema,
  RolesListV1ResponseSchema,
  RoleSystemLifecycleV1BodySchema,
  RoleSystemPolicyV1BodySchema,
  RoleV1ResponseSchema,
  RoleVariablesV1BodySchema,
  RoleVariablesV1ResponseSchema,
  RoleWorkingYearV1BodySchema,
  RoleWorkspaceGrantsV1ResponseSchema,
  SendChatMessageBodySchema,
  SkillFolderSchema,
  TextModelProviderInputSchema,
  TraceDetailSchema,
  TraceSummarySchema,
  UpdateCollectionBodySchema,
  UpdateDeploymentFolderBodySchema,
  UpdateDocumentTemplateFolderBodySchema,
  UpdateFolderBodySchema,
  UpdateResourceTypeVisibilityV1BodySchema,
  UpdateSkillFolderBodySchema,
  UpdateUserGroupV1BodySchema,
  UploadDatasetResponseSchema,
  UserGroupMemberV1BodySchema,
  UserGroupV1ResponseSchema,
  type VaultV1ErrorCode,
  WritableAgentToolConfigTypeSchema,
  ZPublicApiV1
} from "@nexus/types/public-api-v1";
import { describe, expect, it } from "vitest";

import type { Equals, Expect, Received, Sent } from "../v1-contract-equality";
import type { ApiKeyConnection, ApiKeyService } from "./api-key-connections";
import type { Asset, AssetDeleteResult } from "./assets";
import type { AvatarProviderNotConfiguredDetails, AvatarSettings } from "./avatars";
import type { SendChatMessageBody } from "./chat";
import type {
  AgentModel,
  AgentToolConfigType,
  CreateModelConfigInput,
  DeleteResponse,
  ModelConfig,
  ModelConfigInput,
  ModelProvider,
  TextModelProvider,
  WritableAgentToolConfigType
} from "./common";
import type {
  AssignDeploymentToFolderBody,
  AssignDeploymentToFolderResponse,
  CreateDeploymentFolderBody,
  DeploymentFolder,
  ListDeploymentFoldersResponse,
  UpdateDeploymentFolderBody
} from "./deployment-folders";
import type { DeploymentDetail, DeploymentType } from "./deployments";
import type {
  AssignTemplateToFolderBody,
  AssignTemplateToFolderResponse,
  CreateDocumentTemplateFolderBody,
  DocumentTemplateFolder,
  ListDocumentTemplateFoldersResponse,
  UpdateDocumentTemplateFolderBody
} from "./document-template-folders";
import type { DocumentDetail } from "./documents";
import type { EvalSessionDetail, UploadDatasetResult } from "./evaluations";
import type {
  AgentFolder,
  AssignAgentToFolderBody,
  AssignAgentToFolderResponse,
  CreateFolderBody,
  ListFoldersResponse,
  UpdateFolderBody
} from "./folders";
import type { ModelSummary } from "./models";
import type {
  GrantPermissionBody,
  GrantPermissionResponse,
  ListResourceAccessResponse,
  OrgPermissionSettings,
  PermissionGrant,
  RevokePermissionBody,
  RevokePermissionResponse,
  UpdateResourceTypeVisibilityBody
} from "./permissions";
import type {
  AvailablePhoneNumber,
  BuyPhoneNumberBody,
  PhoneNumber,
  ReleasePhoneNumberResponse
} from "./phone-numbers";
import type {
  ReviewRoleManagementRequestBody,
  RoleAccessRequestResponse,
  RoleAccessRequestsResponse,
  RoleAutomationSettings,
  RoleAutomationSettingsBody,
  RoleCollectionGrantsResponse,
  RoleCoverage,
  RoleCreationRequestResponse,
  RoleCreationRequestsResponse,
  RoleDeletionRequestResponse,
  RoleDeletionRequestsResponse,
  RoleJobTypeBody,
  RoleJobTypeDeleteResponse,
  RoleJobTypeLibrary,
  RoleJobTypeWriteResponse,
  RoleManagementSettingsResponse,
  RoleMember,
  RoleMembershipResponse,
  RolePermissionSetResponse,
  RolePermissionSetsResponse,
  RoleResponse,
  RoleScopeLinesBody,
  RoleScopeLinesResponse,
  RolesListResponse,
  RoleSystemLifecycleBody,
  RoleSystemLifecycleResult,
  RoleSystemPolicy,
  RoleSystemPolicyBody,
  RoleSystemsResponse,
  RoleVariablesBody,
  RoleVariablesResponse,
  RoleWorkingYear,
  RoleWorkingYearBody,
  RoleWorkspaceGrantsResponse,
  UpsertRoleMemberBody
} from "./roles";
import type {
  AssignSkillToFolderBody,
  AssignSkillToFolderResponse,
  CreateSkillFolderBody,
  ListSkillFoldersResponse,
  SkillFolder,
  UpdateSkillFolderBody
} from "./skill-folders";
import type {
  CreateCollectionBody,
  ExternalToolDetail,
  ListExternalToolsResponse,
  UpdateCollectionBody
} from "./skills";
import type { ConnectToolBody, ConnectToolHttpBody, ConnectToolOAuthBody } from "./tool-connection";
import type { GenerationDetail, GenerationSummary, TraceDetail, TraceSummary } from "./tracing";
import type {
  CreateUserGroupBody,
  DeleteUserGroupResponse,
  ListUserGroupsResponse,
  UpdateUserGroupBody,
  UserGroup,
  UserGroupMemberBody,
  UserGroupResponse
} from "./user-groups";
import type { SetVaultSecretBody, VaultErrorCode } from "./vault";
import type {
  MintWorkspaceMountCredentialsBody,
  WorkspaceFileHistoryResponse,
  WorkspaceMountCredentials,
  WorkspaceRevertBody,
  WorkspaceRevertResponse,
  WorkspaceSummary,
  WorkspaceUploadBatchResponse
} from "./workspaces";

/**
 * THE DRIFT GATE between this package's hand-written types and the Zod contract
 * the server validates its own responses against.
 *
 * Every type under `types/` is a published npm contract, and every one of them
 * was written by reading `packages/types/src/api/public/v1/schemas/`. Reading is
 * not a gate. A field renamed on the server side leaves this package compiling
 * perfectly, shipping a lie to every consumer, and nothing anywhere goes red.
 * That is the failure this file exists to make impossible.
 *
 * `--max-warnings 0` already stops a NEW `any` from landing. It says nothing
 * about whether the types that replaced the old ones are still true, and it
 * never will — the two gates guard different things.
 *
 * ## Why the types are hand-written at all, rather than re-exported
 *
 * `@agent-nexus/sdk` declares `"dependencies": {}` deliberately — it is a
 * zero-dependency published package, and a consumer running `npm i` must not
 * pull the monorepo's type package or zod. So `@nexus/types` is a
 * **devDependency**, imported only from this file, which:
 *
 * - is not in `tsup`'s entry graph (`src/index.ts`), so nothing here reaches
 *   `dist/index.d.ts`;
 * - is not matched by `package.json`'s `files` array, so it is never published.
 *
 * The gate therefore runs at OUR build time and costs a consumer nothing.
 *
 * ## The machinery lives in `../v1-contract-equality`
 *
 * `Sent` / `Received` / `Wire` / `Equals` / `Expect`, shared with the workflow
 * slice beside this file. Why each exists — a schema having two types, `Date`
 * not surviving JSON, and why equality is not mutual assignability — is
 * documented there, once, rather than in each slice that imports it.
 */

/**
 * One entry per gated pair. A `false` here is a compile error on that exact
 * line, and the line names the type.
 *
 * `pnpm --filter @agent-nexus/sdk typecheck` is what enforces this, and CI's
 * `Typecheck` job is where it lands. **Vitest does NOT enforce it** — vitest
 * transpiles per file without running the project's type graph, so this file
 * reports green while `tsc` is red. Measured while building it: 12 tests passed
 * against two live `TS2344`s. The runtime block at the bottom is coverage and
 * liveness, never the check itself.
 */
export type V1ContractAssertions = [
  // ── agent folders ── /public/v1/folders
  Expect<Equals<AgentFolder, Received<typeof AgentFolderSchema>>>,
  Expect<Equals<ListFoldersResponse, Received<typeof ListFoldersResponseSchema>>>,
  Expect<Equals<CreateFolderBody, Sent<typeof CreateFolderBodySchema>>>,
  Expect<Equals<UpdateFolderBody, Sent<typeof UpdateFolderBodySchema>>>,
  Expect<Equals<AssignAgentToFolderBody, Sent<typeof AssignAgentToFolderBodySchema>>>,
  Expect<Equals<AssignAgentToFolderResponse, Received<typeof AssignAgentToFolderResponseSchema>>>,

  // ── skill folders ── /public/v1/skill-folders
  Expect<Equals<SkillFolder, Received<typeof SkillFolderSchema>>>,
  Expect<Equals<ListSkillFoldersResponse, Received<typeof ListSkillFoldersResponseSchema>>>,
  Expect<Equals<CreateSkillFolderBody, Sent<typeof CreateSkillFolderBodySchema>>>,
  Expect<Equals<UpdateSkillFolderBody, Sent<typeof UpdateSkillFolderBodySchema>>>,
  Expect<Equals<AssignSkillToFolderBody, Sent<typeof AssignSkillToFolderBodySchema>>>,
  Expect<Equals<AssignSkillToFolderResponse, Received<typeof AssignSkillToFolderResponseSchema>>>,

  // ── deployment folders ── /public/v1/deployment-folders
  Expect<Equals<DeploymentFolder, Received<typeof DeploymentFolderSchema>>>,
  Expect<
    Equals<ListDeploymentFoldersResponse, Received<typeof ListDeploymentFoldersResponseSchema>>
  >,
  Expect<Equals<CreateDeploymentFolderBody, Sent<typeof CreateDeploymentFolderBodySchema>>>,
  Expect<Equals<UpdateDeploymentFolderBody, Sent<typeof UpdateDeploymentFolderBodySchema>>>,
  Expect<Equals<AssignDeploymentToFolderBody, Sent<typeof AssignDeploymentToFolderBodySchema>>>,
  Expect<
    Equals<
      AssignDeploymentToFolderResponse,
      Received<typeof AssignDeploymentToFolderResponseSchema>
    >
  >,

  // ── document template folders ── /public/v1/document-template-folders
  Expect<Equals<DocumentTemplateFolder, Received<typeof DocumentTemplateFolderSchema>>>,
  Expect<
    Equals<
      ListDocumentTemplateFoldersResponse,
      Received<typeof ListDocumentTemplateFoldersResponseSchema>
    >
  >,
  Expect<
    Equals<CreateDocumentTemplateFolderBody, Sent<typeof CreateDocumentTemplateFolderBodySchema>>
  >,
  Expect<
    Equals<UpdateDocumentTemplateFolderBody, Sent<typeof UpdateDocumentTemplateFolderBodySchema>>
  >,
  Expect<Equals<AssignTemplateToFolderBody, Sent<typeof AssignTemplateToFolderBodySchema>>>,
  Expect<
    Equals<AssignTemplateToFolderResponse, Received<typeof AssignTemplateToFolderResponseSchema>>
  >,

  // ── the shared delete envelope, which four of those five families return ──
  Expect<Equals<DeleteResponse, Received<typeof DeleteDeploymentFolderResponseSchema>>>,

  // ── assets ── /public/v1/assets
  //
  // `AssetDeleteResult` is gated FIRST because this route is where the shared
  // envelope above was the defect: `assets.delete()` was typed `DeleteResponse`,
  // which declares `{id, deleted}` and nothing else, so `objectRemoved` — the
  // one field saying whether the public URL stopped serving — was unreachable
  // from every consumer of this package, `--json` included (NEX-3850). Nothing
  // went red, because a resource method's declared return type is checked
  // against nothing: `request<T>` takes `T` from the call site.
  //
  // These two lines are that check. Widening the contract without widening the
  // type is now a compile error on the line that names the type.
  Expect<Equals<Asset, Received<typeof AssetSchema>>>,
  Expect<Equals<AssetDeleteResult, Received<typeof AssetDeleteResultSchema>>>,

  // ── phone numbers ── /public/v1/phone-numbers
  Expect<Equals<PhoneNumber, Received<typeof PhoneNumberSummarySchema>>>,
  Expect<Equals<AvailablePhoneNumber, Received<typeof AvailablePhoneNumberItemSchema>>>,
  Expect<Equals<BuyPhoneNumberBody, Sent<typeof BuyPhoneNumberBodySchema>>>,
  Expect<Equals<ReleasePhoneNumberResponse, Received<typeof ReleasePhoneNumberResponseSchema>>>,

  // ── permissions ── /public/v1/permissions
  Expect<Equals<PermissionGrant, Received<typeof PublicPermissionGrantSchema>>>,
  Expect<Equals<ListResourceAccessResponse, Received<typeof ListResourceAccessV1ResponseSchema>>>,
  Expect<Equals<GrantPermissionBody, Sent<typeof GrantPermissionV1BodySchema>>>,
  Expect<Equals<GrantPermissionResponse, Received<typeof GrantPermissionV1ResponseSchema>>>,
  Expect<Equals<RevokePermissionBody, Sent<typeof RevokePermissionV1BodySchema>>>,
  Expect<Equals<RevokePermissionResponse, Received<typeof RevokePermissionV1ResponseSchema>>>,
  Expect<Equals<OrgPermissionSettings, Received<typeof GetOrgPermissionSettingsV1ResponseSchema>>>,
  Expect<
    Equals<UpdateResourceTypeVisibilityBody, Sent<typeof UpdateResourceTypeVisibilityV1BodySchema>>
  >,

  // ── user groups ── /public/v1/user-groups
  Expect<Equals<UserGroup, Received<typeof PublicUserGroupSchema>>>,
  Expect<Equals<ListUserGroupsResponse, Received<typeof ListUserGroupsV1ResponseSchema>>>,
  Expect<Equals<UserGroupResponse, Received<typeof UserGroupV1ResponseSchema>>>,
  Expect<Equals<CreateUserGroupBody, Sent<typeof CreateUserGroupV1BodySchema>>>,
  Expect<Equals<UpdateUserGroupBody, Sent<typeof UpdateUserGroupV1BodySchema>>>,
  Expect<Equals<UserGroupMemberBody, Sent<typeof UserGroupMemberV1BodySchema>>>,
  Expect<Equals<DeleteUserGroupResponse, Received<typeof DeleteUserGroupV1ResponseSchema>>>,

  // ── evaluations ── the dataset upload's response (NEX-2961)
  Expect<Equals<UploadDatasetResult, Received<typeof UploadDatasetResponseSchema>>>,
  Expect<Equals<EvalSessionDetail, Received<typeof EvalSessionDetailSchema>>>,

  // ── the RESPONSE-SHAPE slice ─────────────────────────────────────────────
  //
  // 🚨 EVERY PAIR BELOW WAS DRIFTED WHEN IT WAS ADDED, AND EACH DRIFT WAS FOUND
  // BY A SWEEP RATHER THAN BY A CONSUMER. That is the argument for the sweep,
  // not for these ten types: the gate above this line already covered 82 pairs
  // and every one of these sat outside it, so `tsc`, ESLint and the whole suite
  // were green over ten published types that omitted 24 fields the server sends.
  //
  // The omission direction is the quiet one. A field the SDK INVENTS reads
  // `undefined` at runtime and someone eventually notices; a field the SDK OMITS
  // arrives in the JSON, is typed out of existence, and nobody ever looks for it.
  // `TraceSummary.source` is the worked example — the CLI bound `--source` as a
  // filter while this package's own result type said the field did not exist.
  Expect<Equals<TraceSummary, Received<typeof TraceSummarySchema>>>,
  Expect<Equals<TraceDetail, Received<typeof TraceDetailSchema>>>,
  Expect<Equals<GenerationSummary, Received<typeof GenerationSummarySchema>>>,
  Expect<Equals<GenerationDetail, Received<typeof GenerationDetailSchema>>>,
  Expect<Equals<DeploymentDetail, Received<typeof DeploymentDetailSchema>>>,
  Expect<Equals<DocumentDetail, Received<typeof DocumentDetailSchema>>>,
  Expect<Equals<ExternalToolDetail, Received<typeof ExternalToolDetailSchema>>>,
  Expect<Equals<ListExternalToolsResponse, Received<typeof ListExternalToolsResponseSchema>>>,

  // ── the two enums, and why an enum is worth its own pair ─────────────────
  //
  // An enum drifts in two directions and they are DIFFERENT BUGS. A member the
  // SDK invents is a caller writing correct-looking code that 400s. A member the
  // SDK omits is a legal value the caller cannot name at all — no error, just an
  // unreachable channel. `DeploymentType` managed both at once: it declared an
  // `SMS` the server rejects and hid the real `INSTAGRAM`.
  //
  // `ApiKeyService` is the same defect found independently, hiding
  // `META_INSTAGRAM`. Both enums derive from a Prisma enum on the schema side, so
  // gating them here means the next value added to the database cannot land
  // without this package following it.
  Expect<Equals<DeploymentType, Received<typeof DeploymentTypeSchema>>>,
  Expect<Equals<ApiKeyService, Received<typeof ApiKeyServiceSchema>>>,
  Expect<Equals<ApiKeyConnection, Received<typeof ApiKeyConnectionSchema>>>,

  // `ModelSummary` is the one pair here that was fixed on the CONTRACT side.
  // The models repository emits `source` from both `listSystem` and `listCustom`;
  // `ModelSummarySchema` omitted it. This package was right and the schema was
  // wrong, which is worth stating plainly — "the contract is authoritative" is a
  // good default and it is not a law.
  Expect<Equals<ModelSummary, Received<typeof ModelSummarySchema>>>,

  // And so was the RESPONSE, for the same reason and in the same direction:
  // `ListModelsResponseSchema` declared `{ models: [...] }` while the handler
  // has returned a bare array since the wrapper was dropped *for* this package's
  // contract. Gating it is what stops the pair separating a second time — the
  // last separation shipped `nexus model list --json` printing `{}` for 45
  // models, because a resource method's declared return type is checked against
  // nothing (NEX-3868).
  Expect<Equals<ModelSummary[], Received<typeof ListModelsResponseSchema>>>,

  // ── the model-provider enum ──────────────────────────────────────────────
  //
  // 🚨 ONE PAIR, MANY SURFACES. `ModelProvider` is the only spelling of the
  // provider set this package publishes, and it is reached by `ModelConfig`,
  // `GenerationSummary` and `ListGenerationsParams`. Gating it here means the
  // enum is DERIVED-AND-CHECKED rather than hand-copied at each of them.
  //
  // The pair only became assertable when `ModelProviderSchema` stopped casting
  // its argument to `[string, ...string[]]`: under that cast `Sent<>` was bare
  // `string`, so this line would have failed while describing a contract that
  // was correct at runtime the whole time. That is the tell for a schema whose
  // TYPE has been widened away from what it PARSES — the assertion cannot be
  // written, rather than failing loudly.
  Expect<Equals<ModelProvider, Sent<typeof ModelProviderSchema>>>,

  // ── the model config ─────────────────────────────────────────────────────
  //
  // 🚨 THE ENUM ABOVE WAS GATED AND THE OBJECT AROUND IT WAS NOT, so every
  // tuning field inside `ModelConfig` stayed a hand-copy nothing could check.
  // Both halves had drifted by the time anyone looked (NEX-3869): the contract
  // offered three Anthropic thinking levels against the platform's eight, and
  // neither side declared `thinkingDisplay` — a field the handler has been
  // putting on the wire the whole time.
  //
  // `ModelConfig` is the READ shape, `AgentDetail.modelConfig`: its provider is the
  // full enum, because a stored config may name a voice vendor. `Sent<>` because
  // the schema carries no transform and no default, so the two directions are the
  // same type — and pinning the SENT one keeps a `.default()` added later from
  // silently widening what a caller is told they may omit.
  Expect<Equals<ModelConfig, Sent<typeof ModelConfigSchema>>>,

  // ── the write side of the provider and the model config ──────────────────
  //
  // `CreateAgentParams.modelConfig` and `UpdateAgentParams.modelConfig` take
  // `ModelConfigInput`, whose provider is `TextModelProvider`: the API refuses a
  // voice vendor on every write with a 400, and these two pairs are what make the
  // compiler refuse it first. Typing the write with the READ shape was the gap —
  // it accepted `"ELEVENLABS"` and left the refusal to the network.
  Expect<Equals<TextModelProvider, Sent<typeof TextModelProviderInputSchema>>>,
  // The input schema also carries the four retired level names, each accepting
  // only ABSENT so a stray one is a 400 naming `reasoningLevel`. They are the keys
  // the input adds over the response shape, so they are omitted by DERIVATION here
  // rather than by a second list of their names; every other key must match.
  Expect<
    Equals<
      ModelConfigInput,
      Omit<
        Sent<typeof ModelConfigInputSchema>,
        Exclude<keyof Sent<typeof ModelConfigInputSchema>, keyof Sent<typeof ModelConfigSchema>>
      >
    >
  >,
  // The create's twin: the platform pair may be left out beside a custom model.
  Expect<
    Equals<
      CreateModelConfigInput,
      Omit<
        Sent<typeof CreateModelConfigInputSchema>,
        Exclude<keyof Sent<typeof ModelConfigInputSchema>, keyof Sent<typeof ModelConfigSchema>>
      >
    >
  >,

  // ── the agent-model enum ─────────────────────────────────────────────────
  //
  // Same shape, same cause, one file over. `AgentModel` is this package's only
  // spelling of the legacy model set and is reached by `Agent.model`,
  // `CreateAgentParams` and `UpdateAgentParams`. It was hand-written and
  // CORRECT, and nothing could say so: `AgentModelSchema` carried the same
  // `[string, ...string[]]` cast, so `Sent<>` was bare `string` and this line
  // could not be written. A hand-copied enum that no gate can reach is one
  // rename away from being wrong silently.
  Expect<Equals<AgentModel, Sent<typeof AgentModelSchema>>>,

  // ── the tool-config-type enum ────────────────────────────────────────────
  //
  // 🚨 THE FIFTH SPELLING OF ONE PRISMA ENUM, AND THE ONLY ONE NOTHING WATCHED.
  // `AgentToolConfigType` is written down in five places: the Prisma enum
  // (`schema.prisma`), `SCOPED_REFERENCES` in the backend's skill-reference
  // tenancy validator (a `Record` over it, so it reds at compile time),
  // `AgentToolConfigTypeSchema` in the v1 contract (gated against Prisma by
  // `prisma-enum-parity.test.ts`, which pairs `<X>Schema` to Prisma `<X>` by
  // NAME), the CLI's committed `agent-tool.contract.generated.ts` (generated,
  // and pr-checks.yml's `generated` job diffs it) — and this package's hand-written
  // union, which had no gate at all.
  //
  // This line is the fifth link. Without it the chain Prisma → contract → CLI
  // is checked end to end and the SDK simply falls off the end of it: a member
  // added to the database reddens the backend `Record` and the CLI artefact and
  // leaves `common.ts` compiling, publishing a union that omits a value the API
  // now returns. That is the "member the SDK omits" direction the block above
  // calls an unreachable channel — no error, no `undefined`, the value is typed
  // out of existence.
  //
  // ⚠️ IT DID NOT CATCH THE DIVERGENCE THAT MOTIVATED IT, BECAUSE THERE IS NONE
  // ON THIS BRANCH. `MEMORY` is added to the Prisma enum by an unmerged cluster
  // (#4584); at `origin/staging` both sides hold the same five members. That is
  // the point of landing the gate first rather than the member: when that
  // cluster merges, THIS line is what reds, and it reds on the merge commit
  // rather than on the member's own PR.
  //
  // ONE PAIR, BOTH DIRECTIONS OF TRAFFIC. `AgentToolConfigType` types the
  // response (`AgentToolConfig.type`) AND both write bodies
  // (`CreateAgentToolBody.type`, `UpdateAgentToolBody.type`), and the contract
  // spells all three with this same schema object, so one assertion covers all
  // three slots. `Received` rather than `Sent` because a bare `z.enum` has no
  // transform and no default — the two are the same type — and the response is
  // the slot where an omission is unrecoverable.
  //
  // 🔑 THE SETS HAVE NOW SEPARATED, AND THE PAIR ABOVE PREDICTED IT EXACTLY. `MEMORY`
  // reached `origin/staging` with `WritableAgentToolConfigTypeSchema =
  // AgentToolConfigTypeSchema.exclude([...])`, so from that commit this line describes
  // the RESPONSE alone and a second pair is owed for the write bodies. Both are below.
  //
  // ⚠️ THE PREDICTION SAID THIS LINE WOULD STAY GREEN AND IT WENT RED, WHICH IS THE
  // GATE WORKING RATHER THAN A SURPRISE: the SDK's hand-written `AgentToolConfigType`
  // still held five members while the schema had grown a sixth. Green would have meant
  // the copy had drifted with nothing noticing — that is the whole thing this pins.
  Expect<Equals<AgentToolConfigType, Received<typeof AgentToolConfigTypeSchema>>>,

  // 🔴 THE WRITE HALF, AND IT IS A SEPARATE ASSERTION BECAUSE IT IS A SEPARATE CLAIM.
  // `CreateAgentToolBody.type` and `UpdateAgentToolBody.type` are typed
  // `WritableAgentToolConfigType`, so this pins the NARROWED set against the narrowed
  // schema. Without it the exclusion could gain or lose a member and no assertion
  // anywhere would notice — the read pair above is satisfied by the wide set either way.
  //
  // ⚠️ `Sent` rather than `Received`: this set only ever appears on a REQUEST body, and
  // naming the direction is what stops the next reader assuming one pair covers both.
  Expect<Equals<WritableAgentToolConfigType, Sent<typeof WritableAgentToolConfigTypeSchema>>>,

  // ── roles ── /public/v1/roles/*, /public/v1/role-job-types
  //
  // Ten routes, ten pairs, and the deep ones are here deliberately. `RoleCoverage`
  // is a tree of eight discriminated unions plus a formula AST, and it is the ONE
  // response on this surface that carries salary — a wrong arm there is a money
  // figure rendered from the wrong field, so it is the last shape that should be
  // "checked by reading". Same argument for the job-type library, whose rate
  // inputs are a discriminated union a `null` fallback would price at zero.
  Expect<Equals<RolesListResponse, Received<typeof RolesListV1ResponseSchema>>>,
  Expect<Equals<RoleResponse, Received<typeof RoleV1ResponseSchema>>>,
  Expect<Equals<RoleSystemsResponse, Received<typeof RoleResourcesV1ResponseSchema>>>,
  Expect<Equals<RoleMembershipResponse, Received<typeof RoleMembershipV1ResponseSchema>>>,
  Expect<Equals<RolePermissionSetsResponse, Received<typeof RolePermissionSetsV1ResponseSchema>>>,
  Expect<
    Equals<RoleCollectionGrantsResponse, Received<typeof RoleCollectionGrantsV1ResponseSchema>>
  >,
  Expect<Equals<RoleWorkspaceGrantsResponse, Received<typeof RoleWorkspaceGrantsV1ResponseSchema>>>,
  Expect<Equals<RoleAccessRequestsResponse, Received<typeof RoleAccessRequestsV1ResponseSchema>>>,
  Expect<Equals<RoleCoverage, Received<typeof RoleCoverageV1ResponseSchema>>>,
  Expect<Equals<RoleJobTypeLibrary, Received<typeof RoleJobTypesV1ResponseSchema>>>,

  // ── roles, the write half ──
  //
  // Gated the run the schemas LANDED. Before that commit these imports resolved to
  // nothing, so adding them would have been a TS2305 on CI rather than a check —
  // which is why the previous pass deliberately left them out and said so.
  Expect<Equals<RolePermissionSetResponse, Received<typeof RolePermissionSetV1ResponseSchema>>>,
  Expect<Equals<RoleAccessRequestResponse, Received<typeof RoleAccessRequestV1ResponseSchema>>>,
  Expect<
    Equals<ReviewRoleManagementRequestBody, Sent<typeof RoleManagementRequestReviewV1BodySchema>>
  >,
  Expect<
    Equals<RoleCreationRequestsResponse, Received<typeof RoleCreationRequestsV1ResponseSchema>>
  >,
  Expect<Equals<RoleCreationRequestResponse, Received<typeof RoleCreationRequestV1ResponseSchema>>>,
  Expect<
    Equals<RoleDeletionRequestsResponse, Received<typeof RoleDeletionRequestsV1ResponseSchema>>
  >,
  Expect<Equals<RoleDeletionRequestResponse, Received<typeof RoleDeletionRequestV1ResponseSchema>>>,
  Expect<
    Equals<RoleManagementSettingsResponse, Received<typeof RoleManagementSettingsV1ResponseSchema>>
  >,
  Expect<Equals<RoleJobTypeBody, Sent<typeof RoleJobTypeV1BodySchema>>>,
  Expect<Equals<RoleJobTypeWriteResponse, Received<typeof RoleJobTypeV1WriteResponseSchema>>>,
  Expect<Equals<RoleJobTypeDeleteResponse, Received<typeof RoleJobTypeV1DeleteResponseSchema>>>,
  Expect<Equals<RoleAutomationSettingsBody, Sent<typeof RoleAutomationSettingsV1BodySchema>>>,
  Expect<Equals<RoleScopeLinesBody, Sent<typeof RoleScopeLinesV1BodySchema>>>,
  Expect<Equals<RoleScopeLinesResponse, Received<typeof RoleScopeLinesV1ResponseSchema>>>,
  Expect<Equals<RoleVariablesBody, Sent<typeof RoleVariablesV1BodySchema>>>,
  Expect<Equals<RoleVariablesResponse, Received<typeof RoleVariablesV1ResponseSchema>>>,
  Expect<Equals<RoleWorkingYearBody, Sent<typeof RoleWorkingYearV1BodySchema>>>,
  Expect<Equals<RoleSystemPolicyBody, Sent<typeof RoleSystemPolicyV1BodySchema>>>,
  Expect<Equals<RoleSystemLifecycleBody, Sent<typeof RoleSystemLifecycleV1BodySchema>>>,

  // ── the three nullable READS, asserted through the DESCRIPTOR ──────────────
  //
  // 🚨 THESE SIX GO THROUGH `ZPublicApiV1.<Descriptor>.Response`, NOT THROUGH THE
  // NAMED SCHEMA EXPORT, AND THAT DIFFERENCE IS THE WHOLE POINT.
  //
  // A descriptor may WRAP its schema. Here each GET declares
  // `…V1ResponseSchema.nullable()` while its PUT declares the bare object — a read
  // answers `null` when nothing has been authored, an upsert always writes a row.
  // The schema export is only the inner half, so an assertion against it compares
  // the SDK's type to something no route serves.
  //
  // That is exactly what happened: these three passed against the named export
  // while the SDK typed all three reads as always-present, and the CLI threw
  // `Cannot read properties of null` on the ordinary unset path. The contract was
  // right the whole time and the assertion was pointed one level too shallow.
  //
  // Asserting through the descriptor also means a future `.nullable()`,
  // `.optional()` or `.transform()` added at the descriptor cannot slip past.
  Expect<
    Equals<
      RoleAutomationSettings | null,
      Received<typeof ZPublicApiV1.RoleAutomationSettingsGet.Response>
    >
  >,
  Expect<
    Equals<
      RoleAutomationSettings,
      Received<typeof ZPublicApiV1.RoleAutomationSettingsUpsert.Response>
    >
  >,
  Expect<
    Equals<RoleWorkingYear | null, Received<typeof ZPublicApiV1.RolesGetWorkingYear.Response>>
  >,
  Expect<Equals<RoleWorkingYear, Received<typeof ZPublicApiV1.RolesUpsertWorkingYear.Response>>>,
  Expect<
    Equals<RoleSystemPolicy | null, Received<typeof ZPublicApiV1.RolesGetSystemPolicy.Response>>
  >,
  Expect<Equals<RoleSystemPolicy, Received<typeof ZPublicApiV1.RolesUpsertSystemPolicy.Response>>>,
  Expect<
    Equals<
      RoleSystemLifecycleResult,
      Received<typeof ZPublicApiV1.RolesTransitionSystemLifecycle.Response>
    >
  >,

  // The member ADD, both halves through the DESCRIPTOR for the reason stated above.
  // Its response is an ALIAS of the internal row today; asserting the alias export
  // would compare this package's type to the inner half of whatever the descriptor
  // eventually wraps, which is how three reads passed while the SDK typed them
  // always-present.
  // ── workspaces ── /public/v1/workspaces
  //
  // Gated after the pair separated in the direction that reaches a user. The
  // contract's `WorkspaceItemSchema` carries `kind` (DRIVE / CODE) and
  // `vibeGitProjectId`; this package's `Workspace` carried neither, so the
  // field that says a workspace is a READ-ONLY projection was on the wire and
  // invisible to every SDK consumer's compiler. `nexus workspace mount` is the
  // one that paid: it annotated the list rows `{ id, slug, isShared }`, could
  // not see `kind`, and mounted a CODE workspace read-write — after which the
  // gateway answered 403 to every save and the drive reported "Permission
  // denied" naming nothing.
  //
  // ⚠️ THE ELEMENT ONLY, AND THE ENVELOPE IS DELIBERATELY NOT GATED.
  // `ListWorkspacesResponseSchema` is `{ workspaces: WorkspaceSummarySchema[] }`
  // and is not exported from `@nexus/types`' root barrel — only the item and
  // summary schemas are — so pinning it would mean widening a shared barrel for
  // a test. The element is where the drift happened and where a field can go
  // missing; the envelope is one key. Say so rather than leaving the reader to
  // read the absence as coverage.
  Expect<Equals<WorkspaceSummary, Received<typeof WorkspaceSummarySchema>>>,

  // The mount-credential mint, both halves through the DESCRIPTOR: the response
  // schema is not exported from `@nexus/types`' root barrel, and the pair is
  // the one a CLI consumer turns into an AWS `credential_process` document —
  // a field renamed here would reach rclone as a missing key, not a type error.
  // `Sent<>` for the body: `access` carries a `.default()`, so its INPUT is the
  // optional field a caller supplies and its OUTPUT is the required one the
  // handler reads.
  Expect<
    Equals<
      MintWorkspaceMountCredentialsBody,
      Sent<typeof ZPublicApiV1.WorkspaceMintMountCredentials.Body>
    >
  >,
  Expect<
    Equals<
      WorkspaceMountCredentials,
      Received<typeof ZPublicApiV1.WorkspaceMintMountCredentials.Response>
    >
  >,

  // The upload-batch outcome rows: `nexus workspace push` decides its exit code
  // and its "skipped" column from `success` and `skipped`, so a renamed or
  // dropped discriminator here would turn every skip into a reported failure.
  Expect<
    Equals<
      WorkspaceUploadBatchResponse,
      Received<typeof ZPublicApiV1.WorkspaceUploadBatch.Response>
    >
  >,

  // The version history and the revert outcome: `nexus workspace history`
  // draws its table from `kind` and `nexus workspace revert` prints a different
  // sentence per `outcome`, so a renamed discriminator on either would print
  // the wrong thing rather than fail to compile anywhere else.
  Expect<
    Equals<
      WorkspaceFileHistoryResponse,
      Received<typeof ZPublicApiV1.WorkspaceFileHistory.Response>
    >
  >,
  Expect<Equals<WorkspaceRevertBody, Sent<typeof ZPublicApiV1.WorkspaceRevert.Body>>>,
  Expect<Equals<WorkspaceRevertResponse, Received<typeof ZPublicApiV1.WorkspaceRevert.Response>>>,

  Expect<Equals<UpsertRoleMemberBody, Sent<typeof ZPublicApiV1.RolesUpsertMember.Body>>>,
  Expect<Equals<RoleMember, Received<typeof ZPublicApiV1.RolesUpsertMember.Response>>>,

  // ── tool connection ── /public/v1/tools/:toolId/connect ───────────────────
  //
  // 🚨 THE LAST UNGATED LINK OF THE CHAIN THE CLI COMPILES AGAINST. The CLI's
  // request literal is typechecked against this package's hand-written
  // `ConnectToolOAuthBody` / `ConnectToolHttpBody`, and nothing compared those to
  // `ConnectToolBodySchema` — the schema the handler actually validates with. So
  // renaming `service` on the contract side left the CLI compiling perfectly and
  // shipping a body that can only 400 (NEX-3535).
  //
  // `Sent<>` throughout: these are REQUEST bodies, so what a caller supplies is
  // the schema's INPUT. Comparing a request type against `_output` reports drift
  // that does not exist the moment a `.default()` or a `z.coerce` lands.
  //
  // THREE PAIRS, BECAUSE THIS PACKAGE PUBLISHES THREE NAMES. `ConnectToolOAuthBody`
  // and `ConnectToolHttpBody` are separately exported and separately imported by
  // consumers; pinning only the union would leave each arm's own exported name
  // checked solely through whatever `ConnectToolBody` happens to be built from
  // today, which is an alias one edit away from being inlined.
  //
  // ⚠️ THE UNION PAIR IS NOT THE WEAK ONE, AND ASSUMING IT WAS IS THE EASY ERROR.
  // `Equals` compares the whole type NODE, not the keys every arm shares, so it
  // reds on a field moving INSIDE an arm too — measured: renaming `service` to
  // `serviceName` upstream takes BOTH the OAuth pair and the union pair to
  // `TS2344`, and leaves the HTTP pair green. What the per-arm pairs add over the
  // union is ATTRIBUTION — the error names the arm that drifted rather than the
  // union around it — not detection.
  Expect<Equals<ConnectToolOAuthBody, Sent<typeof ConnectToolOAuthBodySchema>>>,
  Expect<Equals<ConnectToolHttpBody, Sent<typeof ConnectToolHttpBodySchema>>>,
  Expect<Equals<ConnectToolBody, Sent<typeof ConnectToolBodySchema>>>,

  // ── the collection reranker ── /public/v1/skills/collections, create and update
  //
  // ONE FIELD, NOT THE BODY. `reranker` is this package's hand-mirrored
  // `RerankerModel` union, and the contract's `RerankerModelSchema` enum is the
  // list the server refuses against with a 400. A member added to the enum
  // without this union following it is the "member the SDK omits" direction
  // above: a legal model no SDK caller can name, with nothing going red.
  //
  // The field rather than the whole body because the two bodies carry
  // `.default()`s (`k`, `preciseResponses`, `includeMetadata`) whose `Sent<>`
  // shape is deliberately not what this package publishes; that gap stays
  // unchecked and is named here rather than hidden behind a passing pair.
  Expect<
    Equals<CreateCollectionBody["reranker"], Sent<typeof CreateCollectionBodySchema>["reranker"]>
  >,
  Expect<
    Equals<UpdateCollectionBody["reranker"], Sent<typeof UpdateCollectionBodySchema>["reranker"]>
  >,

  // ── chat send ── POST /public/v1/deployments/:deploymentId/chat
  //
  // The two host-page fields, rather than the whole body: `messages` is the AI
  // SDK's own `UiMessage`, which this package publishes in its SDK-facing shape
  // and the server validates more loosely, so a whole-body pair would gate that
  // gap instead of these fields. `visitor` is what the embed sends on the first
  // turn, and its keys are closed on the server — a renamed key here is a 400
  // that costs the visitor their first message.
  Expect<
    Equals<SendChatMessageBody["metadata"], Sent<typeof SendChatMessageBodySchema>["metadata"]>
  >,
  Expect<Equals<SendChatMessageBody["visitor"], Sent<typeof SendChatMessageBodySchema>["visitor"]>>,

  // ── live video avatar ── the settings group, and the 424's `error.details`
  //
  // `AvatarSettings` is what a caller writes under `settings.avatarSettings` on
  // `PATCH /public/v1/deployments/:deploymentId`. The update body types
  // `settings` as an open record, so nothing else in this package compares the
  // group to the schema the server validates it with: a renamed key here would
  // compile, send, and be refused with a 400 naming a field the SDK's own type
  // told the caller to write. `Sent<>` because it is a request shape.
  Expect<Equals<AvatarSettings, Sent<typeof EmbedAvatarSettingsSchema>>>,
  // Not a route response, so the response gate cannot see it: it is the
  // `details` of an ERROR, which a caller reads off `NexusApiError.details` to
  // learn which provider key to store.
  Expect<
    Equals<
      AvatarProviderNotConfiguredDetails,
      Received<typeof AvatarProviderNotConfiguredV1DetailsSchema>
    >
  >,

  // ── vault ── the one body a secret travels in, and the refusal vocabulary
  //
  // `SetVaultSecretBody` is the request side of `PUT /vault/secrets/:provider`;
  // the schema is `.strict()`, so a key this type invents is a 400 rather than a
  // dropped field. Every vault RESPONSE is gated by route in
  // `v1-response-types-match-the-contract.test.ts`.
  Expect<Equals<SetVaultSecretBody, Sent<typeof ZPublicApiV1.VaultSecretPut.Body>>>,
  // A union of literals against the contract's own union, not a schema: the
  // codes a caller switches on when a vault write is refused.
  Expect<Equals<VaultErrorCode, VaultV1ErrorCode>>
];

/**
 * The pairs asserted above, named for the coverage ratchet.
 *
 * This list is written by hand and the floor below is a hardcoded LITERAL, never
 * `GATED_PAIRS.length` compared against itself — an assertion that derives both
 * sides from the same source passes vacuously and proves nothing.
 */
const GATED_PAIRS = [
  "AgentFolder ↔ AgentFolderSchema",
  "ListFoldersResponse ↔ ListFoldersResponseSchema",
  "CreateFolderBody ↔ CreateFolderBodySchema",
  "UpdateFolderBody ↔ UpdateFolderBodySchema",
  "AssignAgentToFolderBody ↔ AssignAgentToFolderBodySchema",
  "AssignAgentToFolderResponse ↔ AssignAgentToFolderResponseSchema",
  "SkillFolder ↔ SkillFolderSchema",
  "ListSkillFoldersResponse ↔ ListSkillFoldersResponseSchema",
  "CreateSkillFolderBody ↔ CreateSkillFolderBodySchema",
  "UpdateSkillFolderBody ↔ UpdateSkillFolderBodySchema",
  "AssignSkillToFolderBody ↔ AssignSkillToFolderBodySchema",
  "AssignSkillToFolderResponse ↔ AssignSkillToFolderResponseSchema",
  "DeploymentFolder ↔ DeploymentFolderSchema",
  "ListDeploymentFoldersResponse ↔ ListDeploymentFoldersResponseSchema",
  "CreateDeploymentFolderBody ↔ CreateDeploymentFolderBodySchema",
  "UpdateDeploymentFolderBody ↔ UpdateDeploymentFolderBodySchema",
  "AssignDeploymentToFolderBody ↔ AssignDeploymentToFolderBodySchema",
  "AssignDeploymentToFolderResponse ↔ AssignDeploymentToFolderResponseSchema",
  "DocumentTemplateFolder ↔ DocumentTemplateFolderSchema",
  "ListDocumentTemplateFoldersResponse ↔ ListDocumentTemplateFoldersResponseSchema",
  "CreateDocumentTemplateFolderBody ↔ CreateDocumentTemplateFolderBodySchema",
  "UpdateDocumentTemplateFolderBody ↔ UpdateDocumentTemplateFolderBodySchema",
  "AssignTemplateToFolderBody ↔ AssignTemplateToFolderBodySchema",
  "AssignTemplateToFolderResponse ↔ AssignTemplateToFolderResponseSchema",
  "DeleteResponse ↔ DeleteDeploymentFolderResponseSchema",

  "Asset ↔ AssetSchema",
  "AssetDeleteResult ↔ AssetDeleteResultSchema",
  "PhoneNumber ↔ PhoneNumberSummarySchema",
  "AvailablePhoneNumber ↔ AvailablePhoneNumberItemSchema",
  "BuyPhoneNumberBody ↔ BuyPhoneNumberBodySchema",
  "ReleasePhoneNumberResponse ↔ ReleasePhoneNumberResponseSchema",
  "PermissionGrant ↔ PublicPermissionGrantSchema",
  "ListResourceAccessResponse ↔ ListResourceAccessV1ResponseSchema",
  "GrantPermissionBody ↔ GrantPermissionV1BodySchema",
  "GrantPermissionResponse ↔ GrantPermissionV1ResponseSchema",
  "RevokePermissionBody ↔ RevokePermissionV1BodySchema",
  "RevokePermissionResponse ↔ RevokePermissionV1ResponseSchema",
  "OrgPermissionSettings ↔ GetOrgPermissionSettingsV1ResponseSchema",
  "UpdateResourceTypeVisibilityBody ↔ UpdateResourceTypeVisibilityV1BodySchema",
  "UserGroup ↔ PublicUserGroupSchema",
  "ListUserGroupsResponse ↔ ListUserGroupsV1ResponseSchema",
  "UserGroupResponse ↔ UserGroupV1ResponseSchema",
  "CreateUserGroupBody ↔ CreateUserGroupV1BodySchema",
  "UpdateUserGroupBody ↔ UpdateUserGroupV1BodySchema",
  "UserGroupMemberBody ↔ UserGroupMemberV1BodySchema",
  "DeleteUserGroupResponse ↔ DeleteUserGroupV1ResponseSchema",

  "UploadDatasetResult ↔ UploadDatasetResponseSchema",
  "EvalSessionDetail ↔ EvalSessionDetailSchema",

  "TraceSummary ↔ TraceSummarySchema",
  "TraceDetail ↔ TraceDetailSchema",
  "GenerationSummary ↔ GenerationSummarySchema",
  "GenerationDetail ↔ GenerationDetailSchema",
  "DeploymentDetail ↔ DeploymentDetailSchema",
  "DocumentDetail ↔ DocumentDetailSchema",
  "ExternalToolDetail ↔ ExternalToolDetailSchema",
  "ListExternalToolsResponse ↔ ListExternalToolsResponseSchema",
  "DeploymentType ↔ DeploymentTypeSchema",
  "ApiKeyService ↔ ApiKeyServiceSchema",
  "ApiKeyConnection ↔ ApiKeyConnectionSchema",
  "ModelSummary ↔ ModelSummarySchema",
  "ModelSummary[] ↔ ListModelsResponseSchema",

  "ModelProvider ↔ ModelProviderSchema",
  "ModelConfig ↔ ModelConfigSchema",
  "TextModelProvider ↔ TextModelProviderInputSchema",
  "ModelConfigInput ↔ ModelConfigInputSchema",
  "CreateModelConfigInput ↔ CreateModelConfigInputSchema",
  "AgentModel ↔ AgentModelSchema",
  "AgentToolConfigType ↔ AgentToolConfigTypeSchema",
  "WritableAgentToolConfigType ↔ WritableAgentToolConfigTypeSchema",

  "RolesListResponse ↔ RolesListV1ResponseSchema",
  "RoleResponse ↔ RoleV1ResponseSchema",
  "RoleSystemsResponse ↔ RoleResourcesV1ResponseSchema",
  "RoleMembershipResponse ↔ RoleMembershipV1ResponseSchema",
  "RolePermissionSetsResponse ↔ RolePermissionSetsV1ResponseSchema",
  "RoleCollectionGrantsResponse ↔ RoleCollectionGrantsV1ResponseSchema",
  "RoleWorkspaceGrantsResponse ↔ RoleWorkspaceGrantsV1ResponseSchema",
  "RoleAccessRequestsResponse ↔ RoleAccessRequestsV1ResponseSchema",
  "RoleCoverage ↔ RoleCoverageV1ResponseSchema",
  "RoleJobTypeLibrary ↔ RoleJobTypesV1ResponseSchema",

  "RolePermissionSetResponse ↔ RolePermissionSetV1ResponseSchema",
  "RoleAccessRequestResponse ↔ RoleAccessRequestV1ResponseSchema",
  "ReviewRoleManagementRequestBody ↔ RoleManagementRequestReviewV1BodySchema",
  "RoleCreationRequestsResponse ↔ RoleCreationRequestsV1ResponseSchema",
  "RoleCreationRequestResponse ↔ RoleCreationRequestV1ResponseSchema",
  "RoleDeletionRequestsResponse ↔ RoleDeletionRequestsV1ResponseSchema",
  "RoleDeletionRequestResponse ↔ RoleDeletionRequestV1ResponseSchema",
  "RoleManagementSettingsResponse ↔ RoleManagementSettingsV1ResponseSchema",
  "RoleJobTypeBody ↔ RoleJobTypeV1BodySchema",
  "RoleJobTypeWriteResponse ↔ RoleJobTypeV1WriteResponseSchema",
  "RoleJobTypeDeleteResponse ↔ RoleJobTypeV1DeleteResponseSchema",
  "RoleAutomationSettingsBody ↔ RoleAutomationSettingsV1BodySchema",
  "RoleAutomationSettings | null ↔ ZPublicApiV1.RoleAutomationSettingsGet.Response",
  "RoleAutomationSettings ↔ ZPublicApiV1.RoleAutomationSettingsUpsert.Response",
  "RoleScopeLinesBody ↔ RoleScopeLinesV1BodySchema",
  "RoleScopeLinesResponse ↔ RoleScopeLinesV1ResponseSchema",
  "RoleVariablesBody ↔ RoleVariablesV1BodySchema",
  "RoleVariablesResponse ↔ RoleVariablesV1ResponseSchema",
  "RoleWorkingYearBody ↔ RoleWorkingYearV1BodySchema",
  "RoleWorkingYear | null ↔ ZPublicApiV1.RolesGetWorkingYear.Response",
  "RoleWorkingYear ↔ ZPublicApiV1.RolesUpsertWorkingYear.Response",
  "RoleSystemPolicyBody ↔ RoleSystemPolicyV1BodySchema",
  "RoleSystemPolicy | null ↔ ZPublicApiV1.RolesGetSystemPolicy.Response",
  "RoleSystemPolicy ↔ ZPublicApiV1.RolesUpsertSystemPolicy.Response",
  "RoleSystemLifecycleBody ↔ RoleSystemLifecycleV1BodySchema",
  "RoleSystemLifecycleResult ↔ ZPublicApiV1.RolesTransitionSystemLifecycle.Response",

  "WorkspaceSummary ↔ WorkspaceSummarySchema",
  "MintWorkspaceMountCredentialsBody ↔ ZPublicApiV1.WorkspaceMintMountCredentials.Body",
  "WorkspaceMountCredentials ↔ ZPublicApiV1.WorkspaceMintMountCredentials.Response",
  "WorkspaceUploadBatchResponse ↔ ZPublicApiV1.WorkspaceUploadBatch.Response",
  "WorkspaceFileHistoryResponse ↔ ZPublicApiV1.WorkspaceFileHistory.Response",
  "WorkspaceRevertBody ↔ ZPublicApiV1.WorkspaceRevert.Body",
  "WorkspaceRevertResponse ↔ ZPublicApiV1.WorkspaceRevert.Response",

  "UpsertRoleMemberBody ↔ ZPublicApiV1.RolesUpsertMember.Body",
  "RoleMember ↔ ZPublicApiV1.RolesUpsertMember.Response",

  "ConnectToolOAuthBody ↔ ConnectToolOAuthBodySchema",
  "ConnectToolHttpBody ↔ ConnectToolHttpBodySchema",
  "ConnectToolBody ↔ ConnectToolBodySchema",

  "CreateCollectionBody.reranker ↔ CreateCollectionBodySchema.reranker",
  "UpdateCollectionBody.reranker ↔ UpdateCollectionBodySchema.reranker",

  "SendChatMessageBody.metadata ↔ SendChatMessageBodySchema.metadata",
  "SendChatMessageBody.visitor ↔ SendChatMessageBodySchema.visitor",

  "AvatarSettings ↔ EmbedAvatarSettingsSchema",
  "AvatarProviderNotConfiguredDetails ↔ AvatarProviderNotConfiguredV1DetailsSchema",
  "SetVaultSecretBody ↔ ZPublicApiV1.VaultSecretPut.Body",
  "VaultErrorCode ↔ VaultV1ErrorCode"
] as const;

/**
 * Types that CANNOT be gated by type equality, each with the reason.
 *
 * Written down because a gate that quietly omits something reads as coverage.
 * Anything absent from BOTH lists is simply unchecked, which is the state most
 * of the contract is still in — see the coverage test.
 */
/**
 * The most types this list may hold.
 *
 * 🚨 AN UPPER BOUND, NEVER AN EQUALITY. This is a DEBT list — every entry is a
 * type the gate cannot compare against its schema — so removing one is the whole
 * point, and `toBe(6)` reds until the number is edited too. It also reds in the
 * other direction, over a tree that is strictly better than the one the 6 was
 * written against. `GATED_PAIR_FLOOR` below is a floor because it bounds the
 * OPPOSITE population, the pairs actually gated, which only grows.
 */
const UNGATED_CEILING = 6;

const UNGATED_WITH_REASON: ReadonlyArray<readonly [string, string]> = [
  [
    "ListPhoneNumbersParams",
    "ListPhoneNumbersParamsSchema extends PaginationParamsSchema, whose page/limit are " +
      "z.coerce.number().default(...). The OUTPUT makes them required (the default fills them " +
      "in) and the INPUT is `unknown` (coercion accepts anything, because these arrive as " +
      "query-string text). Neither is the optional `number` a typed client sends, so equality " +
      "is the wrong instrument here rather than the SDK type being wrong."
  ],
  [
    "SearchAvailablePhoneNumbersParams",
    "Same shape, worse: sms/mms/voice are z.preprocess(...), whose input type is `unknown` by " +
      'construction so a query string can carry the literal text "true". The SDK\'s boolean is ' +
      "deliberately NARROWER than the schema accepts, which is correct for a typed client."
  ],
  [
    "CreateRolePermissionSetBody",
    "RolePermissionSetCreateV1BodySchema's `surfaces` is z.array(PermissionSetSurfaceValueSchema), and " +
      "that schema is annotated `z.ZodType<PermissionSetSurfaceValue>` — one type argument. In zod 4 " +
      "the SECOND generic parameter of ZodType is the INPUT, so annotating only the first leaves " +
      "the input `unknown` and the array's input `unknown[]`. The SDK's literal union is " +
      "deliberately NARROWER than that, which is correct for a typed client, so equality is the " +
      "wrong instrument rather than the type being wrong. The OUTPUT side is gated through " +
      "RolePermissionSetResponse, which is what the server actually validates."
  ],
  [
    "UpdateRolePermissionSetBody",
    "Same `surfaces` shape and the same reason as CreateRolePermissionSetBody: the annotated " +
      "z.ZodType leaves its input `unknown`, so a wire-input comparison would require this " +
      "package to publish `unknown[]` where it correctly publishes the surface union. Its " +
      "capabilities, name and resourceRelation fields DO compare equal; only surfaces does not, " +
      "and no partial form of this assertion exists."
  ],
  [
    "EvalResult",
    "Its `status` and `judgeStatus` are z.string() in the schema and a four-member literal " +
      "union here, so equality refuses the pair while the SDK is the more precise of the two. " +
      "The four members are the EVALUATION_EXECUTION_STATUS_VALUES / " +
      "EVALUATION_JUDGE_STATUS_VALUES Prisma enums, which is where the server reads them from, " +
      "so widening this package to `string` would lose real information to satisfy an " +
      "instrument. The three fields this pair was drifting on — judgeStatus, executionError, " +
      "judgeError — are fixed and UNGATED: nothing stops them drifting again, and saying so " +
      "is the point of this entry."
  ],
  [
    "ListRoleAccessRequestsParams",
    "RoleAccessRequestListParamsV1Schema wraps its status in `optionalQueryParam`, whose INPUT " +
      "is `unknown` by construction — a query string arrives as text and the wrapper " +
      "preprocesses an empty string away. The SDK's optional literal union is deliberately " +
      "NARROWER than the schema accepts, which is correct for a typed client, so equality is " +
      "the wrong instrument here rather than the type being wrong."
  ]
] as const;

/**
 * A ratchet, not a target. Raise it when pairs are added; never lower it.
 *
 * `GATED_PAIRS` is what is covered. Most of the contract is not, and this file does not
 * pretend otherwise — see the coverage test's message.
 *
 * ## What a sweep of the WHOLE surface measured, so the gap has a denominator
 *
 * Every exported type under `types/` was paired by name against the v1 schemas
 * and compared by the same `Equals` this file uses — `Sent` for a request type,
 * `Received` for a response — rather than eyeballed:
 *
 * - 618 exported types in this package; 343 have a name-matched v1 schema.
 * - Of those 343, 268 were outside this gate. 81 of the 268 did not compare
 *   equal.
 * - Those 81 are not 81 defects. 4 are name collisions (`ExecutionStatus` here
 *   is an object, `ExecutionStatusSchema` is an enum) and ~40 are the
 *   query-param coercion class already exempted below, where equality is the
 *   wrong instrument. The RESPONSE axis is where the real drift concentrated:
 *   ten types omitting 24 fields the server sends, and two enums.
 *
 * Re-run the sweep rather than trusting these numbers — they move with the
 * contract, and a figure written down is a figure that stops being measured.
 */
// 🚨 THIS LINE IS SHARED MUTABLE STATE AND TWO BRANCHES BUMPING IT BOTH WROTE
// `99`, SO GIT AUTO-MERGED THEM AS IDENTICAL TEXT AND LOST ONE OF THE TWO.
// `NEX-3872` and `NEX-3869` each added ONE pair off a base of 98; the merged
// list holds 100 and the merged constant said 99. Nothing conflicted — the
// value is the same string on both sides, and only the REASONS above it did.
// The `toBe(GATED_PAIR_FLOOR)` assertion below is what refuses it, which is the
// design working; the resolution is to COUNT the list, never to take either
// side's number.
//
// 98 → 99: `WorkspaceSummary ↔ WorkspaceSummarySchema` (NEX-3872). The pair
// separated in the direction that reaches a user — `kind` and `vibeGitProjectId`
// were on the wire and absent from this package's `Workspace`, so
// `nexus workspace mount` could not see that a CODE workspace is read-only and
// mounted it read-write.
//
// 99 → 100: `ModelConfig ↔ ModelConfigSchema` (NEX-3869). The provider ENUM
// inside that object was gated and the object around it was not, so every
// tuning field stayed a hand-copy nothing could check — and two of them had
// already drifted from the contract.
//
// 100 → 101: `AgentToolConfigType ↔ AgentToolConfigTypeSchema`. The FIFTH place
// one Prisma enum is spelled, and the only one with no gate — the other four
// (the Prisma enum, the backend `Record` over it, the v1 contract enum via
// `prisma-enum-parity.test.ts`, the CLI's generated contract help via
// pr-checks.yml's `generated` job) were already chained. This package fell off the end
// of that chain. Not found by a drift: the five `Tool*` routes that carry this
// enum are ledgered in `V1_RESPONSE_DRIFT` for `config: unknown`, and a ledger
// row buys silence on the WHOLE ROUTE, so every other field in those DTOs —
// including `type` — was free. See the narrowing beside that ledger.
//
// +3: the tool-connect REQUEST bodies — `ConnectToolOAuthBody`,
// `ConnectToolHttpBody`, and the union over them (NEX-3535). The CLI's request
// literal is typechecked against this package's hand-written types, and those
// were compared to nothing, so the chain contract → SDK → CLI stopped one link
// short of `ConnectToolBodySchema`, which is what the handler validates with.
// Three rather than one because this package publishes three names; the reasoning
// and what each pair actually buys are stated beside the assertions.
//
// +2: the Role system-lifecycle REQUEST body and its RESULT —
// `RoleSystemLifecycleBody ↔ RoleSystemLifecycleV1BodySchema` and
// `RoleSystemLifecycleResult ↔ ZPublicApiV1.RolesTransitionSystemLifecycle.Response`.
// The transition is the only v1 write that moves a Role's published coverage
// without touching a model, so its body is the one place a wrong `lifecycle`
// string moves a customer-facing figure with nothing to catch it. Two rather than
// one because the RESULT is echoed back for a caller retrying after a timeout,
// and an unchecked echo is how a retry reads the wrong state as confirmed.
//
// +1: `WritableAgentToolConfigType ↔ WritableAgentToolConfigTypeSchema`. The
// assertion was added when `MEMORY` separated the write set from the read set,
// and its roster row was not — so the tuple held 107 entries against a roster
// and a floor of 106, and NOTHING went red, because both assertions below read
// `GATED_PAIRS` and neither can see the tuple. That gap is what
// `V1ContractAssertionsAreFloored` below now closes.
//
// 🚨 101 + 3 + 2 + 1 = 107, AND THAT IS COUNTED FROM THE MERGED ARRAY RATHER THAN
// ADDED UP. Two branches each raised this constant off the same base of 101 —
// staging to 104, `cluster/roles-v1-lifecycle` to 103 — so NEITHER side's number
// is correct after the merge, and taking either one is silent: 104 leaves the two
// lifecycle pairs unfloored, and 103 passes the `toBeGreaterThanOrEqual` above
// while protecting less than it claims. This is the shape that is true on both
// parents and false only in their join, which no member PR can catch. The `toBe`
// assertion at the bottom of this file is what refuses a wrong value in EITHER
// direction; count the list, never take a side.
//
// +2: the mount-credential mint's REQUEST body and its RESPONSE —
// `MintWorkspaceMountCredentialsBody ↔ ZPublicApiV1.WorkspaceMintMountCredentials.Body`
// and `WorkspaceMountCredentials ↔ ZPublicApiV1.WorkspaceMintMountCredentials.Response`.
// The response is the only v1 payload a consumer turns into an AWS
// `credential_process` document, so a renamed field there reaches rclone as a
// missing key and a dead mount rather than as a compile error anywhere.
//
// COUNTED after this merge, not taken from either side — this is row 6 of the
// table below, live: HEAD wrote 108 and staging wrote 107 off different bases.
//
// +1: `WorkspaceUploadBatchResponse ↔ ZPublicApiV1.WorkspaceUploadBatch.Response`
// — the per-file outcome rows `nexus workspace push` reads its exit code from.
//
// +3: the file version history and the revert body/response —
// `nexus workspace history` and `nexus workspace revert` branch on their
// `kind` / `outcome` discriminators.
//
// +2: the collection `reranker` field on the create and update bodies. The
// SDK's `RerankerModel` union is hand-mirrored from the contract's enum, and
// these two pairs are the only thing that reds when the enum gains or loses a
// model without the union following it (NEX-4608).
//
// +2: the chat send body's `metadata` and `visitor` — the host-page context and
// the visitor naming the dedicated embed sends on a conversation's first turn.
//
// +1: `ReleasePhoneNumberResponse ↔ ReleasePhoneNumberResponseSchema` — the
// release route now declares the eight-field response its handler returns.
//
// +4: the live video avatar and the vault (NEX-8222) — the `avatarSettings`
// group a caller writes through `deployments.update`, the `error.details` of the
// avatar list's 424, the vault's one request body, and its refusal codes. None
// of the four is a route RESPONSE, which is why they are here and not only in
// the route-keyed gate beside this file.
//
// COUNTED after merging the two, not taken from either side: 118 and 121 were
// each one side's +1 and +4 over the same 117, so the merged tuple holds 122.
//
// +2: the WRITE side of the model provider — `TextModelProvider ↔
// TextModelProviderInputSchema` and `ModelConfigInput ↔ ModelConfigInputSchema`.
// The response enum widened to every stored provider, voice vendors included,
// and the agent write bodies were typed with the READ shape, so the SDK accepted
// a voice vendor the API refuses.
const GATED_PAIR_FLOOR = 125;

/**
 * The COMPILE-TIME half of the ratchet.
 *
 * 🚨 EVERY ASSERTION IN THIS FILE'S `describe` READS `GATED_PAIRS`, AND NONE OF
 * THEM CAN READ `V1ContractAssertions` AT ALL. The tuple is a TYPE, so it has no
 * runtime value and no vitest arm can ask for its length. Deleting an
 * `Expect<...>` entry therefore shrinks real compile-time coverage while the
 * whole suite stays green BY CONSTRUCTION — measured: at 107 entries, removing
 * one left `typecheck` at exit 0 and vitest at `4 passed (4)`.
 *
 * This line is the only place that can see a tuple's arity, and it is what makes
 * the floor a statement about COVERAGE rather than about the length of a list.
 *
 * ## Why the FLOOR and not `GATED_PAIRS.length`
 *
 * Not vacuity — neither pairing is vacuous, since the tuple and the floor are
 * two independent hand-written sources, which is the property the `GATED_PAIRS`
 * docblock actually requires. Both candidates were scored, with both arms in the
 * file at once so the runs are comparable. Each row moves the populations the
 * way one realistic edit would:
 *
 *     tuple/roster/floor    >=(above)  toBe(below)  vs FLOOR  vs GATED_PAIRS.length
 *     107/107/107 pristine    green      green       green      green
 *     106/107/107 -1 Expect   green      green       RED        RED
 *     107/106/107 -1 row      RED        RED         green      RED
 *     107/108/107 +1 row      green      RED         green      RED
 *     107/107/108 +1 floor    RED        RED         RED        green
 *     108/108/107 MERGE       green      RED         RED        green
 *     108/108/108 remedy      green      green       green      green
 *
 * Row 2 is the hole this arm exists for, and BOTH candidates catch it while the
 * two assertions below stay GREEN — that is what says the new arm is not
 * decoration. On raw detection the two are a near-tie: every other row is caught
 * by a pre-existing arm either way, so neither candidate detects anything the
 * suite would otherwise miss beyond row 2.
 *
 * The tiebreak is row 6, which is the auto-merged-constant hazard documented
 * above rather than a synthetic one: two branches each add a pair, both write
 * the SAME floor, git merges the identical text and a pair is lost. There `>=`
 * passes, `toBe` is the only runtime arm that reds, and this arm reds too — in
 * `Typecheck`, a different job, so one defect gets two independent signals.
 * Against `GATED_PAIRS.length` the arm is GREEN on that row, because after such
 * a merge the tuple and the roster agree with each other and only the constant
 * is wrong. Row 5 is NOT part of this argument: all three arms red there, so an
 * arm that reds on it adds nothing.
 *
 * The design reason, independent of the scoring: this floor is the constant
 * documented "never lower it". Tying the tuple's arity to it is a direct
 * encoding of the invariant the gate is about — compile-time coverage must not
 * shrink — where tying it to the roster borrows that monotonicity from `toBe`.
 *
 * Raise all three together — an `Expect<...>` entry, its `GATED_PAIRS` row, and
 * this floor — or two of the three go red and name which one you forgot. Row 7
 * is that remedy, scored, and green: this gate is proven to pass as well as to
 * fail.
 */
export type V1ContractAssertionsAreFloored = Expect<
  Equals<V1ContractAssertions["length"], typeof GATED_PAIR_FLOOR>
>;

describe("the SDK's types match the Public API v1 contract", () => {
  /**
   * The compile-time assertions live in `V1ContractAssertions` and are enforced
   * by `tsc`, not by this runner. This keeps the count honest and documents
   * where the real check is.
   */
  it("is enforced by typecheck, and this file is where a drift surfaces", () => {
    expect(GATED_PAIRS.length).toBeGreaterThanOrEqual(GATED_PAIR_FLOOR);
  });

  /**
   * Without this the assertions could be checked against the wrong module. A
   * failure to resolve would make every schema `any`, which `Equals` refuses and
   * `tsc` would catch — but a WRONG entry point could resolve to a real,
   * different module and still compile. So pin values only the real v1 contract
   * has.
   */
  it("actually reached the real v1 contract, not a stub", () => {
    expect(Object.keys(ZPublicApiV1).length).toBeGreaterThan(200);
    expect(ZPublicApiV1.FolderList.path).toBe("/public/v1/folders");
    expect(ZPublicApiV1.SkillFolderList.path).toBe("/public/v1/skill-folders");
    expect(ZPublicApiV1.DeploymentFolderList.path).toBe("/public/v1/deployment-folders");
    expect(ZPublicApiV1.PhoneNumberList.path).toBe("/public/v1/phone-numbers");
  });

  /**
   * Coverage is stated out loud rather than implied. A gate covering 29 of 228
   * routes that reads as "the types are checked" is worse than no gate, because
   * it stops anyone looking for the ones that are missing.
   */
  it("states how much of the contract it does NOT cover", () => {
    const routesWithAResponse = Object.values(ZPublicApiV1).filter(
      (route) => "Response" in route
    ).length;

    expect(routesWithAResponse).toBeGreaterThan(GATED_PAIRS.length);
    expect(
      GATED_PAIRS.length,
      `This gate covers ${GATED_PAIRS.length} type pairs against ${routesWithAResponse} v1 ` +
        `routes that declare a Response. The remainder are NOT checked against the contract — ` +
        `extend GATED_PAIRS and V1ContractAssertions together as more families are covered, ` +
        `and raise GATED_PAIR_FLOOR. Never lower it.`
    ).toBe(GATED_PAIR_FLOOR);
  });

  /** An exemption with no reason is an omission wearing a label. */
  it("gives every ungatable type a reason, and never double-counts one", () => {
    for (const [name, reason] of UNGATED_WITH_REASON) {
      expect(reason.length, `${name} is exempt with no reason given`).toBeGreaterThan(60);
      expect(
        GATED_PAIRS.some((pair) => pair.startsWith(`${name} `)),
        `${name} is listed as BOTH gated and ungated`
      ).toBe(false);
    }
    expect(
      UNGATED_WITH_REASON.length,
      `${UNGATED_WITH_REASON.length} type(s) are exempt against a ceiling of ` +
        `${UNGATED_CEILING}. This can only fail by GROWING: gating one of these is the ` +
        `success state, and it passes here in silence. Lower the ceiling when a batch ` +
        `drains, in the same commit.`
    ).toBeLessThanOrEqual(UNGATED_CEILING);
  });
});
