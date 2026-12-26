// debt: the type-level rows for every resource stay in this one table; a vitest file needs a
//       runtime arm to run, so a per-resource split costs each new file a reason to exist.
//       Upgrade trigger: the next change that adds a resource's rows moves that resource's
//       group, with its wire arm's file, into a file of its own.
import { describe, expect, it } from "vitest";

import { type AccessCardsResource } from "../resources/access-cards";
import { type AgentCollectionsResource } from "../resources/agent-collections";
import { type AgentSkillsResource } from "../resources/agent-skills";
import { type AgentToolsResource } from "../resources/agent-tools";
import { type AgentsResource } from "../resources/agents";
import { type AnalyticsResource } from "../resources/analytics";
import { type ApiKeyConnectionsResource } from "../resources/api-key-connections";
import { type AssetsResource } from "../resources/assets";
import { type AvatarsResource } from "../resources/avatars";
import { type ChannelsResource } from "../resources/channels";
import { ChatResource } from "../resources/chat";
import { type CloudImportsResource } from "../resources/cloud-imports";
import { type ConversationsResource } from "../resources/conversations";
import { type CredentialsResource } from "../resources/credentials";
import { type CueTranscriptsResource } from "../resources/cue-transcripts";
import { type CustomModelsResource } from "../resources/custom-models";
import { type CustomersResource } from "../resources/customers";
import { type DeploymentFoldersResource } from "../resources/deployment-folders";
import { type DeploymentProfileResource } from "../resources/deployment-profile";
import { type DeploymentsResource } from "../resources/deployments";
import { type DocsResource } from "../resources/docs";
import { type DocumentTemplateFoldersResource } from "../resources/document-template-folders";
import { type DocumentsResource } from "../resources/documents";
import { type EmulatorResource } from "../resources/emulator";
import { type EvaluationsResource } from "../resources/evaluations";
import { type ExecutionGuardResource } from "../resources/execution-guard";
import { type FeatureFlagsResource } from "../resources/feature-flags";
import { type FoldersResource } from "../resources/folders";
import { type GoldenConversationsResource } from "../resources/golden-conversations";
import { type HtmlMessageTemplatesResource } from "../resources/html-message-templates";
import { type IssuesResource } from "../resources/issues";
import { type KnownIssuesResource } from "../resources/known-issues";
import { type McpServersResource } from "../resources/mcp-servers";
import { type MeResource } from "../resources/me";
import { type ModelsResource } from "../resources/models";
import { type PermissionsResource } from "../resources/permissions";
import { type PhoneNumbersResource } from "../resources/phone-numbers";
import { type PromptAssistantResource } from "../resources/prompt-assistant";
import { type PromptEvalRunsResource } from "../resources/prompt-eval-runs";
import { type PromptVariantsResource } from "../resources/prompt-variants";
import { type RolesResource } from "../resources/roles";
import { type ScoresResource } from "../resources/scores";
import { type SkillFoldersResource } from "../resources/skill-folders";
import { type SkillsResource } from "../resources/skills";
import { type TicketsResource } from "../resources/tickets";
import { type ToolConnectionResource } from "../resources/tool-connection";
import { type ToolDiscoveryResource } from "../resources/tool-discovery";
import { type TracingResource } from "../resources/tracing";
import { type TracksResource } from "../resources/tracks";
import { type UserGroupsResource } from "../resources/user-groups";
import { type VaultResource } from "../resources/vault";
import { type VersionsResource } from "../resources/versions";
import { type WorkflowExecutionsResource } from "../resources/workflow-executions";
import { type WorkflowsResource } from "../resources/workflows";
import { type WorkspacesResource } from "../resources/workspaces";
import type { Equals, Expect } from "../v1-contract-equality";
import { recordingHttp } from "./recording-http.conformance";
import {
  type V1AccessCards,
  type V1AgentCollections,
  type V1AgentFolders,
  type V1Agents,
  type V1AgentSkills,
  type V1AgentTools,
  type V1AgentVersions,
  type V1Analytics,
  V1Api,
  type V1ApiKeyConnections,
  type V1Assets,
  type V1Avatars,
  type V1Calls,
  type V1Channels,
  type V1Chat,
  type V1CloudImports,
  type V1Conversations,
  type V1Credentials,
  type V1CueTranscripts,
  type V1Customers,
  type V1CustomModels,
  type V1DeploymentFolders,
  type V1DeploymentProfile,
  type V1Deployments,
  type V1Docs,
  type V1Documents,
  type V1DocumentTemplateFolders,
  type V1Emulator,
  type V1Evaluations,
  type V1ExecutionGuard,
  type V1ExternalTools,
  type V1FeatureFlags,
  type V1GoldenConversations,
  type V1HtmlMessageTemplates,
  type V1Issues,
  type V1KnownIssues,
  type V1McpServers,
  type V1Me,
  type V1Models,
  type V1Permissions,
  type V1PhoneNumbers,
  type V1PromptAssistant,
  type V1PromptEvalRuns,
  type V1PromptVariants,
  type V1Roles,
  type V1Scores,
  type V1SkillFolders,
  type V1Skills,
  type V1Tickets,
  type V1ToolConnection,
  type V1ToolDiscovery,
  type V1Tracing,
  type V1Tracks,
  type V1UserGroups,
  type V1Vault,
  type V1WorkflowBatch,
  type V1WorkflowBuilder,
  type V1WorkflowEdges,
  type V1WorkflowExecutions,
  type V1WorkflowNodes,
  type V1WorkflowOverview,
  type V1Workflows,
  type V1WorkflowTesting,
  type V1Workspaces
} from "./resources.generated";

/**
 * PARITY between the generated v1 client and the hand-written resources that
 * customers already depend on. Every resource below delegates to its generated
 * class, and its rows are what make that switch non-breaking:
 *
 * | resource | shape |
 * |---|---|
 * | `deploymentFolders` | plain CRUD — list, create, update, delete, assign |
 * | `skillFolders` | plain CRUD — list, create, update, delete, assign |
 * | `documentTemplateFolders` | plain CRUD — list, create, update, delete, assign |
 * | `customModels` | plain CRUD — list, get, create, update, delete |
 * | `customers` | a paged list, CRUD, a lookup by external id, a nested create |
 * | `folders` | plain CRUD — list, create, update, delete, assignAgent |
 * | `accessCards` | CRUD nested under a credential, and an adapted query read |
 * | `userGroups` | CRUD (a `PUT` update) and membership add/remove |
 * | `scores` | a discriminated-union write and a required-params read |
 * | `tickets` | a paged list, CRUD, comments, a multipart attachment |
 * | `goldenConversations` | CRUD plus index-addressed turn writes |
 * | `promptEvalRuns` | create, preview, reads and an abort |
 * | `models`, `me`, `knownIssues` | reads; `knownIssues` adapts its one argument |
 * | `htmlMessageTemplates` | every method |
 * | `agentCollections`, `avatars`, `apiKeyConnections`, `docs` | small reads and writes |
 * | `cueTranscripts` | a paged list, a read, the export (read as text) |
 * | `versions` | a paged list, CRUD, restore and publish |
 * | `credentials` | a paged list, connect, status, CRUD — `waitForConnection` composes them |
 * | `tracing` | paged lists, reads, analytics with an array query, exports |
 * | `agentTools` | reads, delete, attachCollection — `create`/`update` stay hand-written |
 * | `agentSkills` | reads, update, delete, the ZIP upload — `create` stays hand-written |
 * | `analytics` | `query`, `getOverview`, `listFeedback`, `queryStructured`, `exportCsv` (read as text) |
 * | `agents` | a list, CRUD, duplicate — the picture upload and generation stay hand-written |
 * | `mcpServers`, `permissions`, `vault`, `toolConnection` | small reads and writes |
 * | `promptAssistant` | chat and threads — `awaitThread` composes them |
 * | `workflowExecutions` | lists, reads, retry, cancel, polls, export, `diagnose` |
 * | `roles` | 60 reads and writes — `update`, and the three status-filtered request lists, stay hand-written |
 * | `tracks` | 33 reads and writes — `readRollups` stays hand-written |
 * | `workflows` | CRUD, publish, icon upload, webhook secret, and the node, edge, builder, overview, testing and batch routes across seven generated classes |
 * | `documents` | reads, uploads, text/website/sheet creates, folders, reprocess |
 * | `evaluations` | sessions, dataset rows and upload, execute, judge, results — `addDatasetRow` stays hand-written |
 * | `deployments` | reads, embed config, avatar sessions, WhatsApp templates — `create`, `update` and `duplicate` stay hand-written |
 * | `skills` | tasks, collections, document templates and external tools across `V1Skills` and `V1ExternalTools` — external-tool update/delete, client-credentials and `duplicateTask` adapt their arguments (`V1ToolConnection` for client-credentials) |
 * | `channels` | setup, connections, phone numbers, WhatsApp |
 * | `promptVariants` | list, CRUD, versions, fork, compare, promote |
 * | `toolDiscovery` | search, browse, actions, schemas |
 * | `emulator` | sessions, messages, scenarios — `streamMessage` stays hand-written |
 * | `workspaces` | reads, files, writes, the batch upload, the mount-credential mint, the folder archive |
 * | `cloudImports` | providers, browse, search, import |
 * | `conversations` | reads, comments, assignment, messages, call recording across `V1Conversations` and `V1Calls` |
 * | `chat` | the visitor routes, authenticated per call by a chat-session token — `stop`, `status`, `uploadAttachments`, `streamRaw` and `history` delegate, and the session mint and refresh go through `V1Deployments`; SSE decoding and resume stay hand-written |
 * | `phoneNumbers` | a paged list (`PageResponse<T>`), a bounded search, CRUD |
 * | `assets` | a multipart file upload, get, delete, and a paged list |
 *
 * Before any hand-written resource can be switched to generated code, its PUBLIC
 * signature has to be one the generated method reproduces — otherwise the switch
 * is a breaking change dressed as a refactor. This file is where that is proved
 * or the difference is named.
 *
 * ## Two verdicts, and which one each method gets
 *
 * - **`Expect<Equals<Hand, Generated>>`** — the method TYPES are identical:
 *   parameters, optionality, return. Exact equality, not mutual assignability
 *   (see `../v1-contract-equality.ts`), so `any` on either side fails it.
 * - **A named divergence** — `Expect<Equals<…, false>>` pins that the two DIFFER
 *   (so a later fix on either side reds this file and the row is removed), and
 *   `Expect<CallerSafe<Hand, Generated>>` states which direction a switch would
 *   be safe in: every call a customer writes against the hand-written method
 *   still compiles against the generated one, and what it returns is still
 *   assignable to what the customer was reading.
 *
 * These are checked by `tsc` (`pnpm --filter @agent-nexus/sdk typecheck` reads
 * `src/**`, tests included), never by vitest, which strips types. The vitest arms
 * at the bottom prove the OTHER half — that both methods put the same request on
 * the wire.
 */

/** Calls that compile against `H` still compile against `G`, and `G`'s result reads as `H`'s. */
type CallerSafe<H, G> = H extends (...args: infer HA) => Promise<infer HR>
  ? G extends (...args: infer GA) => Promise<infer GR>
    ? [HA] extends [GA]
      ? [GR] extends [HR]
        ? true
        : false
      : false
    : false
  : false;

// ─── deploymentFolders — plain CRUD ─────────────────────────────────────────

export type DeploymentFoldersParity = [
  Expect<Equals<DeploymentFoldersResource["list"], V1DeploymentFolders["deploymentFolderList"]>>,
  Expect<
    Equals<DeploymentFoldersResource["create"], V1DeploymentFolders["deploymentFolderCreate"]>
  >,
  Expect<
    Equals<DeploymentFoldersResource["delete"], V1DeploymentFolders["deploymentFolderDelete"]>
  >,
  Expect<
    Equals<DeploymentFoldersResource["assign"], V1DeploymentFolders["deploymentFolderAssign"]>
  >,
  // DIVERGENCE — `update(folderId, body)`: the hand-written method REQUIRES `body`,
  // the generated one makes it optional because every field of the contract's
  // `UpdateDeploymentFolderBodySchema` is optional, so the route accepts `{}`.
  // Neither is drift; the hand-written signature is the stricter convention.
  // A switch is caller-safe: every hand-written call compiles against generated.
  Expect<
    Equals<
      Equals<DeploymentFoldersResource["update"], V1DeploymentFolders["deploymentFolderUpdate"]>,
      false
    >
  >,
  Expect<
    CallerSafe<DeploymentFoldersResource["update"], V1DeploymentFolders["deploymentFolderUpdate"]>
  >
];

// ─── phoneNumbers — a paged list ────────────────────────────────────────────

export type PhoneNumbersParity = [
  Expect<Equals<PhoneNumbersResource["list"], V1PhoneNumbers["phoneNumberList"]>>,
  Expect<Equals<PhoneNumbersResource["buy"], V1PhoneNumbers["phoneNumberBuy"]>>,
  Expect<Equals<PhoneNumbersResource["get"], V1PhoneNumbers["phoneNumberGet"]>>,
  // Equal because the generator narrows the contract's `z.preprocess(…)` boolean
  // flags (`sms` / `mms` / `voice`) to the type they parse to: zod infers their
  // INPUT as `unknown`, and the oracle asserts that narrowing ASSIGNABLE to it.
  Expect<
    Equals<PhoneNumbersResource["searchAvailable"], V1PhoneNumbers["phoneNumberSearchAvailable"]>
  >,
  Expect<Equals<PhoneNumbersResource["release"], V1PhoneNumbers["phoneNumberRelease"]>>
];

// ─── assets — a multipart upload ────────────────────────────────────────────

export type AssetsParity = [
  Expect<Equals<AssetsResource["upload"], V1Assets["assetUpload"]>>,
  Expect<Equals<AssetsResource["get"], V1Assets["assetGet"]>>,
  Expect<Equals<AssetsResource["delete"], V1Assets["assetDelete"]>>,
  // Equal because `AssetList` declares its bare-array `Response` and takes a
  // `page`, so the generator renders it as a page of the same element the
  // hand-written `PageResponse<Asset>` promises.
  Expect<Equals<AssetsResource["list"], V1Assets["assetList"]>>
];

// ─── skillFolders — plain CRUD ──────────────────────────────────────────────

export type SkillFoldersParity = [
  Expect<Equals<SkillFoldersResource["list"], V1SkillFolders["skillFolderList"]>>,
  Expect<Equals<SkillFoldersResource["create"], V1SkillFolders["skillFolderCreate"]>>,
  Expect<Equals<SkillFoldersResource["delete"], V1SkillFolders["skillFolderDelete"]>>,
  Expect<Equals<SkillFoldersResource["assign"], V1SkillFolders["skillFolderAssign"]>>,
  // DIVERGENCE — `update(id, body)`: the hand-written method REQUIRES `body`, the
  // generated one makes it optional because every field of the contract's update
  // body is optional. Same reason, and same caller-safe direction, as
  // `deploymentFolders.update` above.
  Expect<
    Equals<Equals<SkillFoldersResource["update"], V1SkillFolders["skillFolderUpdate"]>, false>
  >,
  Expect<CallerSafe<SkillFoldersResource["update"], V1SkillFolders["skillFolderUpdate"]>>
];

// ─── documentTemplateFolders — plain CRUD ───────────────────────────────────

export type DocumentTemplateFoldersParity = [
  Expect<
    Equals<
      DocumentTemplateFoldersResource["list"],
      V1DocumentTemplateFolders["documentTemplateFolderList"]
    >
  >,
  Expect<
    Equals<
      DocumentTemplateFoldersResource["create"],
      V1DocumentTemplateFolders["documentTemplateFolderCreate"]
    >
  >,
  Expect<
    Equals<
      DocumentTemplateFoldersResource["delete"],
      V1DocumentTemplateFolders["documentTemplateFolderDelete"]
    >
  >,
  Expect<
    Equals<
      DocumentTemplateFoldersResource["assign"],
      V1DocumentTemplateFolders["documentTemplateFolderAssign"]
    >
  >,
  // DIVERGENCE — `update(id, body)`: the hand-written method REQUIRES `body`, the
  // generated one makes it optional because every field of the contract's update
  // body is optional. Same reason, and same caller-safe direction, as
  // `deploymentFolders.update` above.
  Expect<
    Equals<
      Equals<
        DocumentTemplateFoldersResource["update"],
        V1DocumentTemplateFolders["documentTemplateFolderUpdate"]
      >,
      false
    >
  >,
  Expect<
    CallerSafe<
      DocumentTemplateFoldersResource["update"],
      V1DocumentTemplateFolders["documentTemplateFolderUpdate"]
    >
  >
];

// ─── customModels — plain CRUD ──────────────────────────────────────────────

export type CustomModelsParity = [
  Expect<Equals<CustomModelsResource["list"], V1CustomModels["customModelList"]>>,
  Expect<Equals<CustomModelsResource["get"], V1CustomModels["customModelGet"]>>,
  Expect<Equals<CustomModelsResource["create"], V1CustomModels["customModelCreate"]>>,
  Expect<Equals<CustomModelsResource["delete"], V1CustomModels["customModelDelete"]>>,
  Expect<Equals<CustomModelsResource["references"], V1CustomModels["customModelReferences"]>>,
  // DIVERGENCE — `replaceAndDelete(id, body)`: the generated body also names the four retired
  // level keys as `?: undefined` (the write refuses them); the hand-written `ModelConfigInput`
  // omits them. Every body the hand type admits, the generated one admits too.
  Expect<
    Equals<
      Equals<
        CustomModelsResource["replaceAndDelete"],
        V1CustomModels["customModelReplaceAndDelete"]
      >,
      false
    >
  >,
  Expect<
    CallerSafe<
      CustomModelsResource["replaceAndDelete"],
      V1CustomModels["customModelReplaceAndDelete"]
    >
  >,
  // DIVERGENCE — `update(id, body)`: the hand-written method REQUIRES `body`, the
  // generated one makes it optional because every field of the contract's update
  // body is optional. Same reason, and same caller-safe direction, as
  // `deploymentFolders.update` above.
  Expect<
    Equals<Equals<CustomModelsResource["update"], V1CustomModels["customModelUpdate"]>, false>
  >,
  Expect<CallerSafe<CustomModelsResource["update"], V1CustomModels["customModelUpdate"]>>
];

// ─── customers — a paged list and CRUD ──────────────────────────────────────

export type CustomersParity = [
  Expect<Equals<CustomersResource["get"], V1Customers["customerGet"]>>,
  Expect<Equals<CustomersResource["getByExternalId"], V1Customers["customerGetByExternalId"]>>,
  Expect<Equals<CustomersResource["create"], V1Customers["customerCreate"]>>,
  Expect<Equals<CustomersResource["delete"], V1Customers["customerDelete"]>>,
  Expect<Equals<CustomersResource["addNote"], V1Customers["customerAddNote"]>>,
  // DIVERGENCE — `update(id, body)`: the hand-written method REQUIRES `body`, the
  // generated one makes it optional because every field of the contract's update
  // body is optional. Same reason, and same caller-safe direction, as
  // `deploymentFolders.update` above.
  Expect<Equals<Equals<CustomersResource["update"], V1Customers["customerUpdate"]>, false>>,
  Expect<CallerSafe<CustomersResource["update"], V1Customers["customerUpdate"]>>,
  // DIVERGENCE — `list(params)`: the generated params are WIDER than the hand-written
  // `ListCustomersParams` — two more `sortBy` keys (`primaryEmail`, `firstSeenAt`) and
  // the `tag` and `includeAnonymous` filters the route accepts. The page element is
  // structurally the same `CustomerSummary`. Every hand-written call still compiles.
  Expect<Equals<Equals<CustomersResource["list"], V1Customers["customerList"]>, false>>,
  Expect<CallerSafe<CustomersResource["list"], V1Customers["customerList"]>>
];

// ─── folders — plain CRUD ───────────────────────────────────────────────────

export type FoldersParity = [
  Expect<Equals<FoldersResource["list"], V1AgentFolders["folderList"]>>,
  Expect<Equals<FoldersResource["create"], V1AgentFolders["folderCreate"]>>,
  Expect<Equals<FoldersResource["delete"], V1AgentFolders["folderDelete"]>>,
  Expect<Equals<FoldersResource["assignAgent"], V1AgentFolders["folderAssignAgent"]>>,
  // DIVERGENCE — `update(folderId, body)`: the generated body is optional. Same
  // caller-safe direction as `deploymentFolders.update`.
  Expect<Equals<Equals<FoldersResource["update"], V1AgentFolders["folderUpdate"]>, false>>,
  Expect<CallerSafe<FoldersResource["update"], V1AgentFolders["folderUpdate"]>>
];

// ─── accessCards — CRUD under a credential ──────────────────────────────────

/** `G`'s result reads as `H`'s — for a method whose ARGUMENTS the delegation adapts. */
/**
 * The hand method's arguments are accepted by the generated one. For a delegation that
 * transforms the result (reads a raw `Response` as text), the arguments are all that is shared.
 */
type ArgsSafe<H, G> = H extends (...args: infer HA) => unknown
  ? G extends (...args: infer GA) => unknown
    ? [HA] extends [GA]
      ? true
      : false
    : false
  : false;

type ResultSafe<H, G> = H extends (...args: never[]) => Promise<infer HR>
  ? G extends (...args: never[]) => Promise<infer GR>
    ? [GR] extends [HR]
      ? true
      : false
    : false
  : false;

export type AccessCardsParity = [
  Expect<
    Equals<AccessCardsResource["listByCredential"], V1AccessCards["accessCardListByCredential"]>
  >,
  Expect<Equals<AccessCardsResource["list"], V1AccessCards["accessCardList"]>>,
  Expect<Equals<AccessCardsResource["get"], V1AccessCards["accessCardGet"]>>,
  Expect<Equals<AccessCardsResource["delete"], V1AccessCards["accessCardDelete"]>>,
  // DIVERGENCE — `create(credentialId, body)`: the types differ and every
  // hand-written call still compiles against the generated method.
  Expect<Equals<Equals<AccessCardsResource["create"], V1AccessCards["accessCardCreate"]>, false>>,
  Expect<CallerSafe<AccessCardsResource["create"], V1AccessCards["accessCardCreate"]>>,
  // DIVERGENCE — `update(accessCardId, body)`: the generated body is optional.
  Expect<Equals<Equals<AccessCardsResource["update"], V1AccessCards["accessCardUpdate"]>, false>>,
  Expect<CallerSafe<AccessCardsResource["update"], V1AccessCards["accessCardUpdate"]>>,
  // ADAPTED — `availableActions(credentialId)` takes a bare id where the generated
  // method takes `{ credentialId }`, so the resource builds the params and only the
  // RESULT has to agree; its wire arm pins the query it sends.
  Expect<
    ResultSafe<AccessCardsResource["availableActions"], V1AccessCards["accessCardAvailableActions"]>
  >
];

// ─── userGroups — CRUD and membership ───────────────────────────────────────

export type UserGroupsParity = [
  Expect<Equals<UserGroupsResource["list"], V1UserGroups["userGroupsList"]>>,
  Expect<Equals<UserGroupsResource["create"], V1UserGroups["userGroupsCreate"]>>,
  Expect<Equals<UserGroupsResource["update"], V1UserGroups["userGroupsUpdate"]>>,
  Expect<Equals<UserGroupsResource["delete"], V1UserGroups["userGroupsDelete"]>>,
  Expect<Equals<UserGroupsResource["addMember"], V1UserGroups["userGroupsAddMember"]>>,
  Expect<Equals<UserGroupsResource["removeMember"], V1UserGroups["userGroupsRemoveMember"]>>
];

// ─── scores — a discriminated-union write and a required-params read ────────

export type ScoresParity = [
  Expect<Equals<ScoresResource["record"], V1Scores["scoreRecord"]>>,
  // DIVERGENCE — `list(params)`: the types differ and every hand-written call still
  // compiles against the generated method.
  Expect<Equals<Equals<ScoresResource["list"], V1Scores["scoreList"]>, false>>,
  Expect<CallerSafe<ScoresResource["list"], V1Scores["scoreList"]>>
];

// ─── tickets — a paged list, CRUD, comments and attachments ─────────────────
//
// `listAcrossOrganizations` is deliberately NOT delegated: it folds the envelope's
// paging meta into its result, which the generated method does not do.

export type TicketsParity = [
  Expect<Equals<TicketsResource["list"], V1Tickets["ticketList"]>>,
  Expect<Equals<TicketsResource["get"], V1Tickets["ticketGet"]>>,
  Expect<Equals<TicketsResource["create"], V1Tickets["ticketCreate"]>>,
  Expect<Equals<TicketsResource["addComment"], V1Tickets["ticketAddComment"]>>,
  Expect<Equals<TicketsResource["listComments"], V1Tickets["ticketListComments"]>>,
  Expect<Equals<TicketsResource["listAttachments"], V1Tickets["ticketListAttachments"]>>,
  // DIVERGENCE — `update(ticketId, body)`: the generated body is optional.
  Expect<Equals<Equals<TicketsResource["update"], V1Tickets["ticketUpdate"]>, false>>,
  Expect<CallerSafe<TicketsResource["update"], V1Tickets["ticketUpdate"]>>,
  // DIVERGENCE — `uploadAttachment(ticketId, file, fileName?)`: the hand-written
  // method spells the file `Blob | File`, the generated one `Blob`; every call
  // still compiles, since a `File` is a `Blob`.
  Expect<
    Equals<Equals<TicketsResource["uploadAttachment"], V1Tickets["ticketUploadAttachment"]>, false>
  >,
  Expect<CallerSafe<TicketsResource["uploadAttachment"], V1Tickets["ticketUploadAttachment"]>>
];

// ─── goldenConversations — CRUD and index-addressed turn writes ─────────────

export type GoldenConversationsParity = [
  Expect<
    Equals<GoldenConversationsResource["create"], V1GoldenConversations["goldenConversationCreate"]>
  >,
  Expect<
    Equals<GoldenConversationsResource["list"], V1GoldenConversations["goldenConversationList"]>
  >,
  Expect<
    Equals<GoldenConversationsResource["get"], V1GoldenConversations["goldenConversationGet"]>
  >,
  Expect<
    Equals<GoldenConversationsResource["delete"], V1GoldenConversations["goldenConversationDelete"]>
  >,
  Expect<
    Equals<
      GoldenConversationsResource["addUserTurn"],
      V1GoldenConversations["goldenConversationAddUserTurn"]
    >
  >,
  Expect<
    Equals<
      GoldenConversationsResource["generate"],
      V1GoldenConversations["goldenConversationGenerate"]
    >
  >,
  Expect<
    Equals<GoldenConversationsResource["accept"], V1GoldenConversations["goldenConversationAccept"]>
  >,
  Expect<
    Equals<
      GoldenConversationsResource["setTurnContent"],
      V1GoldenConversations["goldenConversationSetTurnContent"]
    >
  >,
  Expect<
    Equals<
      GoldenConversationsResource["setCheckpoint"],
      V1GoldenConversations["goldenConversationSetCheckpoint"]
    >
  >,
  Expect<
    Equals<GoldenConversationsResource["ready"], V1GoldenConversations["goldenConversationReady"]>
  >
];

// ─── promptEvalRuns ─────────────────────────────────────────────────────────

export type PromptEvalRunsParity = [
  Expect<Equals<PromptEvalRunsResource["create"], V1PromptEvalRuns["promptEvalRunCreate"]>>,
  Expect<Equals<PromptEvalRunsResource["preview"], V1PromptEvalRuns["promptEvalRunPreview"]>>,
  Expect<Equals<PromptEvalRunsResource["list"], V1PromptEvalRuns["promptEvalRunList"]>>,
  Expect<Equals<PromptEvalRunsResource["get"], V1PromptEvalRuns["promptEvalRunGet"]>>,
  Expect<Equals<PromptEvalRunsResource["abort"], V1PromptEvalRuns["promptEvalRunAbort"]>>,
  Expect<Equals<PromptEvalRunsResource["results"], V1PromptEvalRuns["promptEvalRunResults"]>>,
  Expect<Equals<PromptEvalRunsResource["getCase"], V1PromptEvalRuns["promptEvalRunCaseGet"]>>
];

// ─── models, me, knownIssues — reads ────────────────────────────────────────

export type ReadsParity = [
  Expect<Equals<ModelsResource["list"], V1Models["modelList"]>>,
  Expect<Equals<MeResource["get"], V1Me["meGet"]>>,
  // DIVERGENCE — `organizations()`: the types differ, and the generated result
  // still reads as the hand-written one.
  Expect<Equals<Equals<MeResource["organizations"], V1Me["meListOrganizations"]>, false>>,
  Expect<CallerSafe<MeResource["organizations"], V1Me["meListOrganizations"]>>,
  Expect<Equals<MeResource["notificationPreferences"], V1Me["meNotificationPreferencesGet"]>>,
  Expect<
    Equals<MeResource["updateNotificationPreferences"], V1Me["meNotificationPreferencesUpdate"]>
  >,
  // ADAPTED — `forRoute(route)` takes the bare route where the generated method
  // takes `{ route }`; only the RESULT has to agree, and the wire arm pins the query.
  Expect<ResultSafe<KnownIssuesResource["forRoute"], V1KnownIssues["knownIssuesForRoute"]>>,
  Expect<Equals<IssuesResource["list"], V1Issues["issueList"]>>,
  Expect<Equals<DeploymentProfileResource["read"], V1DeploymentProfile["deploymentProfileRead"]>>,
  Expect<Equals<ExecutionGuardResource["get"], V1ExecutionGuard["executionGuardGet"]>>,
  Expect<Equals<ExecutionGuardResource["update"], V1ExecutionGuard["executionGuardUpdate"]>>,
  Expect<Equals<FeatureFlagsResource["read"], V1FeatureFlags["featureFlagsRead"]>>
];

// ─── htmlMessageTemplates — reads, delete, render and fill ──────────────────
// `create` and `update` are not here: their hand bodies take `inputSchema` as an opaque
// `Record<string, unknown>`, which the generated `ParameterSetup` body refuses, so they
// stay hand-written and carry no row.

export type HtmlMessageTemplatesParity = [
  // DIVERGENCE — `list(params)` and `get(id)`: the generated results type `inputSchema` as the
  // contract's `ParameterSetup` where the hand type keeps it opaque, and both still read as the
  // hand-written result.
  Expect<
    Equals<
      Equals<
        HtmlMessageTemplatesResource["list"],
        V1HtmlMessageTemplates["htmlMessageTemplateList"]
      >,
      false
    >
  >,
  Expect<
    CallerSafe<
      HtmlMessageTemplatesResource["list"],
      V1HtmlMessageTemplates["htmlMessageTemplateList"]
    >
  >,
  Expect<
    Equals<
      Equals<HtmlMessageTemplatesResource["get"], V1HtmlMessageTemplates["htmlMessageTemplateGet"]>,
      false
    >
  >,
  Expect<
    CallerSafe<
      HtmlMessageTemplatesResource["get"],
      V1HtmlMessageTemplates["htmlMessageTemplateGet"]
    >
  >,
  Expect<
    Equals<
      HtmlMessageTemplatesResource["delete"],
      V1HtmlMessageTemplates["htmlMessageTemplateDelete"]
    >
  >,
  Expect<
    Equals<
      HtmlMessageTemplatesResource["render"],
      V1HtmlMessageTemplates["htmlMessageTemplateRender"]
    >
  >,
  Expect<
    Equals<HtmlMessageTemplatesResource["fill"], V1HtmlMessageTemplates["htmlMessageTemplateFill"]>
  >,
  // DIVERGENCE — `create` and `update`: the bodies are equal; the result types `inputSchema`
  // as the contract's `ParameterSetup` where the hand type keeps it opaque.
  Expect<
    Equals<
      Equals<
        HtmlMessageTemplatesResource["create"],
        V1HtmlMessageTemplates["htmlMessageTemplateCreate"]
      >,
      false
    >
  >,
  Expect<
    CallerSafe<
      HtmlMessageTemplatesResource["create"],
      V1HtmlMessageTemplates["htmlMessageTemplateCreate"]
    >
  >,
  Expect<
    Equals<
      Equals<
        HtmlMessageTemplatesResource["update"],
        V1HtmlMessageTemplates["htmlMessageTemplateUpdate"]
      >,
      false
    >
  >,
  Expect<
    CallerSafe<
      HtmlMessageTemplatesResource["update"],
      V1HtmlMessageTemplates["htmlMessageTemplateUpdate"]
    >
  >
];

// ─── agentCollections, avatars, cueTranscripts, versions, apiKeyConnections, docs,
// credentials, tracing ──────────────────────────────────────────────────────
//
// Each DIVERGENCE below is a method whose generated type differs from the hand-written
// one — an optional body the generated method makes optional too, or a params/result
// type the contract spells as a wider union — and whose hand-written calls all still
// compile against it.

export type AgentCollectionsParity = [
  Expect<Equals<AgentCollectionsResource["list"], V1AgentCollections["agentCollectionList"]>>,
  Expect<Equals<AgentCollectionsResource["attach"], V1AgentCollections["agentCollectionAttach"]>>,
  Expect<Equals<AgentCollectionsResource["detach"], V1AgentCollections["agentCollectionDetach"]>>
];

export type AvatarsParity = [
  Expect<Equals<AvatarsResource["listRunway"], V1Avatars["avatarRunwayList"]>>
];

export type CueTranscriptsParity = [
  Expect<
    Equals<
      CueTranscriptsResource["listConversations"],
      V1CueTranscripts["cueTranscriptsListConversations"]
    >
  >,
  Expect<
    Equals<CueTranscriptsResource["getTranscript"], V1CueTranscripts["cueTranscriptsGetTranscript"]>
  >,
  // `export` reads the generated `Response` as text, so only the arguments are shared.
  Expect<ArgsSafe<CueTranscriptsResource["export"], V1CueTranscripts["cueTranscriptsExport"]>>
];

export type VersionsParity = [
  Expect<Equals<VersionsResource["list"], V1AgentVersions["versionList"]>>,
  Expect<Equals<VersionsResource["get"], V1AgentVersions["versionGet"]>>,
  Expect<Equals<VersionsResource["createCheckpoint"], V1AgentVersions["versionCreateCheckpoint"]>>,
  Expect<Equals<Equals<VersionsResource["update"], V1AgentVersions["versionUpdate"]>, false>>,
  Expect<CallerSafe<VersionsResource["update"], V1AgentVersions["versionUpdate"]>>,
  Expect<Equals<VersionsResource["delete"], V1AgentVersions["versionDelete"]>>,
  Expect<Equals<VersionsResource["restore"], V1AgentVersions["versionRestore"]>>,
  Expect<Equals<VersionsResource["publish"], V1AgentVersions["versionPublish"]>>
];

export type ApiKeyConnectionsParity = [
  Expect<Equals<ApiKeyConnectionsResource["create"], V1ApiKeyConnections["apiKeyConnectionCreate"]>>
];

export type DocsParity = [Expect<Equals<DocsResource["search"], V1Docs["docsSearch"]>>];

export type CredentialsParity = [
  Expect<Equals<CredentialsResource["list"], V1Credentials["credentialList"]>>,
  Expect<Equals<CredentialsResource["connect"], V1Credentials["credentialConnect"]>>,
  Expect<Equals<CredentialsResource["connectStatus"], V1Credentials["credentialConnectStatus"]>>,
  Expect<Equals<CredentialsResource["get"], V1Credentials["credentialGet"]>>,
  Expect<Equals<Equals<CredentialsResource["update"], V1Credentials["credentialUpdate"]>, false>>,
  Expect<CallerSafe<CredentialsResource["update"], V1Credentials["credentialUpdate"]>>,
  Expect<Equals<CredentialsResource["delete"], V1Credentials["credentialDelete"]>>
];

export type TracingParity = [
  Expect<Equals<Equals<TracingResource["listTraces"], V1Tracing["tracingListTraces"]>, false>>,
  Expect<CallerSafe<TracingResource["listTraces"], V1Tracing["tracingListTraces"]>>,
  Expect<Equals<TracingResource["getTrace"], V1Tracing["tracingGetTrace"]>>,
  Expect<Equals<TracingResource["deleteTrace"], V1Tracing["tracingDeleteTrace"]>>,
  Expect<
    Equals<Equals<TracingResource["listGenerations"], V1Tracing["tracingListGenerations"]>, false>
  >,
  Expect<CallerSafe<TracingResource["listGenerations"], V1Tracing["tracingListGenerations"]>>,
  Expect<Equals<TracingResource["getGeneration"], V1Tracing["tracingGetGeneration"]>>,
  Expect<Equals<TracingResource["listModels"], V1Tracing["tracingListModels"]>>,
  Expect<Equals<TracingResource["getSummary"], V1Tracing["tracingAnalyticsSummary"]>>,
  Expect<
    Equals<
      Equals<TracingResource["getCostBreakdown"], V1Tracing["tracingAnalyticsCostBreakdown"]>,
      false
    >
  >,
  Expect<
    CallerSafe<TracingResource["getCostBreakdown"], V1Tracing["tracingAnalyticsCostBreakdown"]>
  >,
  Expect<Equals<TracingResource["getTimeline"], V1Tracing["tracingAnalyticsTimeline"]>>,
  Expect<Equals<TracingResource["exportTrace"], V1Tracing["tracingExportTrace"]>>,
  Expect<Equals<TracingResource["bulkExport"], V1Tracing["tracingExportBulk"]>>
];

// ─── agentTools, agentSkills, analytics — the delegable half ────────────────
//
// The methods with no row stay hand-written (each resource says why at its `v1` field):
// their hand-written parameters are wider than the contract's, so the generated method
// would refuse calls customers already make.

export type AgentToolsParity = [
  Expect<Equals<Equals<AgentToolsResource["list"], V1AgentTools["toolList"]>, false>>,
  Expect<CallerSafe<AgentToolsResource["list"], V1AgentTools["toolList"]>>,
  Expect<Equals<Equals<AgentToolsResource["get"], V1AgentTools["toolGet"]>, false>>,
  Expect<CallerSafe<AgentToolsResource["get"], V1AgentTools["toolGet"]>>,
  Expect<Equals<AgentToolsResource["delete"], V1AgentTools["toolDelete"]>>,
  // DIVERGENCE — `create` and `update`: the bodies are equal; the result types `config` as the
  // contract's shape where the hand type keeps it opaque.
  Expect<Equals<Equals<AgentToolsResource["create"], V1AgentTools["toolCreate"]>, false>>,
  Expect<CallerSafe<AgentToolsResource["create"], V1AgentTools["toolCreate"]>>,
  Expect<Equals<Equals<AgentToolsResource["update"], V1AgentTools["toolUpdate"]>, false>>,
  Expect<CallerSafe<AgentToolsResource["update"], V1AgentTools["toolUpdate"]>>,
  Expect<
    Equals<
      Equals<AgentToolsResource["attachCollection"], V1AgentTools["toolAttachCollection"]>,
      false
    >
  >,
  Expect<CallerSafe<AgentToolsResource["attachCollection"], V1AgentTools["toolAttachCollection"]>>
];

export type AgentSkillsParity = [
  Expect<Equals<AgentSkillsResource["list"], V1AgentSkills["agentSkillList"]>>,
  Expect<Equals<AgentSkillsResource["get"], V1AgentSkills["agentSkillGet"]>>,
  Expect<Equals<Equals<AgentSkillsResource["update"], V1AgentSkills["agentSkillUpdate"]>, false>>,
  Expect<CallerSafe<AgentSkillsResource["update"], V1AgentSkills["agentSkillUpdate"]>>,
  Expect<Equals<AgentSkillsResource["delete"], V1AgentSkills["agentSkillDelete"]>>,
  Expect<
    Equals<Equals<AgentSkillsResource["uploadZip"], V1AgentSkills["agentSkillUpload"]>, false>
  >,
  Expect<CallerSafe<AgentSkillsResource["uploadZip"], V1AgentSkills["agentSkillUpload"]>>,
  Expect<Equals<AgentSkillsResource["getDownloadUrl"], V1AgentSkills["agentSkillDownloadUrl"]>>
];

export type AnalyticsParity = [
  Expect<Equals<AnalyticsResource["query"], V1Analytics["analyticsQuery"]>>,
  Expect<Equals<AnalyticsResource["getOverview"], V1Analytics["analyticsOverview"]>>,
  Expect<Equals<AnalyticsResource["listFeedback"], V1Analytics["analyticsFeedback"]>>,
  Expect<Equals<AnalyticsResource["queryStructured"], V1Analytics["analyticsQueryStructured"]>>,
  // `exportCsv` reads the generated `Response` as text, so only the arguments are shared.
  Expect<ArgsSafe<AnalyticsResource["exportCsv"], V1Analytics["analyticsExport"]>>
];

// ─── agents, mcpServers, permissions, promptAssistant, toolConnection, vault,
// workflowExecutions ─────────────────────────────────────────────────────────

export type AgentsParity = [
  Expect<Equals<AgentsResource["uploadProfilePicture"], V1Agents["agentUploadProfilePicture"]>>,
  Expect<Equals<AgentsResource["generateProfilePicture"], V1Agents["agentGenerateProfilePicture"]>>,
  Expect<Equals<AgentsResource["list"], V1Agents["agentList"]>>,
  Expect<Equals<AgentsResource["get"], V1Agents["agentGet"]>>,
  Expect<Equals<Equals<AgentsResource["create"], V1Agents["agentCreate"]>, false>>,
  Expect<CallerSafe<AgentsResource["create"], V1Agents["agentCreate"]>>,
  Expect<Equals<Equals<AgentsResource["update"], V1Agents["agentUpdate"]>, false>>,
  Expect<CallerSafe<AgentsResource["update"], V1Agents["agentUpdate"]>>,
  Expect<Equals<AgentsResource["delete"], V1Agents["agentDelete"]>>,
  Expect<Equals<AgentsResource["duplicate"], V1Agents["agentDuplicate"]>>,
  Expect<Equals<AgentsResource["pause"], V1Agents["agentPause"]>>,
  Expect<Equals<AgentsResource["resume"], V1Agents["agentResume"]>>,
  Expect<Equals<AgentsResource["favorite"], V1Agents["agentFavorite"]>>,
  Expect<Equals<AgentsResource["unfavorite"], V1Agents["agentUnfavorite"]>>
];

export type McpServersParity = [
  Expect<Equals<McpServersResource["list"], V1McpServers["mcpServerList"]>>,
  Expect<Equals<McpServersResource["get"], V1McpServers["mcpServerGet"]>>,
  Expect<Equals<McpServersResource["sync"], V1McpServers["mcpServerSync"]>>,
  Expect<Equals<Equals<McpServersResource["callTool"], V1McpServers["mcpServerToolCall"]>, false>>,
  Expect<CallerSafe<McpServersResource["callTool"], V1McpServers["mcpServerToolCall"]>>
];

export type PermissionsParity = [
  Expect<
    Equals<
      PermissionsResource["listResourceAccess"],
      V1Permissions["permissionsListResourceAccess"]
    >
  >,
  Expect<Equals<PermissionsResource["grant"], V1Permissions["permissionsGrant"]>>,
  Expect<Equals<PermissionsResource["revoke"], V1Permissions["permissionsRevoke"]>>,
  Expect<Equals<PermissionsResource["getOrgSettings"], V1Permissions["permissionsGetOrgSettings"]>>,
  Expect<
    Equals<
      PermissionsResource["updateResourceTypeVisibility"],
      V1Permissions["permissionsUpdateResourceTypeVisibility"]
    >
  >
];

export type PromptAssistantParity = [
  Expect<Equals<PromptAssistantResource["chat"], V1PromptAssistant["promptAssistantChat"]>>,
  Expect<
    Equals<PromptAssistantResource["listThreads"], V1PromptAssistant["promptAssistantListThreads"]>
  >,
  Expect<
    Equals<PromptAssistantResource["getThread"], V1PromptAssistant["promptAssistantGetThread"]>
  >,
  Expect<
    Equals<
      PromptAssistantResource["deleteThread"],
      V1PromptAssistant["promptAssistantDeleteThread"]
    >
  >
];

export type ToolConnectionParity = [
  Expect<Equals<ToolConnectionResource["connect"], V1ToolConnection["toolConnectionConnect"]>>,
  Expect<
    Equals<
      ToolConnectionResource["pollStatus"],
      V1ToolConnection["toolConnectionGetHandshakeStatus"]
    >
  >,
  Expect<
    Equals<
      ToolConnectionResource["createPipedreamCredential"],
      V1ToolConnection["toolConnectionCreatePipedreamCredential"]
    >
  >,
  Expect<
    Equals<
      ToolConnectionResource["deleteCredential"],
      V1ToolConnection["toolConnectionDeleteCredential"]
    >
  >
];

export type VaultParity = [
  Expect<Equals<VaultResource["listProviders"], V1Vault["vaultProviderList"]>>,
  Expect<Equals<VaultResource["listSecrets"], V1Vault["vaultSecretList"]>>,
  Expect<Equals<VaultResource["setSecret"], V1Vault["vaultSecretPut"]>>,
  Expect<Equals<VaultResource["deleteSecret"], V1Vault["vaultSecretDelete"]>>
];

export type WorkflowExecutionsParity = [
  // `diagnose` adapts `{ verbose }` to the generated params, sending `verbose` only when true.
  Expect<
    ResultSafe<
      WorkflowExecutionsResource["diagnose"],
      V1WorkflowExecutions["workflowExecutionDiagnose"]
    >
  >,
  Expect<
    Equals<
      Equals<WorkflowExecutionsResource["list"], V1WorkflowExecutions["workflowExecutionList"]>,
      false
    >
  >,
  Expect<
    CallerSafe<WorkflowExecutionsResource["list"], V1WorkflowExecutions["workflowExecutionList"]>
  >,
  Expect<
    Equals<
      Equals<
        WorkflowExecutionsResource["listByWorkflow"],
        V1WorkflowExecutions["workflowExecutionListForWorkflow"]
      >,
      false
    >
  >,
  Expect<
    CallerSafe<
      WorkflowExecutionsResource["listByWorkflow"],
      V1WorkflowExecutions["workflowExecutionListForWorkflow"]
    >
  >,
  Expect<Equals<WorkflowExecutionsResource["get"], V1WorkflowExecutions["workflowExecutionGet"]>>,
  Expect<
    Equals<
      WorkflowExecutionsResource["getNodeResult"],
      V1WorkflowExecutions["workflowExecutionGetNodeResult"]
    >
  >,
  Expect<
    Equals<
      WorkflowExecutionsResource["getOutput"],
      V1WorkflowExecutions["workflowExecutionGetOutput"]
    >
  >,
  Expect<
    Equals<
      WorkflowExecutionsResource["retryNode"],
      V1WorkflowExecutions["workflowExecutionRetryNode"]
    >
  >,
  Expect<
    Equals<WorkflowExecutionsResource["cancel"], V1WorkflowExecutions["workflowExecutionCancel"]>
  >,
  Expect<Equals<WorkflowExecutionsResource["poll"], V1WorkflowExecutions["workflowExecutionPoll"]>>,
  Expect<
    Equals<
      WorkflowExecutionsResource["pollByToken"],
      V1WorkflowExecutions["workflowExecutionPollByToken"]
    >
  >,
  Expect<
    Equals<WorkflowExecutionsResource["export"], V1WorkflowExecutions["workflowExecutionExport"]>
  >
];

// ─── roles, tracks ──────────────────────────────────────────────────────────
//
// `roles.update` and `tracks.readRollups` carry no row: the generated method refuses a call
// the hand-written one accepts, so they keep their own request.

export type RolesParity = [
  // DIVERGENCE — `update`: the contract reads the raw body through `.passthrough()` so it can
  // name an unknown key in its 400, which widens the generated body with an index signature.
  Expect<Equals<Equals<RolesResource["update"], V1Roles["rolesUpdate"]>, false>>,
  Expect<CallerSafe<RolesResource["update"], V1Roles["rolesUpdate"]>>,
  Expect<Equals<RolesResource["listAccessRequests"], V1Roles["rolesListAccessRequests"]>>,
  Expect<Equals<RolesResource["listCreationRequests"], V1Roles["roleCreationRequestsList"]>>,
  Expect<Equals<RolesResource["listDeletionRequests"], V1Roles["roleDeletionRequestsList"]>>,
  Expect<Equals<RolesResource["list"], V1Roles["rolesList"]>>,
  Expect<Equals<RolesResource["get"], V1Roles["rolesGet"]>>,
  Expect<Equals<RolesResource["listSystems"], V1Roles["rolesListResources"]>>,
  Expect<Equals<RolesResource["listMembers"], V1Roles["rolesListMembers"]>>,
  Expect<Equals<RolesResource["listPermissionSets"], V1Roles["rolesListPermissionSets"]>>,
  Expect<Equals<RolesResource["listCollectionGrants"], V1Roles["rolesListCollectionGrants"]>>,
  Expect<Equals<RolesResource["listWorkspaceGrants"], V1Roles["rolesListWorkspaceGrants"]>>,
  Expect<Equals<RolesResource["getCoverage"], V1Roles["rolesGetCoverage"]>>,
  Expect<Equals<RolesResource["listJobTypes"], V1Roles["roleJobTypesList"]>>,
  Expect<Equals<RolesResource["create"], V1Roles["rolesCreate"]>>,
  Expect<Equals<RolesResource["delete"], V1Roles["rolesDelete"]>>,
  Expect<Equals<RolesResource["pause"], V1Roles["rolesPause"]>>,
  Expect<Equals<RolesResource["resume"], V1Roles["rolesResume"]>>,
  Expect<Equals<RolesResource["attachSystem"], V1Roles["rolesAttachResource"]>>,
  Expect<Equals<RolesResource["detachSystem"], V1Roles["rolesDetachResource"]>>,
  Expect<Equals<RolesResource["upsertMember"], V1Roles["rolesUpsertMember"]>>,
  Expect<Equals<RolesResource["removeMember"], V1Roles["rolesRemoveMember"]>>,
  Expect<Equals<RolesResource["grantCollection"], V1Roles["rolesCreateCollectionGrant"]>>,
  Expect<Equals<RolesResource["revokeCollection"], V1Roles["rolesDeleteCollectionGrant"]>>,
  Expect<Equals<RolesResource["grantWorkspace"], V1Roles["rolesCreateWorkspaceGrant"]>>,
  Expect<Equals<RolesResource["revokeWorkspace"], V1Roles["rolesDeleteWorkspaceGrant"]>>,
  Expect<Equals<RolesResource["createPermissionSet"], V1Roles["rolesCreatePermissionSet"]>>,
  Expect<
    Equals<Equals<RolesResource["updatePermissionSet"], V1Roles["rolesUpdatePermissionSet"]>, false>
  >,
  Expect<CallerSafe<RolesResource["updatePermissionSet"], V1Roles["rolesUpdatePermissionSet"]>>,
  Expect<Equals<RolesResource["deletePermissionSet"], V1Roles["rolesDeletePermissionSet"]>>,
  Expect<Equals<RolesResource["addPermissionSetMember"], V1Roles["rolesAddPermissionSetMember"]>>,
  Expect<
    Equals<RolesResource["removePermissionSetMember"], V1Roles["rolesRemovePermissionSetMember"]>
  >,
  Expect<Equals<RolesResource["createAccessRequest"], V1Roles["roleAccessRequestsCreate"]>>,
  Expect<Equals<RolesResource["reviewAccessRequest"], V1Roles["roleAccessRequestsReview"]>>,
  Expect<Equals<RolesResource["getManagementSettings"], V1Roles["roleManagementSettingsGet"]>>,
  Expect<Equals<RolesResource["getCreationRequest"], V1Roles["roleCreationRequestsGet"]>>,
  Expect<Equals<RolesResource["reviewCreationRequest"], V1Roles["roleCreationRequestsReview"]>>,
  Expect<Equals<RolesResource["getDeletionRequest"], V1Roles["roleDeletionRequestsGet"]>>,
  Expect<Equals<RolesResource["reviewDeletionRequest"], V1Roles["roleDeletionRequestsReview"]>>,
  Expect<Equals<RolesResource["createJobType"], V1Roles["roleJobTypesCreate"]>>,
  Expect<Equals<RolesResource["updateJobType"], V1Roles["roleJobTypesUpdate"]>>,
  Expect<Equals<RolesResource["deleteJobType"], V1Roles["roleJobTypesDelete"]>>,
  Expect<Equals<RolesResource["getAutomationSettings"], V1Roles["roleAutomationSettingsGet"]>>,
  Expect<
    Equals<RolesResource["upsertAutomationSettings"], V1Roles["roleAutomationSettingsUpsert"]>
  >,
  Expect<Equals<RolesResource["listScopeLines"], V1Roles["rolesListScopeLines"]>>,
  Expect<Equals<RolesResource["replaceScopeLines"], V1Roles["rolesReplaceScopeLines"]>>,
  Expect<Equals<RolesResource["listVariables"], V1Roles["rolesListVariables"]>>,
  Expect<Equals<RolesResource["replaceVariables"], V1Roles["rolesReplaceVariables"]>>,
  Expect<Equals<RolesResource["getWorkingYear"], V1Roles["rolesGetWorkingYear"]>>,
  Expect<Equals<RolesResource["upsertWorkingYear"], V1Roles["rolesUpsertWorkingYear"]>>,
  Expect<Equals<RolesResource["getSystemPolicy"], V1Roles["rolesGetSystemPolicy"]>>,
  Expect<Equals<RolesResource["upsertSystemPolicy"], V1Roles["rolesUpsertSystemPolicy"]>>,
  Expect<
    Equals<RolesResource["transitionSystemLifecycle"], V1Roles["rolesTransitionSystemLifecycle"]>
  >,
  Expect<Equals<RolesResource["listResponsibilities"], V1Roles["rolesListResponsibilities"]>>,
  Expect<Equals<RolesResource["addResponsibility"], V1Roles["rolesAddResponsibility"]>>,
  Expect<Equals<RolesResource["removeResponsibility"], V1Roles["rolesRemoveResponsibility"]>>,
  Expect<Equals<RolesResource["listTasks"], V1Roles["rolesListTasks"]>>,
  Expect<Equals<RolesResource["replaceTasks"], V1Roles["rolesReplaceTasks"]>>,
  Expect<Equals<RolesResource["listTaskDuties"], V1Roles["rolesListTaskDuties"]>>,
  Expect<Equals<RolesResource["replaceTaskDuties"], V1Roles["rolesReplaceTaskDuties"]>>,
  Expect<Equals<RolesResource["listBoards"], V1Roles["rolesListBoards"]>>,
  Expect<Equals<RolesResource["createBoard"], V1Roles["rolesCreateBoard"]>>,
  Expect<Equals<RolesResource["reorderBoards"], V1Roles["rolesReorderBoards"]>>,
  Expect<Equals<Equals<RolesResource["updateBoard"], V1Roles["rolesUpdateBoard"]>, false>>,
  Expect<CallerSafe<RolesResource["updateBoard"], V1Roles["rolesUpdateBoard"]>>,
  Expect<Equals<RolesResource["deleteBoard"], V1Roles["rolesDeleteBoard"]>>,
  Expect<Equals<RolesResource["moveBoardCard"], V1Roles["rolesMoveBoardCard"]>>
];

export type TracksParity = [
  // `readRollups` adapts its id array to the generated comma-joined `trackIds`.
  Expect<ResultSafe<TracksResource["readRollups"], V1Tracks["trackListRollups"]>>,
  Expect<Equals<TracksResource["create"], V1Tracks["trackCreate"]>>,
  Expect<Equals<TracksResource["updateCurrentStep"], V1Tracks["trackUpdateCurrentStep"]>>,
  Expect<Equals<TracksResource["setStatus"], V1Tracks["trackSetStatus"]>>,
  Expect<Equals<TracksResource["archive"], V1Tracks["trackArchive"]>>,
  Expect<Equals<TracksResource["setNextOwner"], V1Tracks["trackSetNextOwner"]>>,
  Expect<Equals<TracksResource["list"], V1Tracks["trackList"]>>,
  Expect<Equals<TracksResource["get"], V1Tracks["trackRead"]>>,
  Expect<Equals<TracksResource["readRollup"], V1Tracks["trackReadRollup"]>>,
  Expect<Equals<TracksResource["listReady"], V1Tracks["trackListReady"]>>,
  Expect<Equals<TracksResource["listReadyTasks"], V1Tracks["trackListReadyTasks"]>>,
  Expect<Equals<TracksResource["listTasks"], V1Tracks["trackListTasks"]>>,
  Expect<Equals<TracksResource["createDependencyEdge"], V1Tracks["trackCreateDependencyEdge"]>>,
  Expect<Equals<TracksResource["listDependencyEdges"], V1Tracks["trackListDependencyEdges"]>>,
  Expect<Equals<TracksResource["createSection"], V1Tracks["trackCreateSection"]>>,
  Expect<Equals<TracksResource["listSections"], V1Tracks["trackListSections"]>>,
  Expect<Equals<TracksResource["renameSection"], V1Tracks["trackRenameSection"]>>,
  Expect<Equals<TracksResource["readTask"], V1Tracks["trackReadTask"]>>,
  Expect<Equals<TracksResource["claimTask"], V1Tracks["trackClaimTask"]>>,
  Expect<Equals<TracksResource["toggleTask"], V1Tracks["trackToggleTask"]>>,
  Expect<Equals<TracksResource["createTaskEdge"], V1Tracks["trackCreateTaskEdge"]>>,
  Expect<Equals<TracksResource["listTaskEdges"], V1Tracks["trackListTaskEdges"]>>,
  Expect<Equals<Equals<TracksResource["importPlan"], V1Tracks["trackImportPlan"]>, false>>,
  Expect<CallerSafe<TracksResource["importPlan"], V1Tracks["trackImportPlan"]>>,
  Expect<Equals<TracksResource["listAgents"], V1Tracks["trackListAgents"]>>,
  Expect<Equals<TracksResource["openAgent"], V1Tracks["trackOpenAgent"]>>,
  Expect<Equals<TracksResource["beatAgent"], V1Tracks["trackBeatAgent"]>>,
  Expect<Equals<TracksResource["closeAgent"], V1Tracks["trackCloseAgent"]>>,
  Expect<Equals<TracksResource["listDiaryEntries"], V1Tracks["trackListDiaryEntries"]>>,
  Expect<Equals<TracksResource["appendDiaryEntry"], V1Tracks["trackAppendDiaryEntry"]>>,
  Expect<Equals<TracksResource["listMemoryEntries"], V1Tracks["trackListMemoryEntries"]>>,
  Expect<Equals<TracksResource["putMemoryEntry"], V1Tracks["trackPutMemoryEntry"]>>,
  Expect<Equals<TracksResource["deleteMemoryEntry"], V1Tracks["trackDeleteMemoryEntry"]>>,
  Expect<Equals<TracksResource["listEvents"], V1Tracks["trackListEvents"]>>,
  Expect<Equals<TracksResource["listOrganizationEvents"], V1Tracks["trackListOrganizationEvents"]>>,
  Expect<Equals<TracksResource["appendEvent"], V1Tracks["trackAppendEvent"]>>
];

export type WorkflowsParity = [
  Expect<
    Equals<
      WorkflowsResource["listPlatformListenerEvents"],
      V1WorkflowBuilder["workflowBuilderListPlatformListenerEvents"]
    >
  >,
  Expect<Equals<WorkflowsResource["list"], V1Workflows["workflowList"]>>,
  Expect<Equals<WorkflowsResource["create"], V1Workflows["workflowCreate"]>>,
  Expect<Equals<WorkflowsResource["get"], V1Workflows["workflowGet"]>>,
  Expect<Equals<WorkflowsResource["delete"], V1Workflows["workflowDelete"]>>,
  Expect<Equals<WorkflowsResource["duplicate"], V1Workflows["workflowDuplicate"]>>,
  Expect<Equals<WorkflowsResource["publish"], V1Workflows["workflowPublish"]>>,
  Expect<Equals<WorkflowsResource["unpublish"], V1Workflows["workflowUnpublish"]>>,
  Expect<Equals<WorkflowsResource["getWebhookSecret"], V1Workflows["workflowGetWebhookSecret"]>>,
  Expect<Equals<Equals<WorkflowsResource["update"], V1Workflows["workflowUpdate"]>, false>>,
  Expect<CallerSafe<WorkflowsResource["update"], V1Workflows["workflowUpdate"]>>,
  Expect<Equals<Equals<WorkflowsResource["uploadIcon"], V1Workflows["workflowUploadIcon"]>, false>>,
  Expect<CallerSafe<WorkflowsResource["uploadIcon"], V1Workflows["workflowUploadIcon"]>>
];

export type DocumentsParity = [
  Expect<Equals<DocumentsResource["get"], V1Documents["documentGet"]>>,
  // ADAPTED: positional `description`/`metadata` become the generated `fields`, with
  // `metadata` serialised to the JSON text the multipart contract takes.
  Expect<ResultSafe<DocumentsResource["uploadFile"], V1Documents["documentUploadFile"]>>,
  Expect<Equals<DocumentsResource["createText"], V1Documents["documentCreateText"]>>,
  Expect<Equals<DocumentsResource["addWebsite"], V1Documents["documentAddWebsite"]>>,
  Expect<Equals<DocumentsResource["createGoogleSheet"], V1Documents["documentCreateGoogleSheet"]>>,
  Expect<Equals<DocumentsResource["list"], V1Documents["documentList"]>>,
  Expect<Equals<DocumentsResource["delete"], V1Documents["documentDelete"]>>,
  Expect<Equals<DocumentsResource["getDownloadUrl"], V1Documents["documentDownload"]>>,
  Expect<Equals<DocumentsResource["getPreviewUrl"], V1Documents["documentPreview"]>>,
  Expect<Equals<DocumentsResource["listChildren"], V1Documents["documentListChildren"]>>,
  Expect<Equals<DocumentsResource["reprocess"], V1Documents["documentReprocess"]>>,
  Expect<Equals<DocumentsResource["createFolder"], V1Documents["documentCreateFolder"]>>,
  Expect<Equals<Equals<DocumentsResource["update"], V1Documents["documentUpdate"]>, false>>,
  Expect<CallerSafe<DocumentsResource["update"], V1Documents["documentUpdate"]>>
];

export type EvaluationsParity = [
  Expect<Equals<EvaluationsResource["addDatasetRow"], V1Evaluations["evaluationDatasetAddRow"]>>,
  Expect<Equals<EvaluationsResource["createSession"], V1Evaluations["evaluationCreate"]>>,
  Expect<Equals<EvaluationsResource["listSessions"], V1Evaluations["evaluationList"]>>,
  Expect<Equals<EvaluationsResource["getSession"], V1Evaluations["evaluationGet"]>>,
  Expect<Equals<EvaluationsResource["deleteSession"], V1Evaluations["evaluationDelete"]>>,
  Expect<Equals<EvaluationsResource["getDatasetRows"], V1Evaluations["evaluationDatasetRows"]>>,
  Expect<Equals<EvaluationsResource["execute"], V1Evaluations["evaluationExecute"]>>,
  Expect<Equals<EvaluationsResource["judge"], V1Evaluations["evaluationJudge"]>>,
  Expect<Equals<EvaluationsResource["getResults"], V1Evaluations["evaluationResults"]>>,
  Expect<Equals<EvaluationsResource["listFormats"], V1Evaluations["evaluationFormats"]>>,
  Expect<Equals<EvaluationsResource["listJudges"], V1Evaluations["evaluationJudges"]>>,
  Expect<
    Equals<
      Equals<EvaluationsResource["uploadDataset"], V1Evaluations["evaluationDatasetUpload"]>,
      false
    >
  >,
  Expect<CallerSafe<EvaluationsResource["uploadDataset"], V1Evaluations["evaluationDatasetUpload"]>>
];

export type DeploymentsParity = [
  Expect<Equals<DeploymentsResource["create"], V1Deployments["deploymentCreate"]>>,
  // DIVERGENCE — `update`: the generated body is optional, the hand body required.
  Expect<Equals<Equals<DeploymentsResource["update"], V1Deployments["deploymentUpdate"]>, false>>,
  Expect<CallerSafe<DeploymentsResource["update"], V1Deployments["deploymentUpdate"]>>,
  Expect<Equals<DeploymentsResource["list"], V1Deployments["deploymentList"]>>,
  Expect<Equals<DeploymentsResource["get"], V1Deployments["deploymentGet"]>>,
  Expect<Equals<DeploymentsResource["delete"], V1Deployments["deploymentDelete"]>>,
  Expect<Equals<DeploymentsResource["getStatistics"], V1Deployments["deploymentStatistics"]>>,
  Expect<Equals<DeploymentsResource["getEmbedConfig"], V1Deployments["deploymentGetEmbedConfig"]>>,
  Expect<
    Equals<
      DeploymentsResource["createAvatarSession"],
      V1Deployments["deploymentAvatarSessionCreate"]
    >
  >,
  Expect<
    Equals<DeploymentsResource["endAvatarSession"], V1Deployments["deploymentAvatarSessionEnd"]>
  >,
  Expect<
    Equals<
      DeploymentsResource["listDeploymentTemplates"],
      V1Deployments["deploymentWhatsappTemplateList"]
    >
  >,
  Expect<
    Equals<
      DeploymentsResource["attachDeploymentTemplate"],
      V1Deployments["deploymentWhatsappTemplateAttach"]
    >
  >,
  Expect<
    Equals<
      DeploymentsResource["detachDeploymentTemplate"],
      V1Deployments["deploymentWhatsappTemplateDetach"]
    >
  >,
  Expect<
    Equals<
      Equals<
        DeploymentsResource["updateEmbedConfig"],
        V1Deployments["deploymentUpdateEmbedConfig"]
      >,
      false
    >
  >,
  Expect<
    CallerSafe<
      DeploymentsResource["updateEmbedConfig"],
      V1Deployments["deploymentUpdateEmbedConfig"]
    >
  >,
  Expect<
    Equals<
      Equals<
        DeploymentsResource["updateDeploymentTemplate"],
        V1Deployments["deploymentWhatsappTemplateUpdate"]
      >,
      false
    >
  >,
  Expect<
    CallerSafe<
      DeploymentsResource["updateDeploymentTemplate"],
      V1Deployments["deploymentWhatsappTemplateUpdate"]
    >
  >,
  Expect<
    Equals<
      Equals<
        DeploymentsResource["updateDeploymentTemplateSettings"],
        V1Deployments["deploymentWhatsappTemplateSettingsUpdate"]
      >,
      false
    >
  >,
  Expect<
    CallerSafe<
      DeploymentsResource["updateDeploymentTemplateSettings"],
      V1Deployments["deploymentWhatsappTemplateSettingsUpdate"]
    >
  >
];

export type WorkflowSubResourcesParity = [
  Expect<
    Equals<WorkflowsResource["listNodeTypes"], V1WorkflowBuilder["workflowBuilderListNodeTypes"]>
  >,
  Expect<
    Equals<
      WorkflowsResource["getNodeTypeSchema"],
      V1WorkflowBuilder["workflowBuilderGetNodeTypeSchema"]
    >
  >,
  Expect<
    Equals<
      WorkflowsResource["listPlatformListenerEvents"],
      V1WorkflowBuilder["workflowBuilderListPlatformListenerEvents"]
    >
  >,
  Expect<Equals<WorkflowsResource["createNode"], V1WorkflowNodes["workflowNodeCreate"]>>,
  Expect<Equals<WorkflowsResource["getNode"], V1WorkflowNodes["workflowNodeGet"]>>,
  Expect<Equals<WorkflowsResource["deleteNode"], V1WorkflowNodes["workflowNodeDelete"]>>,
  Expect<
    Equals<WorkflowsResource["replaceTrigger"], V1WorkflowNodes["workflowNodeReplaceTrigger"]>
  >,
  Expect<Equals<WorkflowsResource["listBranches"], V1WorkflowNodes["workflowNodeListBranches"]>>,
  Expect<Equals<WorkflowsResource["createBranch"], V1WorkflowNodes["workflowNodeCreateBranch"]>>,
  Expect<Equals<WorkflowsResource["createEdge"], V1WorkflowEdges["workflowEdgeCreate"]>>,
  Expect<Equals<WorkflowsResource["deleteEdge"], V1WorkflowEdges["workflowEdgeDelete"]>>,
  Expect<Equals<WorkflowsResource["deleteBranch"], V1WorkflowNodes["workflowNodeDeleteBranch"]>>,
  Expect<Equals<WorkflowsResource["getOverview"], V1WorkflowOverview["workflowOverviewGet"]>>,
  Expect<Equals<WorkflowsResource["layout"], V1WorkflowOverview["workflowOverviewLayout"]>>,
  Expect<
    Equals<
      WorkflowsResource["getAvailableVariables"],
      V1WorkflowOverview["workflowOverviewGetAvailableVariables"]
    >
  >,
  Expect<
    Equals<
      WorkflowsResource["getOutputFormat"],
      V1WorkflowOverview["workflowOverviewGetOutputFormat"]
    >
  >,
  Expect<
    Equals<
      WorkflowsResource["getWebhookTestPayload"],
      V1WorkflowTesting["workflowTestingGetWebhookTestPayload"]
    >
  >,
  Expect<Equals<WorkflowsResource["validate"], V1WorkflowOverview["workflowOverviewValidate"]>>,
  Expect<Equals<WorkflowsResource["testNode"], V1WorkflowTesting["workflowTestingTestNode"]>>,
  Expect<
    Equals<WorkflowsResource["testWorkflow"], V1WorkflowTesting["workflowTestingTestWorkflow"]>
  >,
  Expect<
    Equals<
      WorkflowsResource["getExecutionStatus"],
      V1WorkflowTesting["workflowTestingGetExecutionStatus"]
    >
  >,
  Expect<
    Equals<
      WorkflowsResource["getNodeExecutionResult"],
      V1WorkflowTesting["workflowTestingGetNodeExecutionResult"]
    >
  >,
  Expect<
    Equals<WorkflowsResource["stopExecution"], V1WorkflowTesting["workflowTestingStopExecution"]>
  >,
  Expect<
    Equals<Equals<WorkflowsResource["batch"], V1WorkflowBatch["workflowBatchExecute"]>, false>
  >,
  Expect<CallerSafe<WorkflowsResource["batch"], V1WorkflowBatch["workflowBatchExecute"]>>,
  Expect<
    Equals<Equals<WorkflowsResource["updateNode"], V1WorkflowNodes["workflowNodeUpdate"]>, false>
  >,
  Expect<CallerSafe<WorkflowsResource["updateNode"], V1WorkflowNodes["workflowNodeUpdate"]>>,
  Expect<
    Equals<
      Equals<WorkflowsResource["reloadProps"], V1WorkflowNodes["workflowNodeReloadProps"]>,
      false
    >
  >,
  Expect<CallerSafe<WorkflowsResource["reloadProps"], V1WorkflowNodes["workflowNodeReloadProps"]>>,
  Expect<
    Equals<
      Equals<WorkflowsResource["updateBranch"], V1WorkflowNodes["workflowNodeUpdateBranch"]>,
      false
    >
  >,
  Expect<CallerSafe<WorkflowsResource["updateBranch"], V1WorkflowNodes["workflowNodeUpdateBranch"]>>
];

export type SkillsParity = [
  Expect<Equals<SkillsResource["listWorkflows"], V1Skills["skillsListWorkflows"]>>,
  Expect<Equals<SkillsResource["getWorkflow"], V1Skills["skillsGetWorkflow"]>>,
  Expect<Equals<SkillsResource["listTasks"], V1Skills["skillsListTasks"]>>,
  Expect<Equals<SkillsResource["listCollections"], V1Skills["skillsListCollections"]>>,
  Expect<Equals<SkillsResource["getCollection"], V1Skills["skillsGetCollection"]>>,
  Expect<Equals<SkillsResource["listDocumentTemplates"], V1Skills["skillsListDocumentTemplates"]>>,
  Expect<Equals<SkillsResource["getDocumentTemplate"], V1Skills["skillsGetDocumentTemplate"]>>,
  Expect<
    Equals<SkillsResource["createDocumentTemplate"], V1Skills["skillsCreateDocumentTemplate"]>
  >,
  Expect<
    Equals<
      SkillsResource["uploadDocumentTemplateFile"],
      V1Skills["skillsUploadDocumentTemplateFile"]
    >
  >,
  Expect<
    Equals<SkillsResource["deleteDocumentTemplate"], V1Skills["skillsDeleteDocumentTemplate"]>
  >,
  Expect<Equals<SkillsResource["deleteTask"], V1Skills["skillsDeleteTask"]>>,
  // The generated bodies also name the legacy keys the contract refuses (typed `?: undefined`),
  // so the hand bodies are caller-safe subsets.
  Expect<Equals<Equals<SkillsResource["createTask"], V1Skills["skillsCreateTask"]>, false>>,
  Expect<CallerSafe<SkillsResource["createTask"], V1Skills["skillsCreateTask"]>>,
  Expect<Equals<Equals<SkillsResource["updateTask"], V1Skills["skillsUpdateTask"]>, false>>,
  Expect<CallerSafe<SkillsResource["updateTask"], V1Skills["skillsUpdateTask"]>>,
  Expect<
    Equals<
      Equals<
        SkillsResource["bulkUpdateTaskModelConfig"],
        V1Skills["skillsBulkUpdateTaskModelConfig"]
      >,
      false
    >
  >,
  Expect<
    CallerSafe<
      SkillsResource["bulkUpdateTaskModelConfig"],
      V1Skills["skillsBulkUpdateTaskModelConfig"]
    >
  >,
  Expect<Equals<Equals<SkillsResource["executeTask"], V1Skills["skillsExecuteTask"]>, false>>,
  Expect<CallerSafe<SkillsResource["executeTask"], V1Skills["skillsExecuteTask"]>>,
  Expect<
    Equals<
      Equals<SkillsResource["createExternalTool"], V1ExternalTools["skillsCreateExternalTool"]>,
      false
    >
  >,
  Expect<
    CallerSafe<SkillsResource["createExternalTool"], V1ExternalTools["skillsCreateExternalTool"]>
  >,
  // `updateExternalToolAuth` wraps its argument as `{ auth }` for the generated update.
  Expect<
    ResultSafe<
      SkillsResource["updateExternalToolAuth"],
      V1ExternalTools["skillsUpdateExternalTool"]
    >
  >,
  // These four adapt their ARGUMENTS: a `force` boolean becomes the contract's `"true"`
  // query literal, a credential `name` becomes `{ name }`, and `duplicateTask`'s body
  // defaults to `{}`. Their results read as the hand-written ones.
  Expect<ResultSafe<SkillsResource["duplicateTask"], V1Skills["skillsDuplicateTask"]>>,
  Expect<
    ResultSafe<SkillsResource["updateExternalTool"], V1ExternalTools["skillsUpdateExternalTool"]>
  >,
  Expect<
    ResultSafe<SkillsResource["deleteExternalTool"], V1ExternalTools["skillsDeleteExternalTool"]>
  >,
  Expect<
    ResultSafe<
      SkillsResource["initiateClientCredentials"],
      V1ToolConnection["toolConnectionInitiateClientCredentials"]
    >
  >,
  Expect<Equals<SkillsResource["createCollection"], V1Skills["skillsCreateCollection"]>>,
  Expect<Equals<SkillsResource["listExternalTools"], V1ExternalTools["skillsListExternalTools"]>>,
  Expect<Equals<SkillsResource["getExternalTool"], V1ExternalTools["skillsGetExternalTool"]>>,
  Expect<
    Equals<SkillsResource["uploadExternalToolIcon"], V1Skills["skillsUploadExternalToolIcon"]>
  >,
  Expect<Equals<SkillsResource["testExternalTool"], V1ExternalTools["skillsTestExternalTool"]>>,
  Expect<
    Equals<
      SkillsResource["attachDocumentsToCollection"],
      V1Skills["skillsAttachCollectionDocuments"]
    >
  >,
  Expect<
    Equals<SkillsResource["generateDocumentTemplate"], V1Skills["skillsGenerateDocumentTemplate"]>
  >,
  Expect<
    Equals<SkillsResource["listCollectionDocuments"], V1Skills["skillsListCollectionDocuments"]>
  >,
  Expect<
    Equals<SkillsResource["removeCollectionDocument"], V1Skills["skillsRemoveCollectionDocument"]>
  >,
  Expect<
    Equals<SkillsResource["getCollectionStatistics"], V1Skills["skillsGetCollectionStatistics"]>
  >,
  Expect<Equals<SkillsResource["searchCollection"], V1Skills["skillsSearchCollection"]>>,
  Expect<Equals<SkillsResource["queryCollection"], V1Skills["skillsQueryCollection"]>>,
  Expect<
    Equals<SkillsResource["searchMultipleCollections"], V1Skills["skillsSearchMultipleCollections"]>
  >,
  Expect<
    Equals<Equals<SkillsResource["deleteCollection"], V1Skills["skillsDeleteCollection"]>, false>
  >,
  Expect<CallerSafe<SkillsResource["deleteCollection"], V1Skills["skillsDeleteCollection"]>>,
  Expect<Equals<SkillsResource["getTask"], V1Skills["skillsGetTask"]>>,
  Expect<
    Equals<Equals<SkillsResource["updateCollection"], V1Skills["skillsUpdateCollection"]>, false>
  >,
  Expect<CallerSafe<SkillsResource["updateCollection"], V1Skills["skillsUpdateCollection"]>>
];

export type ChannelsParity = [
  Expect<Equals<ChannelsResource["listConnections"], V1Channels["channelConnectionList"]>>,
  Expect<Equals<ChannelsResource["autoProvision"], V1Channels["channelSetupAutoProvision"]>>,
  // `getSetupStatus` takes `type` positionally; the delegation wraps it in the params object.
  Expect<ResultSafe<ChannelsResource["getSetupStatus"], V1Channels["channelSetupGet"]>>,
  Expect<Equals<ChannelsResource["getConnection"], V1Channels["channelConnectionGet"]>>,
  // `createConnection` sends `{}` for an absent body; the generated method takes it optional.
  Expect<ResultSafe<ChannelsResource["createConnection"], V1Channels["channelConnectionCreate"]>>,
  Expect<
    Equals<
      ChannelsResource["searchAvailablePhoneNumbers"],
      V1Channels["channelPhoneNumberSearchAvailable"]
    >
  >,
  Expect<Equals<ChannelsResource["buyPhoneNumber"], V1Channels["channelPhoneNumberBuy"]>>,
  Expect<Equals<ChannelsResource["listPhoneNumbers"], V1Channels["channelPhoneNumberList"]>>,
  Expect<Equals<ChannelsResource["getPhoneNumber"], V1Channels["channelPhoneNumberGet"]>>,
  Expect<Equals<ChannelsResource["listWhatsAppSenders"], V1Channels["channelWhatsappSenderList"]>>,
  Expect<
    Equals<ChannelsResource["createWhatsAppSender"], V1Channels["channelWhatsappSenderCreate"]>
  >,
  Expect<Equals<ChannelsResource["getWhatsAppSender"], V1Channels["channelWhatsappSenderGet"]>>,
  Expect<
    Equals<ChannelsResource["listWhatsAppTemplates"], V1Channels["channelWhatsappTemplateList"]>
  >,
  Expect<Equals<ChannelsResource["getWhatsAppTemplate"], V1Channels["channelWhatsappTemplateGet"]>>,
  Expect<
    Equals<ChannelsResource["deleteWhatsAppTemplate"], V1Channels["channelWhatsappTemplateDelete"]>
  >,
  Expect<
    Equals<
      ChannelsResource["listTemplateApprovals"],
      V1Channels["channelWhatsappTemplateApprovalList"]
    >
  >,
  Expect<
    Equals<
      ChannelsResource["submitTemplateApproval"],
      V1Channels["channelWhatsappTemplateApprovalSubmit"]
    >
  >,
  Expect<
    Equals<
      ChannelsResource["testSendWhatsAppTemplate"],
      V1Channels["channelWhatsappTemplateTestSend"]
    >
  >,
  Expect<
    Equals<
      ChannelsResource["getTestSendStatus"],
      V1Channels["channelWhatsappTemplateTestSendStatus"]
    >
  >,
  Expect<
    Equals<
      Equals<
        ChannelsResource["createWhatsAppTemplate"],
        V1Channels["channelWhatsappTemplateCreate"]
      >,
      false
    >
  >,
  Expect<
    CallerSafe<
      ChannelsResource["createWhatsAppTemplate"],
      V1Channels["channelWhatsappTemplateCreate"]
    >
  >
];

export type PromptVariantsParity = [
  // `promote` sends `{}` for an absent body; the generated method takes it optional.
  Expect<ResultSafe<PromptVariantsResource["promote"], V1PromptVariants["promptVariantPromote"]>>,
  Expect<Equals<PromptVariantsResource["create"], V1PromptVariants["promptVariantCreate"]>>,
  // The generated `includeArchived` also takes its query spellings; the hand `boolean` is a subset.
  Expect<
    Equals<Equals<PromptVariantsResource["list"], V1PromptVariants["promptVariantList"]>, false>
  >,
  Expect<CallerSafe<PromptVariantsResource["list"], V1PromptVariants["promptVariantList"]>>,
  Expect<Equals<PromptVariantsResource["rename"], V1PromptVariants["promptVariantRename"]>>,
  Expect<Equals<PromptVariantsResource["archive"], V1PromptVariants["promptVariantArchive"]>>,
  Expect<Equals<PromptVariantsResource["fork"], V1PromptVariants["promptVariantFork"]>>,
  Expect<
    Equals<PromptVariantsResource["listVersions"], V1PromptVariants["promptVariantVersionList"]>
  >,
  Expect<Equals<PromptVariantsResource["graph"], V1PromptVariants["promptGraph"]>>,
  Expect<Equals<PromptVariantsResource["compare"], V1PromptVariants["promptCompare"]>>,
  Expect<
    Equals<
      Equals<PromptVariantsResource["saveVersion"], V1PromptVariants["promptVariantSaveVersion"]>,
      false
    >
  >,
  Expect<
    CallerSafe<PromptVariantsResource["saveVersion"], V1PromptVariants["promptVariantSaveVersion"]>
  >
];

export type ToolDiscoveryParity = [
  Expect<Equals<ToolDiscoveryResource["get"], V1ToolDiscovery["toolDiscoveryGet"]>>,
  Expect<Equals<ToolDiscoveryResource["search"], V1ToolDiscovery["toolDiscoverySearch"]>>,
  Expect<Equals<ToolDiscoveryResource["credentials"], V1ToolDiscovery["toolDiscoveryCredentials"]>>,
  Expect<
    Equals<ToolDiscoveryResource["resolveOptions"], V1ToolDiscovery["toolDiscoveryResolveOptions"]>
  >,
  Expect<Equals<ToolDiscoveryResource["skills"], V1ToolDiscovery["toolDiscoverySkills"]>>,
  Expect<
    Equals<ToolDiscoveryResource["favoriteSkill"], V1ToolDiscovery["toolDiscoverySkillFavorite"]>
  >,
  Expect<
    Equals<
      ToolDiscoveryResource["unfavoriteSkill"],
      V1ToolDiscovery["toolDiscoverySkillUnfavorite"]
    >
  >,
  Expect<Equals<ToolDiscoveryResource["test"], V1ToolDiscovery["toolDiscoveryTest"]>>,
  Expect<
    Equals<Equals<ToolDiscoveryResource["execute"], V1ToolDiscovery["toolDiscoveryExecute"]>, false>
  >,
  Expect<CallerSafe<ToolDiscoveryResource["execute"], V1ToolDiscovery["toolDiscoveryExecute"]>>
];

export type EmulatorParity = [
  Expect<Equals<EmulatorResource["createSession"], V1Emulator["emulatorCreateSession"]>>,
  Expect<Equals<EmulatorResource["deleteSession"], V1Emulator["emulatorDeleteSession"]>>,
  Expect<Equals<EmulatorResource["deleteScenario"], V1Emulator["emulatorDeleteScenario"]>>,
  Expect<Equals<EmulatorResource["listSessions"], V1Emulator["emulatorListSessions"]>>,
  Expect<Equals<EmulatorResource["getSession"], V1Emulator["emulatorGetSession"]>>,
  Expect<Equals<EmulatorResource["sendMessage"], V1Emulator["emulatorSendMessage"]>>,
  Expect<Equals<EmulatorResource["saveScenario"], V1Emulator["emulatorSaveScenario"]>>,
  Expect<Equals<EmulatorResource["listScenarios"], V1Emulator["emulatorListScenarios"]>>,
  Expect<Equals<EmulatorResource["getScenario"], V1Emulator["emulatorGetScenario"]>>,
  Expect<Equals<EmulatorResource["replayScenario"], V1Emulator["emulatorReplayScenario"]>>
];

export type WorkspacesParity = [
  Expect<Equals<WorkspacesResource["create"], V1Workspaces["workspaceCreate"]>>,
  // These three adapt their arguments to the generated params objects; the results are equal.
  Expect<ResultSafe<WorkspacesResource["list"], V1Workspaces["workspaceList"]>>,
  Expect<ResultSafe<WorkspacesResource["getFileUrl"], V1Workspaces["workspaceGetFile"]>>,
  Expect<ResultSafe<WorkspacesResource["history"], V1Workspaces["workspaceFileHistory"]>>,
  Expect<Equals<WorkspacesResource["rename"], V1Workspaces["workspaceRename"]>>,
  Expect<Equals<WorkspacesResource["delete"], V1Workspaces["workspaceDelete"]>>,
  Expect<Equals<WorkspacesResource["restore"], V1Workspaces["workspaceRestore"]>>,
  Expect<Equals<WorkspacesResource["revert"], V1Workspaces["workspaceRevert"]>>,
  Expect<
    Equals<Equals<WorkspacesResource["listFiles"], V1Workspaces["workspaceListFolder"]>, false>
  >,
  Expect<CallerSafe<WorkspacesResource["listFiles"], V1Workspaces["workspaceListFolder"]>>,
  Expect<Equals<Equals<WorkspacesResource["search"], V1Workspaces["workspaceSearch"]>, false>>,
  Expect<CallerSafe<WorkspacesResource["search"], V1Workspaces["workspaceSearch"]>>,
  // `mintMountCredentials` defaults its body to `{}`, so it always sends one; the result
  // is the generated one exactly.
  Expect<
    ResultSafe<
      WorkspacesResource["mintMountCredentials"],
      V1Workspaces["workspaceMintMountCredentials"]
    >
  >,
  // `uploadBatch` takes `{ path, file }` entries and builds the `paths` field the generated
  // method takes as a JSON string; the result is the generated one.
  Expect<ResultSafe<WorkspacesResource["uploadBatch"], V1Workspaces["workspaceUploadBatch"]>>,
  Expect<
    ResultSafe<WorkspacesResource["downloadFolderArchive"], V1Workspaces["workspaceFolderArchive"]>
  >
];

export type CloudImportsParity = [
  Expect<
    Equals<Equals<CloudImportsResource["browse"], V1CloudImports["cloudImportBrowse"]>, false>
  >,
  Expect<CallerSafe<CloudImportsResource["browse"], V1CloudImports["cloudImportBrowse"]>>,
  Expect<
    Equals<Equals<CloudImportsResource["search"], V1CloudImports["cloudImportSearch"]>, false>
  >,
  Expect<CallerSafe<CloudImportsResource["search"], V1CloudImports["cloudImportSearch"]>>,
  Expect<Equals<Equals<CloudImportsResource["import"], V1CloudImports["cloudImportItems"]>, false>>,
  Expect<CallerSafe<CloudImportsResource["import"], V1CloudImports["cloudImportItems"]>>,
  Expect<Equals<CloudImportsResource["listProviders"], V1CloudImports["cloudImportListProviders"]>>
];

export type ConversationsParity = [
  Expect<Equals<ConversationsResource["addComment"], V1Conversations["conversationAddComment"]>>,
  Expect<Equals<ConversationsResource["close"], V1Conversations["conversationClose"]>>,
  Expect<Equals<ConversationsResource["getComments"], V1Conversations["conversationListComments"]>>,
  Expect<Equals<ConversationsResource["getMetadata"], V1Conversations["conversationGetMetadata"]>>,
  Expect<Equals<ConversationsResource["markAsRead"], V1Conversations["conversationMarkAsRead"]>>,
  Expect<Equals<ConversationsResource["search"], V1Conversations["conversationSearch"]>>,
  Expect<
    Equals<
      ConversationsResource["sendAgentMessage"],
      V1Conversations["conversationSendAgentMessage"]
    >
  >,
  Expect<
    Equals<
      ConversationsResource["sendWhatsappTemplate"],
      V1Conversations["conversationSendWhatsappTemplate"]
    >
  >,
  Expect<Equals<ConversationsResource["getCallRecording"], V1Calls["callRecordingGet"]>>,
  Expect<
    Equals<
      Equals<
        ConversationsResource["getAssignedUsers"],
        V1Conversations["conversationGetAssignedUsers"]
      >,
      false
    >
  >,
  Expect<
    CallerSafe<
      ConversationsResource["getAssignedUsers"],
      V1Conversations["conversationGetAssignedUsers"]
    >
  >,
  Expect<Equals<ConversationsResource["list"], V1Conversations["conversationList"]>>,
  Expect<Equals<ConversationsResource["get"], V1Conversations["conversationGet"]>>,
  Expect<
    Equals<
      ConversationsResource["setAssignedUsers"],
      V1Conversations["conversationSetAssignedUsers"]
    >
  >,
  Expect<Equals<ConversationsResource["updateTopic"], V1Conversations["conversationUpdateTopic"]>>,
  Expect<
    Equals<ConversationsResource["updateMetadata"], V1Conversations["conversationUpdateMetadata"]>
  >,
  // `visibleOnly` also takes its query spellings ("0"/"1"/"true"/"false") on the
  // generated side, so the hand method's `boolean` is a caller-safe subset.
  Expect<
    Equals<
      Equals<ConversationsResource["getMessages"], V1Conversations["conversationListMessages"]>,
      false
    >
  >,
  Expect<
    CallerSafe<ConversationsResource["getMessages"], V1Conversations["conversationListMessages"]>
  >,
  Expect<
    Equals<
      Equals<
        ConversationsResource["updateStatuses"],
        V1Conversations["conversationUpdateStatuses"]
      >,
      false
    >
  >,
  Expect<
    CallerSafe<
      ConversationsResource["updateStatuses"],
      V1Conversations["conversationUpdateStatuses"]
    >
  >
];

// ─── chat — the visitor routes, one chat-session token per call ────────────

// ADAPTED — each hand-written method takes the visitor's `auth` LAST, which the
// generated method has no slot for: the token is BOUND onto the generated client
// instead (`ChatResource.v1As`). So only the RESULT has to agree; the chat wire arm
// pins the request and that it carries the token and not the org key.
export type ChatParity = [
  Expect<ResultSafe<ChatResource["stop"], V1Chat["chatStopTurn"]>>,
  Expect<ResultSafe<ChatResource["status"], V1Chat["chatTurnStatus"]>>,
  Expect<ResultSafe<ChatResource["uploadAttachments"], V1Chat["chatUploadAttachments"]>>,
  Expect<ResultSafe<ChatResource["streamRaw"], V1Chat["chatSendMessageStream"]>>,
  Expect<ResultSafe<ChatResource["history"], V1Chat["chatHistoryList"]>>,
  // The session mint is on the org API key, the refresh on the token being exchanged;
  // both live on the generated deployments client.
  Expect<ResultSafe<ChatResource["createSession"], V1Deployments["deploymentChatSessionCreate"]>>,
  Expect<ResultSafe<ChatResource["refresh"], V1Deployments["deploymentChatSessionRefresh"]>>
];

// ─── The arm that must NOT compile — proof the checks above can bite ────────

/**
 * A deliberately wrong shape. If `Equals` ever degraded to something that
 * accepted any pair — both sides `any`, a broken import resolving to `unknown` —
 * every parity row above would pass in silence. This row would then compile, and
 * the `@ts-expect-error` would itself become the error.
 */
// @ts-expect-error — `get` returns an Asset, `delete` returns a delete result: they must differ.
export type MustNotCompile = Expect<Equals<AssetsResource["get"], V1Assets["assetDelete"]>>;

// ─── The wire ────────────────────────────────────────────────────────────────
// The request-for-request arms for each resource are the `wire-parity.*.test.ts` files beside
// this one. Two generated-client behaviours with no hand-written twin stay here.

/**
 * The chat visitor routes authenticate with a chat-session token and REFUSE the
 * org API key, so a generated method that could only send the key could never
 * reach them. `client.v1.withRequestOptions({ chatSessionToken })` is how a
 * caller binds the token; these arms prove the bound call matches the
 * hand-written `ChatResource`, and the unbound control proves the binding is what
 * changed the credential.
 */
describe("generated chat routes carry a bound chat-session token", () => {
  it("chatTurnStatus sends the token, and only the token, exactly as chat.status does", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});

    await new ChatResource(hand.http).status("dep-1", { token: "tok" });
    await new V1Api(gen.http)
      .withRequestOptions({ chatSessionToken: "tok" })
      .chat.chatTurnStatus("dep-1");

    expect(hand.sent[0]?.credential).toBe("chat-session");
    expect(gen.sent).toEqual(hand.sent);
  });

  it("the same call UNBOUND sends the org key — the binding is what changes it", async () => {
    const gen = recordingHttp({});
    await new V1Api(gen.http).chat.chatTurnStatus("dep-1");
    expect(gen.sent[0]?.credential).toBe("api-key");
  });

  it("binding returns a new client and leaves the receiver unbound", async () => {
    const gen = recordingHttp({});
    const v1 = new V1Api(gen.http);
    v1.withRequestOptions({ chatSessionToken: "tok" });
    await v1.chat.chatTurnStatus("dep-1");
    expect(gen.sent[0]?.credential).toBe("api-key");
  });
});

/**
 * A route declaring `multipart.multiple` takes a list of files under one field —
 * including an empty one, which its handlers accept. The hand-written
 * `chat.uploadAttachments` is the reference for both the parts and the credential.
 */
describe("generated multi-file uploads send every part", () => {
  const a = new Blob(["a"], { type: "image/png" });
  const b = new Blob(["b"], { type: "image/png" });

  it("chatUploadAttachments sends two parts under `files`, as uploadAttachments does", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});

    await new ChatResource(hand.http).uploadAttachments(
      "dep-1",
      [
        { file: a, fileName: "a.png" },
        { file: b, fileName: "b.png" }
      ],
      { token: "tok" }
    );
    await new V1Api(gen.http)
      .withRequestOptions({ chatSessionToken: "tok" })
      .chat.chatUploadAttachments("dep-1", [
        { file: a, fileName: "a.png" },
        { file: b, fileName: "b.png" }
      ]);

    expect(hand.sent[0]?.formKeys).toEqual(["files", "files"]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("an empty list sends an empty form rather than refusing", async () => {
    const gen = recordingHttp({});
    await new V1Api(gen.http)
      .withRequestOptions({ chatSessionToken: "tok" })
      .chat.chatUploadAttachments("dep-1", []);
    expect(gen.sent[0]?.formKeys).toEqual([]);
  });
});
