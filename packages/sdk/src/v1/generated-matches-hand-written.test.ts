// debt: one file holds both halves of the proof — the type-level parity rows and the wire
//       arms — for every resource, so a reviewer reads the whole file to change one row.
//       Upgrade trigger: the next change to it splits the wire arms and their recording
//       harness into a sibling file, leaving the type rows here.
import { describe, expect, it } from "vitest";

import { HttpClient } from "../http-client";
import {
  type AccessCardsResource,
  AccessCardsResource as AccessCardsResourceImpl
} from "../resources/access-cards";
import {
  type AgentCollectionsResource,
  AgentCollectionsResource as AgentCollectionsResourceImpl
} from "../resources/agent-collections";
import {
  type AgentSkillsResource,
  AgentSkillsResource as AgentSkillsResourceImpl
} from "../resources/agent-skills";
import {
  type AgentToolsResource,
  AgentToolsResource as AgentToolsResourceImpl
} from "../resources/agent-tools";
import { type AgentsResource, AgentsResource as AgentsResourceImpl } from "../resources/agents";
import {
  type AnalyticsResource,
  AnalyticsResource as AnalyticsResourceImpl
} from "../resources/analytics";
import {
  type ApiKeyConnectionsResource,
  ApiKeyConnectionsResource as ApiKeyConnectionsResourceImpl
} from "../resources/api-key-connections";
import { type AssetsResource, AssetsResource as AssetsResourceImpl } from "../resources/assets";
import { type AvatarsResource, AvatarsResource as AvatarsResourceImpl } from "../resources/avatars";
import {
  type ChannelsResource,
  ChannelsResource as ChannelsResourceImpl
} from "../resources/channels";
import { ChatResource } from "../resources/chat";
import {
  type CloudImportsResource,
  CloudImportsResource as CloudImportsResourceImpl
} from "../resources/cloud-imports";
import {
  type ConversationsResource,
  ConversationsResource as ConversationsResourceImpl
} from "../resources/conversations";
import {
  type CredentialsResource,
  CredentialsResource as CredentialsResourceImpl
} from "../resources/credentials";
import {
  type CueTranscriptsResource,
  CueTranscriptsResource as CueTranscriptsResourceImpl
} from "../resources/cue-transcripts";
import {
  type CustomModelsResource,
  CustomModelsResource as CustomModelsResourceImpl
} from "../resources/custom-models";
import {
  type CustomersResource,
  CustomersResource as CustomersResourceImpl
} from "../resources/customers";
import {
  type DeploymentFoldersResource,
  DeploymentFoldersResource as DeploymentFoldersResourceImpl
} from "../resources/deployment-folders";
import {
  type DeploymentsResource,
  DeploymentsResource as DeploymentsResourceImpl
} from "../resources/deployments";
import { type DocsResource, DocsResource as DocsResourceImpl } from "../resources/docs";
import {
  type DocumentTemplateFoldersResource,
  DocumentTemplateFoldersResource as DocumentTemplateFoldersResourceImpl
} from "../resources/document-template-folders";
import {
  type DocumentsResource,
  DocumentsResource as DocumentsResourceImpl
} from "../resources/documents";
import {
  type EmulatorResource,
  EmulatorResource as EmulatorResourceImpl
} from "../resources/emulator";
import {
  type EvaluationsResource,
  EvaluationsResource as EvaluationsResourceImpl
} from "../resources/evaluations";
import { type FoldersResource, FoldersResource as FoldersResourceImpl } from "../resources/folders";
import {
  type GoldenConversationsResource,
  GoldenConversationsResource as GoldenConversationsResourceImpl
} from "../resources/golden-conversations";
import {
  type HtmlMessageTemplatesResource,
  HtmlMessageTemplatesResource as HtmlMessageTemplatesResourceImpl
} from "../resources/html-message-templates";
import {
  type KnownIssuesResource,
  KnownIssuesResource as KnownIssuesResourceImpl
} from "../resources/known-issues";
import {
  type McpServersResource,
  McpServersResource as McpServersResourceImpl
} from "../resources/mcp-servers";
import { type MeResource, MeResource as MeResourceImpl } from "../resources/me";
import { type ModelsResource, ModelsResource as ModelsResourceImpl } from "../resources/models";
import {
  type PermissionsResource,
  PermissionsResource as PermissionsResourceImpl
} from "../resources/permissions";
import {
  type PhoneNumbersResource,
  PhoneNumbersResource as PhoneNumbersResourceImpl
} from "../resources/phone-numbers";
import {
  type PromptAssistantResource,
  PromptAssistantResource as PromptAssistantResourceImpl
} from "../resources/prompt-assistant";
import {
  type PromptEvalRunsResource,
  PromptEvalRunsResource as PromptEvalRunsResourceImpl
} from "../resources/prompt-eval-runs";
import {
  type PromptVariantsResource,
  PromptVariantsResource as PromptVariantsResourceImpl
} from "../resources/prompt-variants";
import { type RolesResource, RolesResource as RolesResourceImpl } from "../resources/roles";
import { type ScoresResource, ScoresResource as ScoresResourceImpl } from "../resources/scores";
import {
  type SkillFoldersResource,
  SkillFoldersResource as SkillFoldersResourceImpl
} from "../resources/skill-folders";
import { type SkillsResource, SkillsResource as SkillsResourceImpl } from "../resources/skills";
import { type TicketsResource, TicketsResource as TicketsResourceImpl } from "../resources/tickets";
import {
  type ToolConnectionResource,
  ToolConnectionResource as ToolConnectionResourceImpl
} from "../resources/tool-connection";
import {
  type ToolDiscoveryResource,
  ToolDiscoveryResource as ToolDiscoveryResourceImpl
} from "../resources/tool-discovery";
import { type TracingResource, TracingResource as TracingResourceImpl } from "../resources/tracing";
import { type TracksResource, TracksResource as TracksResourceImpl } from "../resources/tracks";
import {
  type UserGroupsResource,
  UserGroupsResource as UserGroupsResourceImpl
} from "../resources/user-groups";
import { type VaultResource, VaultResource as VaultResourceImpl } from "../resources/vault";
import {
  type VersionsResource,
  VersionsResource as VersionsResourceImpl
} from "../resources/versions";
import {
  type WorkflowExecutionsResource,
  WorkflowExecutionsResource as WorkflowExecutionsResourceImpl
} from "../resources/workflow-executions";
import {
  type WorkflowsResource,
  WorkflowsResource as WorkflowsResourceImpl
} from "../resources/workflows";
import {
  type WorkspacesResource,
  WorkspacesResource as WorkspacesResourceImpl
} from "../resources/workspaces";
import type { Equals, Expect } from "../v1-contract-equality";
import {
  type V1AccessCards,
  V1AccessCards as V1AccessCardsImpl,
  type V1AgentCollections,
  V1AgentCollections as V1AgentCollectionsImpl,
  type V1AgentFolders,
  V1AgentFolders as V1AgentFoldersImpl,
  type V1Agents,
  V1Agents as V1AgentsImpl,
  type V1AgentSkills,
  V1AgentSkills as V1AgentSkillsImpl,
  type V1AgentTools,
  V1AgentTools as V1AgentToolsImpl,
  type V1AgentVersions,
  V1AgentVersions as V1AgentVersionsImpl,
  type V1Analytics,
  V1Analytics as V1AnalyticsImpl,
  V1Api,
  type V1ApiKeyConnections,
  V1ApiKeyConnections as V1ApiKeyConnectionsImpl,
  type V1Assets,
  V1Assets as V1AssetsImpl,
  type V1Avatars,
  V1Avatars as V1AvatarsImpl,
  type V1Calls,
  V1Calls as V1CallsImpl,
  type V1Channels,
  V1Channels as V1ChannelsImpl,
  type V1Chat,
  type V1CloudImports,
  V1CloudImports as V1CloudImportsImpl,
  type V1Conversations,
  V1Conversations as V1ConversationsImpl,
  type V1Credentials,
  V1Credentials as V1CredentialsImpl,
  type V1CueTranscripts,
  V1CueTranscripts as V1CueTranscriptsImpl,
  type V1Customers,
  V1Customers as V1CustomersImpl,
  type V1CustomModels,
  V1CustomModels as V1CustomModelsImpl,
  type V1DeploymentFolders,
  V1DeploymentFolders as V1DeploymentFoldersImpl,
  type V1Deployments,
  V1Deployments as V1DeploymentsImpl,
  type V1Docs,
  V1Docs as V1DocsImpl,
  type V1Documents,
  V1Documents as V1DocumentsImpl,
  type V1DocumentTemplateFolders,
  V1DocumentTemplateFolders as V1DocumentTemplateFoldersImpl,
  type V1Emulator,
  V1Emulator as V1EmulatorImpl,
  type V1Evaluations,
  V1Evaluations as V1EvaluationsImpl,
  type V1ExternalTools,
  V1ExternalTools as V1ExternalToolsImpl,
  type V1GoldenConversations,
  V1GoldenConversations as V1GoldenConversationsImpl,
  type V1HtmlMessageTemplates,
  V1HtmlMessageTemplates as V1HtmlMessageTemplatesImpl,
  type V1KnownIssues,
  V1KnownIssues as V1KnownIssuesImpl,
  type V1McpServers,
  V1McpServers as V1McpServersImpl,
  type V1Me,
  V1Me as V1MeImpl,
  type V1Models,
  V1Models as V1ModelsImpl,
  type V1Permissions,
  V1Permissions as V1PermissionsImpl,
  type V1PhoneNumbers,
  V1PhoneNumbers as V1PhoneNumbersImpl,
  type V1PromptAssistant,
  V1PromptAssistant as V1PromptAssistantImpl,
  type V1PromptEvalRuns,
  V1PromptEvalRuns as V1PromptEvalRunsImpl,
  type V1PromptVariants,
  V1PromptVariants as V1PromptVariantsImpl,
  type V1Roles,
  V1Roles as V1RolesImpl,
  type V1Scores,
  V1Scores as V1ScoresImpl,
  type V1SkillFolders,
  V1SkillFolders as V1SkillFoldersImpl,
  type V1Skills,
  V1Skills as V1SkillsImpl,
  type V1Tickets,
  V1Tickets as V1TicketsImpl,
  type V1ToolConnection,
  V1ToolConnection as V1ToolConnectionImpl,
  type V1ToolDiscovery,
  V1ToolDiscovery as V1ToolDiscoveryImpl,
  type V1Tracing,
  V1Tracing as V1TracingImpl,
  type V1Tracks,
  V1Tracks as V1TracksImpl,
  type V1UserGroups,
  V1UserGroups as V1UserGroupsImpl,
  type V1Vault,
  V1Vault as V1VaultImpl,
  type V1WorkflowBatch,
  V1WorkflowBatch as V1WorkflowBatchImpl,
  type V1WorkflowBuilder,
  V1WorkflowBuilder as V1WorkflowBuilderImpl,
  type V1WorkflowEdges,
  V1WorkflowEdges as V1WorkflowEdgesImpl,
  type V1WorkflowExecutions,
  V1WorkflowExecutions as V1WorkflowExecutionsImpl,
  type V1WorkflowNodes,
  V1WorkflowNodes as V1WorkflowNodesImpl,
  type V1WorkflowOverview,
  V1WorkflowOverview as V1WorkflowOverviewImpl,
  type V1Workflows,
  V1Workflows as V1WorkflowsImpl,
  type V1WorkflowTesting,
  V1WorkflowTesting as V1WorkflowTestingImpl,
  type V1Workspaces,
  V1Workspaces as V1WorkspacesImpl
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
  // RESULT has to agree; the wire arm below pins the query it sends.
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
  // ADAPTED — `forRoute(route)` takes the bare route where the generated method
  // takes `{ route }`; only the RESULT has to agree, and the wire arm pins the query.
  Expect<ResultSafe<KnownIssuesResource["forRoute"], V1KnownIssues["knownIssuesForRoute"]>>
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
  Expect<Equals<AgentsResource["duplicate"], V1Agents["agentDuplicate"]>>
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
  Expect<Equals<SkillsResource["deleteCollection"], V1Skills["skillsDeleteCollection"]>>,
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
// instead (`ChatResource.v1As`). So only the RESULT has to agree; the wire arm
// below pins the request and that it carries the token and not the org key.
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

// ─── The wire: both methods send the same request ───────────────────────────

interface Sent {
  method: string;
  url: string;
  body: string | null;
  /** The multipart field names, in order, when the body is a form. */
  formKeys: string[] | null;
  /** Which credential the request carried — the org key, a chat-session token, or none. */
  credential: "api-key" | "chat-session" | "none";
}

function credentialOf(headers: Headers): Sent["credential"] {
  if (headers.has("x-chat-session-token")) return "chat-session";
  if (headers.has("api-key")) return "api-key";
  return "none";
}

function recordingHttp(payload: unknown, meta?: unknown): { http: HttpClient; sent: Sent[] } {
  const sent: Sent[] = [];
  const fetchImpl: typeof globalThis.fetch = async (input, init) => {
    const body = init?.body;
    sent.push({
      method: init?.method ?? "GET",
      url: String(input),
      body: typeof body === "string" ? body : null,
      formKeys: body instanceof FormData ? [...body.keys()] : null,
      credential: credentialOf(new Headers(init?.headers))
    });
    return new Response(JSON.stringify({ success: true, data: payload, meta }), {
      status: 200,
      headers: { "content-type": "application/json" }
    });
  };
  const http = new HttpClient({
    baseUrl: "https://example.invalid",
    apiKey: "k",
    fetch: fetchImpl,
    maxRetries: 0
  });
  return { http, sent };
}

/**
 * One JSON request as the recorder captures it. The arms below pin LITERAL requests rather
 * than only hand-against-generated: each hand-written resource now delegates to its
 * generated class, so equality alone would hold whatever either sent.
 */
const sentAs = (method: string, url: string, body: string | null): Sent => ({
  method,
  url: `https://example.invalid/api/public/v1${url}`,
  body,
  formKeys: null,
  credential: "api-key"
});

/**
 * A body or params object nobody's type can see into. The arms that use it pin the verb and
 * the URL literally, and prove the object reaches the wire unchanged — `{"probe":1}` in the
 * body, `?probe=1` in the query — whatever the method's own type says it holds.
 */
function probe<T>(): T {
  return JSON.parse('{"probe":1}');
}

describe("the generated v1 client sends what the hand-written resources send", () => {
  it("deploymentFolders: same verb, URL and body for every method", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new DeploymentFoldersResourceImpl(hand.http);
    const g = new V1DeploymentFoldersImpl(gen.http);

    await h.list();
    await g.deploymentFolderList();
    await h.create({ name: "n" });
    await g.deploymentFolderCreate({ name: "n" });
    await h.update("f-1", { name: "m" });
    await g.deploymentFolderUpdate("f-1", { name: "m" });
    await h.delete("f-1");
    await g.deploymentFolderDelete("f-1");
    await h.assign({ deploymentId: "d", folderId: null });
    await g.deploymentFolderAssign({ deploymentId: "d", folderId: null });

    expect(hand.sent).toEqual([
      sentAs("GET", "/deployment-folders", null),
      sentAs("POST", "/deployment-folders", '{"name":"n"}'),
      sentAs("PATCH", "/deployment-folders/f-1", '{"name":"m"}'),
      sentAs("DELETE", "/deployment-folders/f-1", null),
      sentAs("POST", "/deployment-folders/assign", '{"deploymentId":"d","folderId":null}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("skillFolders: same verb, URL and body for every method", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new SkillFoldersResourceImpl(hand.http);
    const g = new V1SkillFoldersImpl(gen.http);

    await h.list();
    await g.skillFolderList();
    await h.create({ name: "n" });
    await g.skillFolderCreate({ name: "n" });
    await h.update("f-1", { name: "m" });
    await g.skillFolderUpdate("f-1", { name: "m" });
    await h.delete("f-1");
    await g.skillFolderDelete("f-1");
    await h.assign({ skillId: "s", folderId: null });
    await g.skillFolderAssign({ skillId: "s", folderId: null });

    expect(hand.sent).toEqual([
      sentAs("GET", "/skill-folders", null),
      sentAs("POST", "/skill-folders", '{"name":"n"}'),
      sentAs("PATCH", "/skill-folders/f-1", '{"name":"m"}'),
      sentAs("DELETE", "/skill-folders/f-1", null),
      sentAs("POST", "/skill-folders/assign", '{"skillId":"s","folderId":null}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("documentTemplateFolders: same verb, URL and body for every method", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new DocumentTemplateFoldersResourceImpl(hand.http);
    const g = new V1DocumentTemplateFoldersImpl(gen.http);

    await h.list();
    await g.documentTemplateFolderList();
    await h.create({ name: "n" });
    await g.documentTemplateFolderCreate({ name: "n" });
    await h.update("f-1", { name: "m" });
    await g.documentTemplateFolderUpdate("f-1", { name: "m" });
    await h.delete("f-1");
    await g.documentTemplateFolderDelete("f-1");
    await h.assign({ templateId: "t", folderId: null });
    await g.documentTemplateFolderAssign({ templateId: "t", folderId: null });

    expect(hand.sent).toEqual([
      sentAs("GET", "/document-template-folders", null),
      sentAs("POST", "/document-template-folders", '{"name":"n"}'),
      sentAs("PATCH", "/document-template-folders/f-1", '{"name":"m"}'),
      sentAs("DELETE", "/document-template-folders/f-1", null),
      sentAs("POST", "/document-template-folders/assign", '{"templateId":"t","folderId":null}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("customModels: same verb, URL and body for every method", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new CustomModelsResourceImpl(hand.http);
    const g = new V1CustomModelsImpl(gen.http);
    const body = {
      displayName: "m",
      modelName: "x",
      baseUrl: "https://llm.invalid/v1",
      apiKey: "k"
    };

    await h.list();
    await g.customModelList();
    await h.get("cm-1");
    await g.customModelGet("cm-1");
    await h.create(body);
    await g.customModelCreate(body);
    await h.update("cm-1", { displayName: "n" });
    await g.customModelUpdate("cm-1", { displayName: "n" });
    await h.delete("cm-1");
    await g.customModelDelete("cm-1");

    expect(hand.sent).toEqual([
      sentAs("GET", "/custom-models", null),
      sentAs("GET", "/custom-models/cm-1", null),
      sentAs("POST", "/custom-models", JSON.stringify(body)),
      sentAs("PATCH", "/custom-models/cm-1", '{"displayName":"n"}'),
      sentAs("DELETE", "/custom-models/cm-1", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("customers: the paged list's query, the external-id lookup and the note", async () => {
    const hand = recordingHttp([{ id: "c" }], { page: 1, limit: 1, total: 1 });
    const gen = recordingHttp([{ id: "c" }], { page: 1, limit: 1, total: 1 });
    const h = new CustomersResourceImpl(hand.http);
    const g = new V1CustomersImpl(gen.http);
    const params = { search: "ada", page: 1, limit: 1, sortBy: "createdAt" as const };

    const handPage = await h.list(params);
    const genPage = await g.customerList(params);
    await h.getByExternalId("ext/1");
    await g.customerGetByExternalId("ext/1");
    await h.addNote("c-1", { content: "hi" });
    await g.customerAddNote("c-1", { content: "hi" });

    expect(hand.sent).toEqual([
      sentAs("GET", "/customers?search=ada&page=1&limit=1&sortBy=createdAt", null),
      sentAs("GET", "/customers/by-external-id/ext%2F1", null),
      sentAs("POST", "/customers/c-1/notes", '{"content":"hi"}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
    expect(genPage).toEqual(handPage);
  });

  it("folders: same verb, URL and body for every method", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new FoldersResourceImpl(hand.http);
    const g = new V1AgentFoldersImpl(gen.http);

    await h.list();
    await g.folderList();
    await h.create({ name: "n" });
    await g.folderCreate({ name: "n" });
    await h.update("f-1", { name: "m" });
    await g.folderUpdate("f-1", { name: "m" });
    await h.delete("f-1");
    await g.folderDelete("f-1");
    await h.assignAgent({ agentId: "a", folderId: null });
    await g.folderAssignAgent({ agentId: "a", folderId: null });

    expect(hand.sent).toEqual([
      sentAs("GET", "/folders", null),
      sentAs("POST", "/folders", '{"name":"n"}'),
      sentAs("PATCH", "/folders/f-1", '{"name":"m"}'),
      sentAs("DELETE", "/folders/f-1", null),
      sentAs("POST", "/folders/assign", '{"agentId":"a","folderId":null}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("accessCards: nested create, the CRUD, and the adapted available-actions query", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new AccessCardsResourceImpl(hand.http);
    const g = new V1AccessCardsImpl(gen.http);

    await h.listByCredential("cr-1");
    await g.accessCardListByCredential("cr-1");
    await h.create("cr-1", { name: "c", policies: {} });
    await g.accessCardCreate("cr-1", { name: "c", policies: {} });
    await h.get("ac-1");
    await g.accessCardGet("ac-1");
    await h.update("ac-1", { name: "d" });
    await g.accessCardUpdate("ac-1", { name: "d" });
    await h.delete("ac-1");
    await g.accessCardDelete("ac-1");
    await h.availableActions("cr-1");
    await g.accessCardAvailableActions({ credentialId: "cr-1" });

    expect(hand.sent).toEqual([
      sentAs("GET", "/credentials/cr-1/cards", null),
      sentAs("POST", "/credentials/cr-1/cards", '{"name":"c","policies":{}}'),
      sentAs("GET", "/access-cards/ac-1", null),
      sentAs("PATCH", "/access-cards/ac-1", '{"name":"d"}'),
      sentAs("DELETE", "/access-cards/ac-1", null),
      sentAs("GET", "/access-cards/available-actions?credentialId=cr-1", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("userGroups: a PUT update and the two membership writes", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new UserGroupsResourceImpl(hand.http);
    const g = new V1UserGroupsImpl(gen.http);

    await h.list();
    await g.userGroupsList();
    await h.create({ name: "g" });
    await g.userGroupsCreate({ name: "g" });
    await h.update("ug-1", { name: "h" });
    await g.userGroupsUpdate("ug-1", { name: "h" });
    await h.delete("ug-1");
    await g.userGroupsDelete("ug-1");
    await h.addMember("ug-1", { userId: "u" });
    await g.userGroupsAddMember("ug-1", { userId: "u" });
    await h.removeMember("ug-1", { userId: "u" });
    await g.userGroupsRemoveMember("ug-1", { userId: "u" });

    expect(hand.sent).toEqual([
      sentAs("GET", "/user-groups", null),
      sentAs("POST", "/user-groups", '{"name":"g"}'),
      sentAs("PUT", "/user-groups/ug-1", '{"name":"h"}'),
      sentAs("DELETE", "/user-groups/ug-1", null),
      sentAs("POST", "/user-groups/ug-1/members/add", '{"userId":"u"}'),
      sentAs("POST", "/user-groups/ug-1/members/remove", '{"userId":"u"}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("scores: the union write and the required-params read", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new ScoresResourceImpl(hand.http);
    const g = new V1ScoresImpl(gen.http);
    const body = {
      name: "q",
      scorableType: "CHAT" as const,
      scorableId: "c-1",
      valueType: "NUMERIC" as const,
      numericValue: 1
    };

    await h.record(body);
    await g.scoreRecord(body);
    await h.list({ scorableType: "CHAT", scorableId: "c-1" });
    await g.scoreList({ scorableType: "CHAT", scorableId: "c-1" });

    expect(hand.sent).toEqual([
      sentAs("POST", "/scores", JSON.stringify(body)),
      sentAs("GET", "/scores?scorableType=CHAT&scorableId=c-1", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("tickets: the paged list, CRUD, comments and the multipart attachment", async () => {
    const hand = recordingHttp([], { page: 1, limit: 1, total: 0 });
    const gen = recordingHttp([], { page: 1, limit: 1, total: 0 });
    const h = new TicketsResourceImpl(hand.http);
    const g = new V1TicketsImpl(gen.http);
    const file = new Blob(["x"], { type: "text/plain" });

    await h.list({ page: 1, limit: 1, status: "OPEN" });
    await g.ticketList({ page: 1, limit: 1, status: "OPEN" });
    await h.get("t-1");
    await g.ticketGet("t-1");
    await h.create({ title: "t" });
    await g.ticketCreate({ title: "t" });
    await h.update("t-1", { title: "u" });
    await g.ticketUpdate("t-1", { title: "u" });
    await h.addComment("t-1", { body: "b" });
    await g.ticketAddComment("t-1", { body: "b" });
    await h.listComments("t-1");
    await g.ticketListComments("t-1");
    await h.uploadAttachment("t-1", file, "a.txt");
    await g.ticketUploadAttachment("t-1", file, "a.txt");
    await h.listAttachments("t-1");
    await g.ticketListAttachments("t-1");

    expect(hand.sent).toEqual([
      sentAs("GET", "/tickets?page=1&limit=1&status=OPEN", null),
      sentAs("GET", "/tickets/t-1", null),
      sentAs("POST", "/tickets", '{"title":"t"}'),
      sentAs("PATCH", "/tickets/t-1", '{"title":"u"}'),
      sentAs("POST", "/tickets/t-1/comments", '{"body":"b"}'),
      sentAs("GET", "/tickets/t-1/comments", null),
      { ...sentAs("POST", "/tickets/t-1/attachments", null), formKeys: ["file"] },
      sentAs("GET", "/tickets/t-1/attachments", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("goldenConversations: CRUD and the index-addressed turn writes", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new GoldenConversationsResourceImpl(hand.http);
    const g = new V1GoldenConversationsImpl(gen.http);
    const create = { agentId: "a", deploymentId: "d", title: "t" };
    const base = "/prompt-eval/golden-conversations";

    await h.create(create);
    await g.goldenConversationCreate(create);
    await h.list({ agentId: "a" });
    await g.goldenConversationList({ agentId: "a" });
    await h.get("gc-1");
    await g.goldenConversationGet("gc-1");
    await h.delete("gc-1");
    await g.goldenConversationDelete("gc-1");
    await h.addUserTurn("gc-1", { text: "hi" });
    await g.goldenConversationAddUserTurn("gc-1", { text: "hi" });
    await h.generate("gc-1");
    await g.goldenConversationGenerate("gc-1");
    await h.accept("gc-1", { content: "c" });
    await g.goldenConversationAccept("gc-1", { content: "c" });
    await h.setTurnContent("gc-1", 2, { content: "c" });
    await g.goldenConversationSetTurnContent("gc-1", 2, { content: "c" });
    await h.setCheckpoint("gc-1", 2, { isCheckpoint: true });
    await g.goldenConversationSetCheckpoint("gc-1", 2, { isCheckpoint: true });
    await h.ready("gc-1");
    await g.goldenConversationReady("gc-1");

    expect(hand.sent.map((sent) => [sent.method, sent.url, sent.body])).toEqual(
      [
        ["POST", base, JSON.stringify(create)],
        ["GET", `${base}?agentId=a`, null],
        ["GET", `${base}/gc-1`, null],
        ["DELETE", `${base}/gc-1`, null],
        ["POST", `${base}/gc-1/turns/user`, '{"text":"hi"}'],
        ["POST", `${base}/gc-1/generate`, null],
        ["POST", `${base}/gc-1/accept`, '{"content":"c"}'],
        ["PUT", `${base}/gc-1/turns/2/content`, '{"content":"c"}'],
        ["PUT", `${base}/gc-1/turns/2/checkpoint`, '{"isCheckpoint":true}'],
        ["POST", `${base}/gc-1/ready`, null]
      ].map(([method, url, body]) => [method, `https://example.invalid/api/public/v1${url}`, body])
    );
    expect(gen.sent).toEqual(hand.sent);
  });

  it("promptEvalRuns: create, preview, the reads and the abort", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new PromptEvalRunsResourceImpl(hand.http);
    const g = new V1PromptEvalRunsImpl(gen.http);
    const body = { conversationIds: ["gc-1"], variants: ["v-1"] };

    await h.create(body);
    await g.promptEvalRunCreate(body);
    await h.preview(body);
    await g.promptEvalRunPreview(body);
    await h.list({ agentId: "a" });
    await g.promptEvalRunList({ agentId: "a" });
    await h.get("r-1");
    await g.promptEvalRunGet("r-1");
    await h.abort("r-1");
    await g.promptEvalRunAbort("r-1");
    await h.results("r-1");
    await g.promptEvalRunResults("r-1");
    await h.getCase("r-1", "c-1");
    await g.promptEvalRunCaseGet("r-1", "c-1");

    expect(hand.sent.map((sent) => [sent.method, sent.url, sent.body])).toEqual(
      [
        ["POST", "/prompt-eval/runs", JSON.stringify(body)],
        ["POST", "/prompt-eval/runs/preview", JSON.stringify(body)],
        ["GET", "/prompt-eval/runs?agentId=a", null],
        ["GET", "/prompt-eval/runs/r-1", null],
        ["POST", "/prompt-eval/runs/r-1/abort", null],
        ["GET", "/prompt-eval/runs/r-1/results", null],
        ["GET", "/prompt-eval/runs/r-1/cases/c-1", null]
      ].map(([method, url, b]) => [method, `https://example.invalid/api/public/v1${url}`, b])
    );
    expect(gen.sent).toEqual(hand.sent);
  });

  it("models, me and knownIssues: the reads, and the adapted route query", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});

    await new ModelsResourceImpl(hand.http).list();
    await new V1ModelsImpl(gen.http).modelList();
    await new MeResourceImpl(hand.http).get();
    await new V1MeImpl(gen.http).meGet();
    await new MeResourceImpl(hand.http).organizations();
    await new V1MeImpl(gen.http).meListOrganizations();
    await new KnownIssuesResourceImpl(hand.http).forRoute("POST /api/x");
    await new V1KnownIssuesImpl(gen.http).knownIssuesForRoute({ route: "POST /api/x" });

    expect(hand.sent).toEqual([
      sentAs("GET", "/models", null),
      sentAs("GET", "/me", null),
      sentAs("GET", "/me/organizations", null),
      sentAs("GET", "/known-issues?route=POST+%2Fapi%2Fx", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("htmlMessageTemplates: reads, delete, render and fill send the same requests", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new HtmlMessageTemplatesResourceImpl(hand.http);
    const g = new V1HtmlMessageTemplatesImpl(gen.http);

    await h.list({ search: "s", limit: 2 });
    await g.htmlMessageTemplateList({ search: "s", limit: 2 });
    await h.get("t-1");
    await g.htmlMessageTemplateGet("t-1");
    await h.delete("t-1");
    await g.htmlMessageTemplateDelete("t-1");
    await h.render("t-1", { data: { a: 1 } });
    await g.htmlMessageTemplateRender("t-1", { data: { a: 1 } });
    await h.fill("t-1", { context: "c" });
    await g.htmlMessageTemplateFill("t-1", { context: "c" });
    const field = { handler: "prompt" as const, type: "string" as const, prompt: "p" };
    const created = {
      name: "n",
      htmlContent: "<p/>",
      deploymentId: "d-1",
      inputSchema: { f: field }
    };
    await h.create(created);
    await g.htmlMessageTemplateCreate(created);
    await h.update("t-1", { inputSchema: null });
    await g.htmlMessageTemplateUpdate("t-1", { inputSchema: null });

    expect(hand.sent).toEqual([
      sentAs("GET", "/html-message-templates?search=s&limit=2", null),
      sentAs("GET", "/html-message-templates/t-1", null),
      sentAs("DELETE", "/html-message-templates/t-1", null),
      sentAs("POST", "/html-message-templates/t-1/render", '{"data":{"a":1}}'),
      sentAs("POST", "/html-message-templates/t-1/fill", '{"context":"c"}'),
      sentAs("POST", "/html-message-templates", JSON.stringify(created)),
      sentAs("PATCH", "/html-message-templates/t-1", '{"inputSchema":null}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("agentCollections, avatars, apiKeyConnections, docs: same requests", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const body = { collectionIds: ["c-1"] };
    const key = { service: "TELEGRAM" as const, credentials: { token: "t" } };

    await new AgentCollectionsResourceImpl(hand.http).list("a-1");
    await new V1AgentCollectionsImpl(gen.http).agentCollectionList("a-1");
    await new AgentCollectionsResourceImpl(hand.http).attach("a-1", body);
    await new V1AgentCollectionsImpl(gen.http).agentCollectionAttach("a-1", body);
    await new AgentCollectionsResourceImpl(hand.http).detach("a-1", body);
    await new V1AgentCollectionsImpl(gen.http).agentCollectionDetach("a-1", body);
    await new AvatarsResourceImpl(hand.http).listRunway();
    await new V1AvatarsImpl(gen.http).avatarRunwayList();
    await new ApiKeyConnectionsResourceImpl(hand.http).create(key);
    await new V1ApiKeyConnectionsImpl(gen.http).apiKeyConnectionCreate(key);
    await new DocsResourceImpl(hand.http).search({ query: "q", limit: 2 });
    await new V1DocsImpl(gen.http).docsSearch({ query: "q", limit: 2 });

    expect(hand.sent).toEqual([
      sentAs("GET", "/agents/a-1/collections", null),
      sentAs("POST", "/agents/a-1/collections", '{"collectionIds":["c-1"]}'),
      sentAs("DELETE", "/agents/a-1/collections", '{"collectionIds":["c-1"]}'),
      sentAs("GET", "/avatars/runway", null),
      sentAs("POST", "/api-key-connections", '{"service":"TELEGRAM","credentials":{"token":"t"}}'),
      sentAs("POST", "/docs/search", '{"query":"q","limit":2}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("cueTranscripts and versions: same requests", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const hc = new CueTranscriptsResourceImpl(hand.http);
    const gc = new V1CueTranscriptsImpl(gen.http);
    const hv = new VersionsResourceImpl(hand.http);
    const gv = new V1AgentVersionsImpl(gen.http);

    await hc.listConversations({ page: 2, limit: 1 });
    await gc.cueTranscriptsListConversations({ page: 2, limit: 1 });
    await hc.getTranscript("cv-1");
    await gc.cueTranscriptsGetTranscript("cv-1");
    await hv.list("a-1", { limit: 3 });
    await gv.versionList("a-1", { limit: 3 });
    await hv.get("a-1", "v-1");
    await gv.versionGet("a-1", "v-1");
    await hv.createCheckpoint("a-1", { name: "n" });
    await gv.versionCreateCheckpoint("a-1", { name: "n" });
    await hv.update("a-1", "v-1", { name: "m" });
    await gv.versionUpdate("a-1", "v-1", { name: "m" });
    await hv.delete("a-1", "v-1");
    await gv.versionDelete("a-1", "v-1");
    await hv.restore("a-1", "v-1");
    await gv.versionRestore("a-1", "v-1");
    await hv.publish("a-1", "v-1");
    await gv.versionPublish("a-1", "v-1");

    expect(hand.sent).toEqual([
      sentAs("GET", "/cue/conversations?page=2&limit=1", null),
      sentAs("GET", "/cue/conversations/cv-1/transcript", null),
      sentAs("GET", "/agents/a-1/versions?limit=3", null),
      sentAs("GET", "/agents/a-1/versions/v-1", null),
      sentAs("POST", "/agents/a-1/versions", '{"name":"n"}'),
      sentAs("PATCH", "/agents/a-1/versions/v-1", '{"name":"m"}'),
      sentAs("DELETE", "/agents/a-1/versions/v-1", null),
      sentAs("POST", "/agents/a-1/versions/v-1/restore", null),
      sentAs("POST", "/agents/a-1/versions/v-1/publish", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("credentials: same requests", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new CredentialsResourceImpl(hand.http);
    const g = new V1CredentialsImpl(gen.http);
    const connect = { authType: "oauth" as const, service: "slack" };

    await h.list({ search: "s", limit: 1 });
    await g.credentialList({ search: "s", limit: 1 });
    await h.connect(connect);
    await g.credentialConnect(connect);
    await h.connectStatus("hs-1");
    await g.credentialConnectStatus("hs-1");
    await h.get("cr-1");
    await g.credentialGet("cr-1");
    await h.update("cr-1", { name: "n" });
    await g.credentialUpdate("cr-1", { name: "n" });
    await h.delete("cr-1");
    await g.credentialDelete("cr-1");

    expect(hand.sent).toEqual([
      sentAs("GET", "/credentials?search=s&limit=1", null),
      sentAs("POST", "/credentials/connect", '{"authType":"oauth","service":"slack"}'),
      sentAs("GET", "/credentials/connect/hs-1", null),
      sentAs("GET", "/credentials/cr-1", null),
      sentAs("PATCH", "/credentials/cr-1", '{"name":"n"}'),
      sentAs("DELETE", "/credentials/cr-1", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("tracing: same requests, an array groupBy repeated on the query", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new TracingResourceImpl(hand.http);
    const g = new V1TracingImpl(gen.http);
    const groupBy: ("model" | "agent")[] = ["model", "agent"];

    await h.listTraces({ status: "FAILED", limit: 1 });
    await g.tracingListTraces({ status: "FAILED", limit: 1 });
    await h.getTrace("t-1");
    await g.tracingGetTrace("t-1");
    await h.deleteTrace("t-1");
    await g.tracingDeleteTrace("t-1");
    await h.listGenerations({ traceId: "t-1" });
    await g.tracingListGenerations({ traceId: "t-1" });
    await h.getGeneration("g-1");
    await g.tracingGetGeneration("g-1");
    await h.listModels();
    await g.tracingListModels();
    await h.getSummary({ startDate: "2026-01-01" });
    await g.tracingAnalyticsSummary({ startDate: "2026-01-01" });
    await h.getCostBreakdown({ groupBy });
    await g.tracingAnalyticsCostBreakdown({ groupBy });
    await h.getTimeline({ granularity: "day" });
    await g.tracingAnalyticsTimeline({ granularity: "day" });
    await h.exportTrace("t-1", { format: "csv" });
    await g.tracingExportTrace("t-1", { format: "csv" });
    await h.bulkExport({ limit: 5 });
    await g.tracingExportBulk({ limit: 5 });

    expect(hand.sent).toEqual([
      sentAs("GET", "/tracing/traces?status=FAILED&limit=1", null),
      sentAs("GET", "/tracing/traces/t-1", null),
      sentAs("DELETE", "/tracing/traces/t-1", null),
      sentAs("GET", "/tracing/generations?traceId=t-1", null),
      sentAs("GET", "/tracing/generations/g-1", null),
      sentAs("GET", "/tracing/models", null),
      sentAs("GET", "/tracing/analytics/summary?startDate=2026-01-01", null),
      sentAs("GET", "/tracing/analytics/cost-breakdown?groupBy=model&groupBy=agent", null),
      sentAs("GET", "/tracing/analytics/timeline?granularity=day", null),
      sentAs("POST", "/tracing/traces/t-1/export", '{"format":"csv"}'),
      sentAs("POST", "/tracing/export", '{"limit":5}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("agentTools, agentSkills, analytics: same requests, the ZIP under the same field", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const ht = new AgentToolsResourceImpl(hand.http);
    const gt = new V1AgentToolsImpl(gen.http);
    const hs = new AgentSkillsResourceImpl(hand.http);
    const gs = new V1AgentSkillsImpl(gen.http);
    const zip = new Blob(["z"], { type: "application/zip" });

    await ht.list("a-1");
    await gt.toolList("a-1");
    await ht.get("a-1", "t-1");
    await gt.toolGet("a-1", "t-1");
    const tool = {
      label: "l",
      type: "WORKFLOW" as const,
      agentInputSchema: {},
      config: {
        workflowId: "w-1",
        parameters: { p: { type: "string" as const, handler: "prompt" as const } }
      }
    };
    await ht.create("a-1", tool);
    await gt.toolCreate("a-1", tool);
    await ht.update("a-1", "t-1", { agentInputSchema: null });
    await gt.toolUpdate("a-1", "t-1", { agentInputSchema: null });
    await ht.delete("a-1", "t-1");
    await gt.toolDelete("a-1", "t-1");
    await ht.attachCollection("a-1", { collectionId: "c-1" });
    await gt.toolAttachCollection("a-1", { collectionId: "c-1" });
    await hs.list("a-1");
    await gs.agentSkillList("a-1");
    await hs.get("a-1", "s-1");
    await gs.agentSkillGet("a-1", "s-1");
    await hs.update("a-1", "s-1", { name: "n" });
    await gs.agentSkillUpdate("a-1", "s-1", { name: "n" });
    await hs.delete("a-1", "s-1");
    await gs.agentSkillDelete("a-1", "s-1");
    await hs.uploadZip("a-1", "s-1", zip);
    await gs.agentSkillUpload("a-1", "s-1", zip, "skill.zip");
    await hs.getDownloadUrl("a-1", "s-1");
    await gs.agentSkillDownloadUrl("a-1", "s-1");
    await new AnalyticsResourceImpl(hand.http).query({ query: "q" });
    await new V1AnalyticsImpl(gen.http).analyticsQuery({ query: "q" });
    const ha = new AnalyticsResourceImpl(hand.http);
    const ga = new V1AnalyticsImpl(gen.http);
    await ha.getOverview({ timePeriod: "last_7_days", deploymentId: "d-1" });
    await ga.analyticsOverview({ timePeriod: "last_7_days", deploymentId: "d-1" });
    await ha.listFeedback({ score: 1, page: 2 });
    await ga.analyticsFeedback({ score: 1, page: 2 });
    await ha.queryStructured({ view: "traces", metrics: ["count"], period: "all_time" });
    await ga.analyticsQueryStructured({ view: "traces", metrics: ["count"], period: "all_time" });

    const upload: Sent = {
      method: "POST",
      url: "https://example.invalid/api/public/v1/agents/a-1/skills/s-1/upload",
      body: null,
      formKeys: ["file"],
      credential: "api-key"
    };
    expect(hand.sent).toEqual([
      sentAs("GET", "/agents/a-1/tools", null),
      sentAs("GET", "/agents/a-1/tools/t-1", null),
      sentAs("POST", "/agents/a-1/tools", JSON.stringify(tool)),
      sentAs("PATCH", "/agents/a-1/tools/t-1", '{"agentInputSchema":null}'),
      sentAs("DELETE", "/agents/a-1/tools/t-1", null),
      sentAs("POST", "/agents/a-1/tools/attach-collection", '{"collectionId":"c-1"}'),
      sentAs("GET", "/agents/a-1/skills", null),
      sentAs("GET", "/agents/a-1/skills/s-1", null),
      sentAs("PATCH", "/agents/a-1/skills/s-1", '{"name":"n"}'),
      sentAs("DELETE", "/agents/a-1/skills/s-1", null),
      upload,
      sentAs("GET", "/agents/a-1/skills/s-1/download", null),
      sentAs("POST", "/analytics/query", '{"query":"q"}'),
      sentAs("GET", "/analytics/overview?timePeriod=last_7_days&deploymentId=d-1", null),
      sentAs("GET", "/analytics/feedback?score=1&page=2", null),
      sentAs(
        "POST",
        "/analytics/query/structured",
        '{"view":"traces","metrics":["count"],"period":"all_time"}'
      )
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("agentSkills.uploadZip names a bare Blob `skill.zip`, as it did before delegating", async () => {
    const names: string[] = [];
    const fetchImpl: typeof globalThis.fetch = async (_input, init) => {
      const part = init?.body instanceof FormData ? init.body.get("file") : null;
      names.push(part instanceof File ? part.name : "<none>");
      return new Response(JSON.stringify({ success: true, data: {} }), {
        status: 200,
        headers: { "content-type": "application/json" }
      });
    };
    const http = new HttpClient({
      baseUrl: "https://example.invalid",
      apiKey: "k",
      fetch: fetchImpl,
      maxRetries: 0
    });
    const skills = new AgentSkillsResourceImpl(http);

    await skills.uploadZip("a-1", "s-1", new Blob(["z"]));
    await skills.uploadZip("a-1", "s-1", new Blob(["z"]), "named.zip");

    expect(names).toEqual(["skill.zip", "named.zip"]);
  });

  it("agents, mcpServers, permissions, vault, toolConnection: same requests", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const ha = new AgentsResourceImpl(hand.http);
    const ga = new V1AgentsImpl(gen.http);
    const hm = new McpServersResourceImpl(hand.http);
    const gm = new V1McpServersImpl(gen.http);
    const hp = new PermissionsResourceImpl(hand.http);
    const gp = new V1PermissionsImpl(gen.http);
    const hv = new VaultResourceImpl(hand.http);
    const gv = new V1VaultImpl(gen.http);
    const ht = new ToolConnectionResourceImpl(hand.http);
    const gt = new V1ToolConnectionImpl(gen.http);
    const agent = { firstName: "F", lastName: "L", role: "r" };
    const call = { toolName: "t", expectedSchemaHash: "h" };
    const grant = {
      resourceType: "agent" as const,
      resourceId: "a-1",
      subjectType: "user" as const,
      subjectId: "u-1",
      relation: "viewer" as const
    };
    const revoke = {
      resourceType: "agent" as const,
      resourceId: "a-1",
      subjectType: "user" as const,
      subjectId: "u-1"
    };
    const visibility = { resourceType: "agent" as const, visibility: "closed" as const };

    await ha.list({ limit: 2 });
    await ga.agentList({ limit: 2 });
    await ha.get("a-1");
    await ga.agentGet("a-1");
    await ha.create(agent);
    await ga.agentCreate(agent);
    await ha.update("a-1", { firstName: "G" });
    await ga.agentUpdate("a-1", { firstName: "G" });
    await ha.delete("a-1");
    await ga.agentDelete("a-1");
    await ha.duplicate("a-1");
    await ga.agentDuplicate("a-1");
    await hm.list();
    await gm.mcpServerList();
    await hm.get("m-1");
    await gm.mcpServerGet("m-1");
    await hm.sync("m-1");
    await gm.mcpServerSync("m-1");
    await hm.callTool("m-1", call);
    await gm.mcpServerToolCall("m-1", call);
    await hp.listResourceAccess("agent", "a-1");
    await gp.permissionsListResourceAccess("agent", "a-1");
    await hp.grant(grant);
    await gp.permissionsGrant(grant);
    await hp.revoke(revoke);
    await gp.permissionsRevoke(revoke);
    await hp.getOrgSettings();
    await gp.permissionsGetOrgSettings();
    await hp.updateResourceTypeVisibility(visibility);
    await gp.permissionsUpdateResourceTypeVisibility(visibility);
    await hv.listProviders();
    await gv.vaultProviderList();
    await hv.listSecrets();
    await gv.vaultSecretList();
    await hv.setSecret("openai", { secrets: { key: "v" } });
    await gv.vaultSecretPut("openai", { secrets: { key: "v" } });
    await hv.deleteSecret("openai");
    await gv.vaultSecretDelete("openai");
    await ht.connect("tl-1", { authType: "oauth" });
    await gt.toolConnectionConnect("tl-1", { authType: "oauth" });
    await ht.pollStatus("hs-1");
    await gt.toolConnectionGetHandshakeStatus("hs-1");
    await ht.createPipedreamCredential("tl-1", { accountId: "acc" });
    await gt.toolConnectionCreatePipedreamCredential("tl-1", { accountId: "acc" });
    await ht.deleteCredential("tl-1", "cr-1");
    await gt.toolConnectionDeleteCredential("tl-1", "cr-1");

    expect(hand.sent).toEqual([
      sentAs("GET", "/agents?limit=2", null),
      sentAs("GET", "/agents/a-1", null),
      sentAs("POST", "/agents", JSON.stringify(agent)),
      sentAs("PATCH", "/agents/a-1", '{"firstName":"G"}'),
      sentAs("DELETE", "/agents/a-1", null),
      sentAs("POST", "/agents/a-1/duplicate", null),
      sentAs("GET", "/mcp-servers", null),
      sentAs("GET", "/mcp-servers/m-1", null),
      sentAs("POST", "/mcp-servers/m-1/sync", null),
      sentAs("POST", "/mcp-servers/m-1/tools/call", JSON.stringify(call)),
      sentAs("GET", "/permissions/agent/a-1/access", null),
      sentAs("POST", "/permissions/grant", JSON.stringify(grant)),
      sentAs("POST", "/permissions/revoke", JSON.stringify(revoke)),
      sentAs("GET", "/permissions/org-settings", null),
      sentAs("PATCH", "/permissions/org-settings/resource-type", JSON.stringify(visibility)),
      sentAs("GET", "/vault/providers", null),
      sentAs("GET", "/vault/secrets", null),
      sentAs("PUT", "/vault/secrets/openai", '{"secrets":{"key":"v"}}'),
      sentAs("DELETE", "/vault/secrets/openai", null),
      sentAs("POST", "/tools/tl-1/connect", '{"authType":"oauth"}'),
      sentAs("GET", "/tools/connect/hs-1/status", null),
      sentAs("POST", "/tools/tl-1/credentials", '{"accountId":"acc"}'),
      sentAs("DELETE", "/tools/tl-1/credentials/cr-1", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("promptAssistant and workflowExecutions: same requests", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const hp = new PromptAssistantResourceImpl(hand.http);
    const gp = new V1PromptAssistantImpl(gen.http);
    const hw = new WorkflowExecutionsResourceImpl(hand.http);
    const gw = new V1WorkflowExecutionsImpl(gen.http);
    const chat = { message: "m", mode: "agent" as const };

    await hp.chat(chat);
    await gp.promptAssistantChat(chat);
    await hp.listThreads({ limit: 1 });
    await gp.promptAssistantListThreads({ limit: 1 });
    await hp.getThread("th-1");
    await gp.promptAssistantGetThread("th-1");
    await hp.deleteThread("th-1");
    await gp.promptAssistantDeleteThread("th-1");
    await hw.list({ limit: 1 });
    await gw.workflowExecutionList({ limit: 1 });
    await hw.listByWorkflow("w-1", { limit: 1 });
    await gw.workflowExecutionListForWorkflow("w-1", { limit: 1 });
    await hw.get("e-1");
    await gw.workflowExecutionGet("e-1");
    await hw.getNodeResult("e-1", "n-1");
    await gw.workflowExecutionGetNodeResult("e-1", "n-1");
    await hw.getOutput("e-1");
    await gw.workflowExecutionGetOutput("e-1");
    await hw.retryNode("e-1", "n-1");
    await gw.workflowExecutionRetryNode("e-1", "n-1");
    await hw.cancel("e-1");
    await gw.workflowExecutionCancel("e-1");
    await hw.poll("e-1");
    await gw.workflowExecutionPoll("e-1");
    await hw.pollByToken("pt-1");
    await gw.workflowExecutionPollByToken("pt-1");
    await hw.export("e-1");
    await gw.workflowExecutionExport("e-1");

    expect(hand.sent).toEqual([
      sentAs("POST", "/prompt-assistant/chat", JSON.stringify(chat)),
      sentAs("GET", "/prompt-assistant/threads?limit=1", null),
      sentAs("GET", "/prompt-assistant/threads/th-1", null),
      sentAs("DELETE", "/prompt-assistant/threads/th-1", null),
      sentAs("GET", "/workflows/executions?limit=1", null),
      sentAs("GET", "/workflows/w-1/executions?limit=1", null),
      sentAs("GET", "/workflows/executions/e-1", null),
      sentAs("GET", "/workflows/executions/e-1/nodes/n-1", null),
      sentAs("GET", "/workflows/executions/e-1/output", null),
      sentAs("POST", "/workflows/executions/e-1/nodes/n-1/retry", null),
      sentAs("POST", "/workflows/executions/e-1/cancel", null),
      sentAs("GET", "/workflows/executions/e-1/poll", null),
      sentAs("GET", "/workflows/executions/poll/pt-1", null),
      sentAs("POST", "/workflows/executions/e-1/export", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("roles: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new RolesResourceImpl(hand.http);
    const g = new V1RolesImpl(gen.http);

    await h.list();
    await g.rolesList();
    await h.update("roleId-1", { name: "n" });
    await g.rolesUpdate("roleId-1", { name: "n" });
    await h.listAccessRequests("roleId-1", { status: "PENDING" });
    await g.rolesListAccessRequests("roleId-1", { status: "PENDING" });
    await h.listCreationRequests({ status: "PENDING" });
    await g.roleCreationRequestsList({ status: "PENDING" });
    await h.listDeletionRequests();
    await g.roleDeletionRequestsList();
    await h.get("roleId-1");
    await g.rolesGet("roleId-1");
    await h.listSystems("roleId-1");
    await g.rolesListResources("roleId-1");
    await h.listMembers("roleId-1");
    await g.rolesListMembers("roleId-1");
    await h.listPermissionSets("roleId-1");
    await g.rolesListPermissionSets("roleId-1");
    await h.listCollectionGrants("roleId-1");
    await g.rolesListCollectionGrants("roleId-1");
    await h.listWorkspaceGrants("roleId-1");
    await g.rolesListWorkspaceGrants("roleId-1");
    await h.getCoverage("roleId-1");
    await g.rolesGetCoverage("roleId-1");
    await h.listJobTypes();
    await g.roleJobTypesList();
    await h.create(probe());
    await g.rolesCreate(probe());
    await h.delete("roleId-1");
    await g.rolesDelete("roleId-1");
    await h.pause("roleId-1");
    await g.rolesPause("roleId-1");
    await h.resume("roleId-1");
    await g.rolesResume("roleId-1");
    await h.attachSystem("roleId-1", probe());
    await g.rolesAttachResource("roleId-1", probe());
    await h.detachSystem("agent", "resourceId-1");
    await g.rolesDetachResource("agent", "resourceId-1");
    await h.upsertMember("roleId-1", probe());
    await g.rolesUpsertMember("roleId-1", probe());
    await h.removeMember("roleId-1", "userId-1");
    await g.rolesRemoveMember("roleId-1", "userId-1");
    await h.grantCollection("roleId-1", probe());
    await g.rolesCreateCollectionGrant("roleId-1", probe());
    await h.revokeCollection("roleId-1", "grantId-1");
    await g.rolesDeleteCollectionGrant("roleId-1", "grantId-1");
    await h.grantWorkspace("roleId-1", probe());
    await g.rolesCreateWorkspaceGrant("roleId-1", probe());
    await h.revokeWorkspace("roleId-1", "grantId-1");
    await g.rolesDeleteWorkspaceGrant("roleId-1", "grantId-1");
    await h.createPermissionSet("roleId-1", probe());
    await g.rolesCreatePermissionSet("roleId-1", probe());
    await h.updatePermissionSet("roleId-1", "permissionSetId-1", probe());
    await g.rolesUpdatePermissionSet("roleId-1", "permissionSetId-1", probe());
    await h.deletePermissionSet("roleId-1", "permissionSetId-1");
    await g.rolesDeletePermissionSet("roleId-1", "permissionSetId-1");
    await h.addPermissionSetMember("roleId-1", "permissionSetId-1", probe());
    await g.rolesAddPermissionSetMember("roleId-1", "permissionSetId-1", probe());
    await h.removePermissionSetMember("roleId-1", "permissionSetId-1", "userId-1");
    await g.rolesRemovePermissionSetMember("roleId-1", "permissionSetId-1", "userId-1");
    await h.createAccessRequest("roleId-1", probe());
    await g.roleAccessRequestsCreate("roleId-1", probe());
    await h.reviewAccessRequest("roleId-1", "requestId-1", probe());
    await g.roleAccessRequestsReview("roleId-1", "requestId-1", probe());
    await h.getManagementSettings();
    await g.roleManagementSettingsGet();
    await h.getCreationRequest("requestId-1");
    await g.roleCreationRequestsGet("requestId-1");
    await h.reviewCreationRequest("requestId-1", probe());
    await g.roleCreationRequestsReview("requestId-1", probe());
    await h.getDeletionRequest("requestId-1");
    await g.roleDeletionRequestsGet("requestId-1");
    await h.reviewDeletionRequest("requestId-1", probe());
    await g.roleDeletionRequestsReview("requestId-1", probe());
    await h.createJobType(probe());
    await g.roleJobTypesCreate(probe());
    await h.updateJobType("jobTypeId-1", probe());
    await g.roleJobTypesUpdate("jobTypeId-1", probe());
    await h.deleteJobType("jobTypeId-1");
    await g.roleJobTypesDelete("jobTypeId-1");
    await h.getAutomationSettings();
    await g.roleAutomationSettingsGet();
    await h.upsertAutomationSettings(probe());
    await g.roleAutomationSettingsUpsert(probe());
    await h.listScopeLines("roleId-1");
    await g.rolesListScopeLines("roleId-1");
    await h.replaceScopeLines("roleId-1", probe());
    await g.rolesReplaceScopeLines("roleId-1", probe());
    await h.listVariables("roleId-1");
    await g.rolesListVariables("roleId-1");
    await h.replaceVariables("roleId-1", probe());
    await g.rolesReplaceVariables("roleId-1", probe());
    await h.getWorkingYear("roleId-1");
    await g.rolesGetWorkingYear("roleId-1");
    await h.upsertWorkingYear("roleId-1", probe());
    await g.rolesUpsertWorkingYear("roleId-1", probe());
    await h.getSystemPolicy("roleId-1");
    await g.rolesGetSystemPolicy("roleId-1");
    await h.upsertSystemPolicy("roleId-1", probe());
    await g.rolesUpsertSystemPolicy("roleId-1", probe());
    await h.transitionSystemLifecycle("roleId-1", "roleResourceId-1", probe());
    await g.rolesTransitionSystemLifecycle("roleId-1", "roleResourceId-1", probe());
    await h.listResponsibilities("roleId-1");
    await g.rolesListResponsibilities("roleId-1");
    await h.addResponsibility("roleId-1", probe());
    await g.rolesAddResponsibility("roleId-1", probe());
    await h.removeResponsibility("roleId-1", "responsibilityId-1");
    await g.rolesRemoveResponsibility("roleId-1", "responsibilityId-1");
    await h.listTasks("roleId-1");
    await g.rolesListTasks("roleId-1");
    await h.replaceTasks("roleId-1", probe());
    await g.rolesReplaceTasks("roleId-1", probe());
    await h.listTaskDuties("roleId-1", "taskId-1");
    await g.rolesListTaskDuties("roleId-1", "taskId-1");
    await h.replaceTaskDuties("roleId-1", "taskId-1", probe());
    await g.rolesReplaceTaskDuties("roleId-1", "taskId-1", probe());
    await h.listBoards("roleId-1");
    await g.rolesListBoards("roleId-1");
    await h.createBoard("roleId-1", probe());
    await g.rolesCreateBoard("roleId-1", probe());
    await h.reorderBoards("roleId-1", probe());
    await g.rolesReorderBoards("roleId-1", probe());
    await h.updateBoard("roleId-1", "boardId-1", probe());
    await g.rolesUpdateBoard("roleId-1", "boardId-1", probe());
    await h.deleteBoard("roleId-1", "boardId-1");
    await g.rolesDeleteBoard("roleId-1", "boardId-1");
    await h.moveBoardCard("roleId-1", "workflow", "cardId-1", probe());
    await g.rolesMoveBoardCard("roleId-1", "workflow", "cardId-1", probe());

    expect(hand.sent).toEqual([
      sentAs("GET", "/roles", null),
      sentAs("PATCH", "/roles/roleId-1", '{"name":"n"}'),
      sentAs("GET", "/roles/roleId-1/access-requests?status=PENDING", null),
      sentAs("GET", "/role-creation-requests?status=PENDING", null),
      sentAs("GET", "/role-deletion-requests", null),
      sentAs("GET", "/roles/roleId-1", null),
      sentAs("GET", "/roles/roleId-1/resources", null),
      sentAs("GET", "/roles/roleId-1/members", null),
      sentAs("GET", "/roles/roleId-1/permission-sets", null),
      sentAs("GET", "/roles/roleId-1/collection-grants", null),
      sentAs("GET", "/roles/roleId-1/workspace-grants", null),
      sentAs("GET", "/roles/roleId-1/coverage", null),
      sentAs("GET", "/role-job-types", null),
      sentAs("POST", "/roles", '{"probe":1}'),
      sentAs("DELETE", "/roles/roleId-1", null),
      sentAs("POST", "/roles/roleId-1/pause", null),
      sentAs("POST", "/roles/roleId-1/resume", null),
      sentAs("POST", "/roles/roleId-1/resources", '{"probe":1}'),
      sentAs("DELETE", "/role-resources/agent/resourceId-1", null),
      sentAs("POST", "/roles/roleId-1/members", '{"probe":1}'),
      sentAs("DELETE", "/roles/roleId-1/members/userId-1", null),
      sentAs("POST", "/roles/roleId-1/collection-grants", '{"probe":1}'),
      sentAs("DELETE", "/roles/roleId-1/collection-grants/grantId-1", null),
      sentAs("POST", "/roles/roleId-1/workspace-grants", '{"probe":1}'),
      sentAs("DELETE", "/roles/roleId-1/workspace-grants/grantId-1", null),
      sentAs("POST", "/roles/roleId-1/permission-sets", '{"probe":1}'),
      sentAs("PATCH", "/roles/roleId-1/permission-sets/permissionSetId-1", '{"probe":1}'),
      sentAs("DELETE", "/roles/roleId-1/permission-sets/permissionSetId-1", null),
      sentAs("POST", "/roles/roleId-1/permission-sets/permissionSetId-1/members", '{"probe":1}'),
      sentAs("DELETE", "/roles/roleId-1/permission-sets/permissionSetId-1/members/userId-1", null),
      sentAs("POST", "/roles/roleId-1/access-requests", '{"probe":1}'),
      sentAs("PATCH", "/roles/roleId-1/access-requests/requestId-1", '{"probe":1}'),
      sentAs("GET", "/role-management-settings", null),
      sentAs("GET", "/role-creation-requests/requestId-1", null),
      sentAs("PATCH", "/role-creation-requests/requestId-1", '{"probe":1}'),
      sentAs("GET", "/role-deletion-requests/requestId-1", null),
      sentAs("PATCH", "/role-deletion-requests/requestId-1", '{"probe":1}'),
      sentAs("POST", "/role-job-types", '{"probe":1}'),
      sentAs("PUT", "/role-job-types/jobTypeId-1", '{"probe":1}'),
      sentAs("DELETE", "/role-job-types/jobTypeId-1", null),
      sentAs("GET", "/role-automation-settings", null),
      sentAs("PUT", "/role-automation-settings", '{"probe":1}'),
      sentAs("GET", "/roles/roleId-1/scope-lines", null),
      sentAs("PUT", "/roles/roleId-1/scope-lines", '{"probe":1}'),
      sentAs("GET", "/roles/roleId-1/variables", null),
      sentAs("PUT", "/roles/roleId-1/variables", '{"probe":1}'),
      sentAs("GET", "/roles/roleId-1/working-year", null),
      sentAs("PUT", "/roles/roleId-1/working-year", '{"probe":1}'),
      sentAs("GET", "/roles/roleId-1/system-policy", null),
      sentAs("PUT", "/roles/roleId-1/system-policy", '{"probe":1}'),
      sentAs("PUT", "/roles/roleId-1/systems/roleResourceId-1/lifecycle", '{"probe":1}'),
      sentAs("GET", "/roles/roleId-1/responsibilities", null),
      sentAs("POST", "/roles/roleId-1/responsibilities", '{"probe":1}'),
      sentAs("DELETE", "/roles/roleId-1/responsibilities/responsibilityId-1", null),
      sentAs("GET", "/roles/roleId-1/tasks", null),
      sentAs("PUT", "/roles/roleId-1/tasks", '{"probe":1}'),
      sentAs("GET", "/roles/roleId-1/tasks/taskId-1/duties", null),
      sentAs("PUT", "/roles/roleId-1/tasks/taskId-1/duties", '{"probe":1}'),
      sentAs("GET", "/roles/roleId-1/boards", null),
      sentAs("POST", "/roles/roleId-1/boards", '{"probe":1}'),
      sentAs("PUT", "/roles/roleId-1/boards", '{"probe":1}'),
      sentAs("PATCH", "/roles/roleId-1/boards/boardId-1", '{"probe":1}'),
      sentAs("DELETE", "/roles/roleId-1/boards/boardId-1", null),
      sentAs("PATCH", "/roles/roleId-1/cards/workflow/cardId-1", '{"probe":1}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("documents.uploadFile sends the file, description and metadata JSON as form parts", async () => {
    const forms: [string, string][][] = [];
    const http = new HttpClient({
      baseUrl: "https://example.invalid",
      apiKey: "k",
      maxRetries: 0,
      fetch: async (_input, init) => {
        const body = init?.body;
        forms.push(
          body instanceof FormData
            ? [...body.entries()].map(([k, v]) => [
                k,
                typeof v === "string" ? v : `<file ${v.size}>`
              ])
            : []
        );
        return new Response(JSON.stringify({ success: true, data: {} }), {
          status: 200,
          headers: { "content-type": "application/json" }
        });
      }
    });
    const docs = new DocumentsResourceImpl(http);
    const file = new Blob(["abc"], { type: "application/pdf" });

    await docs.uploadFile(file, "r.pdf", "Q4", { team: "finance", year: 2026 });
    await docs.uploadFile(file, "r.pdf", "", {});

    expect(forms).toEqual([
      [
        ["file", "<file 3>"],
        ["description", "Q4"],
        ["metadata", '{"team":"finance","year":2026}']
      ],
      [["file", "<file 3>"]]
    ]);
  });

  it("profile pictures, rollups, diagnose, listener events: same requests", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const picture = new Blob(["p"], { type: "image/png" });

    await new AgentsResourceImpl(hand.http).uploadProfilePicture("a-1", picture, "p.png");
    await new V1AgentsImpl(gen.http).agentUploadProfilePicture("a-1", picture, "p.png");
    await new AgentsResourceImpl(hand.http).generateProfilePicture("a-1", { customPrompt: "c" });
    await new V1AgentsImpl(gen.http).agentGenerateProfilePicture("a-1", { customPrompt: "c" });
    await new TracksResourceImpl(hand.http).readRollups(["t-1", "t-2"]);
    await new V1TracksImpl(gen.http).trackListRollups({ trackIds: "t-1,t-2" });
    await new WorkflowExecutionsResourceImpl(hand.http).diagnose("e-1", { verbose: true });
    await new V1WorkflowExecutionsImpl(gen.http).workflowExecutionDiagnose("e-1", {
      verbose: true
    });
    await new WorkflowExecutionsResourceImpl(hand.http).diagnose("e-1", { verbose: false });
    await new V1WorkflowExecutionsImpl(gen.http).workflowExecutionDiagnose("e-1");
    await new WorkflowsResourceImpl(hand.http).listPlatformListenerEvents();
    await new V1WorkflowBuilderImpl(gen.http).workflowBuilderListPlatformListenerEvents();

    expect(hand.sent).toEqual([
      {
        method: "POST",
        url: "https://example.invalid/api/public/v1/agents/a-1/profile-picture",
        body: null,
        formKeys: ["file"],
        credential: "api-key"
      },
      sentAs("POST", "/agents/a-1/generate-profile-picture", '{"customPrompt":"c"}'),
      sentAs("GET", "/tracks/rollup?trackIds=t-1%2Ct-2", null),
      sentAs("GET", "/workflows/executions/e-1/diagnose?verbose=true", null),
      sentAs("GET", "/workflows/executions/e-1/diagnose", null),
      sentAs("GET", "/workflows/platform-listener-events", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("tracks: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new TracksResourceImpl(hand.http);
    const g = new V1TracksImpl(gen.http);

    await h.create(probe());
    await g.trackCreate(probe());
    await h.updateCurrentStep("trackId-1", probe());
    await g.trackUpdateCurrentStep("trackId-1", probe());
    await h.setStatus("trackId-1", probe());
    await g.trackSetStatus("trackId-1", probe());
    await h.archive("trackId-1", probe());
    await g.trackArchive("trackId-1", probe());
    await h.setNextOwner("trackId-1", probe());
    await g.trackSetNextOwner("trackId-1", probe());
    await h.list(probe());
    await g.trackList(probe());
    await h.get("trackId-1");
    await g.trackRead("trackId-1");
    await h.readRollup("trackId-1");
    await g.trackReadRollup("trackId-1");
    await h.listReady(probe());
    await g.trackListReady(probe());
    await h.listReadyTasks("trackId-1", probe());
    await g.trackListReadyTasks("trackId-1", probe());
    await h.listTasks("trackId-1");
    await g.trackListTasks("trackId-1");
    await h.createDependencyEdge(probe());
    await g.trackCreateDependencyEdge(probe());
    await h.createSection("trackId-1", probe());
    await g.trackCreateSection("trackId-1", probe());
    await h.listSections("trackId-1");
    await g.trackListSections("trackId-1");
    await h.renameSection("trackId-1", "sectionId-1", probe());
    await g.trackRenameSection("trackId-1", "sectionId-1", probe());
    await h.readTask("taskId-1");
    await g.trackReadTask("taskId-1");
    await h.claimTask("taskId-1", probe());
    await g.trackClaimTask("taskId-1", probe());
    await h.toggleTask("taskId-1", probe());
    await g.trackToggleTask("taskId-1", probe());
    await h.createTaskEdge("trackId-1", probe());
    await g.trackCreateTaskEdge("trackId-1", probe());
    await h.listTaskEdges("trackId-1");
    await g.trackListTaskEdges("trackId-1");
    await h.importPlan("trackId-1", probe());
    await g.trackImportPlan("trackId-1", probe());
    await h.listAgents("trackId-1", probe());
    await g.trackListAgents("trackId-1", probe());
    await h.openAgent("trackId-1", probe());
    await g.trackOpenAgent("trackId-1", probe());
    await h.beatAgent("trackId-1", "agentId-1");
    await g.trackBeatAgent("trackId-1", "agentId-1");
    await h.closeAgent("trackId-1", "agentId-1", probe());
    await g.trackCloseAgent("trackId-1", "agentId-1", probe());
    await h.listDiaryEntries("trackId-1", probe());
    await g.trackListDiaryEntries("trackId-1", probe());
    await h.appendDiaryEntry("trackId-1", probe());
    await g.trackAppendDiaryEntry("trackId-1", probe());
    await h.listMemoryEntries("trackId-1");
    await g.trackListMemoryEntries("trackId-1");
    await h.putMemoryEntry("trackId-1", probe());
    await g.trackPutMemoryEntry("trackId-1", probe());
    await h.deleteMemoryEntry("trackId-1", "key-1");
    await g.trackDeleteMemoryEntry("trackId-1", "key-1");
    await h.listEvents("trackId-1", probe());
    await g.trackListEvents("trackId-1", probe());
    await h.listOrganizationEvents(probe());
    await g.trackListOrganizationEvents(probe());
    await h.appendEvent("trackId-1", probe());
    await g.trackAppendEvent("trackId-1", probe());

    expect(hand.sent).toEqual([
      sentAs("POST", "/tracks", '{"probe":1}'),
      sentAs("POST", "/tracks/trackId-1/current-step", '{"probe":1}'),
      sentAs("POST", "/tracks/trackId-1/status", '{"probe":1}'),
      sentAs("POST", "/tracks/trackId-1/archive", '{"probe":1}'),
      sentAs("POST", "/tracks/trackId-1/next-owner", '{"probe":1}'),
      sentAs("GET", "/tracks?probe=1", null),
      sentAs("GET", "/tracks/trackId-1", null),
      sentAs("GET", "/tracks/trackId-1/rollup", null),
      sentAs("GET", "/tracks/ready?probe=1", null),
      sentAs("GET", "/tracks/trackId-1/tasks/ready?probe=1", null),
      sentAs("GET", "/tracks/trackId-1/tasks", null),
      sentAs("POST", "/tracks/dependencies", '{"probe":1}'),
      sentAs("POST", "/tracks/trackId-1/sections", '{"probe":1}'),
      sentAs("GET", "/tracks/trackId-1/sections", null),
      sentAs("POST", "/tracks/trackId-1/sections/sectionId-1/rename", '{"probe":1}'),
      sentAs("GET", "/tracks/tasks/taskId-1", null),
      sentAs("POST", "/tracks/tasks/taskId-1/claim", '{"probe":1}'),
      sentAs("POST", "/tracks/tasks/taskId-1/toggle", '{"probe":1}'),
      sentAs("POST", "/tracks/trackId-1/task-edges", '{"probe":1}'),
      sentAs("GET", "/tracks/trackId-1/task-edges", null),
      sentAs("POST", "/tracks/trackId-1/import-plan", '{"probe":1}'),
      sentAs("GET", "/tracks/trackId-1/agents?probe=1", null),
      sentAs("POST", "/tracks/trackId-1/agents", '{"probe":1}'),
      sentAs("POST", "/tracks/trackId-1/agents/agentId-1/beat", null),
      sentAs("POST", "/tracks/trackId-1/agents/agentId-1/close", '{"probe":1}'),
      sentAs("GET", "/tracks/trackId-1/diary?probe=1", null),
      sentAs("POST", "/tracks/trackId-1/diary", '{"probe":1}'),
      sentAs("GET", "/tracks/trackId-1/memory", null),
      sentAs("PUT", "/tracks/trackId-1/memory", '{"probe":1}'),
      sentAs("DELETE", "/tracks/trackId-1/memory/key-1", null),
      sentAs("GET", "/tracks/trackId-1/events?probe=1", null),
      sentAs("GET", "/track-events?probe=1", null),
      sentAs("POST", "/tracks/trackId-1/events", '{"probe":1}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("workflows: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new WorkflowsResourceImpl(hand.http);
    const g = new V1WorkflowsImpl(gen.http);

    await h.list(probe());
    await g.workflowList(probe());
    await h.create(probe());
    await g.workflowCreate(probe());
    await h.get("workflowId-1");
    await g.workflowGet("workflowId-1");
    await h.delete("workflowId-1");
    await g.workflowDelete("workflowId-1");
    await h.duplicate("workflowId-1");
    await g.workflowDuplicate("workflowId-1");
    await h.publish("workflowId-1");
    await g.workflowPublish("workflowId-1");
    await h.unpublish("workflowId-1");
    await g.workflowUnpublish("workflowId-1");
    await h.getWebhookSecret("workflowId-1", "nodeId-1");
    await g.workflowGetWebhookSecret("workflowId-1", "nodeId-1");
    await h.update("workflowId-1", probe());
    await g.workflowUpdate("workflowId-1", probe());
    await h.uploadIcon("workflowId-1", new Blob(["z"]), "f.csv");
    await g.workflowUploadIcon("workflowId-1", new Blob(["z"]), "f.csv");

    expect(hand.sent).toEqual([
      sentAs("GET", "/workflows?probe=1", null),
      sentAs("POST", "/workflows", '{"probe":1}'),
      sentAs("GET", "/workflows/workflowId-1", null),
      sentAs("DELETE", "/workflows/workflowId-1", null),
      sentAs("POST", "/workflows/workflowId-1/duplicate", null),
      sentAs("POST", "/workflows/workflowId-1/publish", null),
      sentAs("POST", "/workflows/workflowId-1/unpublish", null),
      sentAs("GET", "/workflows/workflowId-1/nodes/nodeId-1/webhook-secret", null),
      sentAs("PATCH", "/workflows/workflowId-1", '{"probe":1}'),
      {
        method: "POST",
        url: "https://example.invalid/api/public/v1/workflows/workflowId-1/icon",
        body: null,
        formKeys: ["file"],
        credential: "api-key"
      }
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("documents: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new DocumentsResourceImpl(hand.http);
    const g = new V1DocumentsImpl(gen.http);

    await h.get("documentId-1");
    await g.documentGet("documentId-1");
    await h.createText(probe());
    await g.documentCreateText(probe());
    await h.addWebsite(probe());
    await g.documentAddWebsite(probe());
    await h.createGoogleSheet(probe());
    await g.documentCreateGoogleSheet(probe());
    await h.list(probe());
    await g.documentList(probe());
    await h.delete("documentId-1");
    await g.documentDelete("documentId-1");
    await h.getDownloadUrl("documentId-1");
    await g.documentDownload("documentId-1");
    await h.getPreviewUrl("documentId-1");
    await g.documentPreview("documentId-1");
    await h.listChildren("documentId-1", probe());
    await g.documentListChildren("documentId-1", probe());
    await h.reprocess("documentId-1");
    await g.documentReprocess("documentId-1");
    await h.createFolder(probe());
    await g.documentCreateFolder(probe());
    await h.update("documentId-1", probe());
    await g.documentUpdate("documentId-1", probe());

    expect(hand.sent).toEqual([
      sentAs("GET", "/documents/documentId-1", null),
      sentAs("POST", "/documents/text", '{"probe":1}'),
      sentAs("POST", "/documents/website", '{"probe":1}'),
      sentAs("POST", "/documents/google-sheet", '{"probe":1}'),
      sentAs("GET", "/documents?probe=1", null),
      sentAs("DELETE", "/documents/documentId-1", null),
      sentAs("GET", "/documents/documentId-1/download", null),
      sentAs("GET", "/documents/documentId-1/preview", null),
      sentAs("GET", "/documents/documentId-1/children?probe=1", null),
      sentAs("POST", "/documents/documentId-1/reprocess", null),
      sentAs("POST", "/documents/folder", '{"probe":1}'),
      sentAs("PATCH", "/documents/documentId-1", '{"probe":1}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("evaluations: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new EvaluationsResourceImpl(hand.http);
    const g = new V1EvaluationsImpl(gen.http);

    await h.createSession("taskId-1", probe());
    await g.evaluationCreate("taskId-1", probe());
    await h.addDatasetRow("taskId-1", "sessionId-1", { input: { q: "x" }, expectedOutput: "y" });
    await g.evaluationDatasetAddRow("taskId-1", "sessionId-1", {
      input: { q: "x" },
      expectedOutput: "y"
    });
    await h.listSessions("taskId-1", probe());
    await g.evaluationList("taskId-1", probe());
    await h.getSession("taskId-1", "sessionId-1");
    await g.evaluationGet("taskId-1", "sessionId-1");
    await h.deleteSession("taskId-1", "sessionId-1");
    await g.evaluationDelete("taskId-1", "sessionId-1");
    await h.getDatasetRows("taskId-1", "sessionId-1", probe());
    await g.evaluationDatasetRows("taskId-1", "sessionId-1", probe());
    await h.execute("taskId-1", "sessionId-1");
    await g.evaluationExecute("taskId-1", "sessionId-1");
    await h.judge("taskId-1", "sessionId-1", probe());
    await g.evaluationJudge("taskId-1", "sessionId-1", probe());
    await h.getResults("taskId-1", "sessionId-1", probe());
    await g.evaluationResults("taskId-1", "sessionId-1", probe());
    await h.listFormats();
    await g.evaluationFormats();
    await h.listJudges();
    await g.evaluationJudges();
    await h.uploadDataset("taskId-1", "sessionId-1", new Blob(["z"]), "f.csv");
    await g.evaluationDatasetUpload("taskId-1", "sessionId-1", new Blob(["z"]), "f.csv");

    expect(hand.sent).toEqual([
      sentAs("POST", "/skills/tasks/taskId-1/evaluations", '{"probe":1}'),
      sentAs(
        "POST",
        "/skills/tasks/taskId-1/evaluations/sessionId-1/dataset/rows",
        '{"input":{"q":"x"},"expectedOutput":"y"}'
      ),
      sentAs("GET", "/skills/tasks/taskId-1/evaluations?probe=1", null),
      sentAs("GET", "/skills/tasks/taskId-1/evaluations/sessionId-1", null),
      sentAs("DELETE", "/skills/tasks/taskId-1/evaluations/sessionId-1", null),
      sentAs("GET", "/skills/tasks/taskId-1/evaluations/sessionId-1/dataset?probe=1", null),
      sentAs("POST", "/skills/tasks/taskId-1/evaluations/sessionId-1/execute", null),
      sentAs("POST", "/skills/tasks/taskId-1/evaluations/sessionId-1/judge", '{"probe":1}'),
      sentAs("GET", "/skills/tasks/taskId-1/evaluations/sessionId-1/results?probe=1", null),
      sentAs("GET", "/skills/evaluations/formats", null),
      sentAs("GET", "/skills/evaluations/judges", null),
      {
        method: "POST",
        url: "https://example.invalid/api/public/v1/skills/tasks/taskId-1/evaluations/sessionId-1/dataset",
        body: null,
        formKeys: ["file"],
        credential: "api-key"
      }
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("deployments: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new DeploymentsResourceImpl(hand.http);
    const g = new V1DeploymentsImpl(gen.http);
    await h.create({ name: "n", type: "EMBED", settings: { a: [1] }, phoneNumberId: "p-1" });
    await g.deploymentCreate({
      name: "n",
      type: "EMBED",
      settings: { a: [1] },
      phoneNumberId: "p-1"
    });
    await h.update("deploymentId-1", { apiKeyConnectionId: null });
    await g.deploymentUpdate("deploymentId-1", { apiKeyConnectionId: null });

    await h.list(probe());
    await g.deploymentList(probe());
    await h.get("deploymentId-1");
    await g.deploymentGet("deploymentId-1");
    await h.delete("deploymentId-1");
    await g.deploymentDelete("deploymentId-1");
    await h.getStatistics("deploymentId-1");
    await g.deploymentStatistics("deploymentId-1");
    await h.getEmbedConfig("deploymentId-1");
    await g.deploymentGetEmbedConfig("deploymentId-1");
    await h.createAvatarSession("deploymentId-1");
    await g.deploymentAvatarSessionCreate("deploymentId-1");
    await h.endAvatarSession("deploymentId-1", "sessionId-1");
    await g.deploymentAvatarSessionEnd("deploymentId-1", "sessionId-1");
    await h.listDeploymentTemplates("deploymentId-1");
    await g.deploymentWhatsappTemplateList("deploymentId-1");
    await h.attachDeploymentTemplate("deploymentId-1", probe());
    await g.deploymentWhatsappTemplateAttach("deploymentId-1", probe());
    await h.detachDeploymentTemplate("deploymentId-1", "templateId-1");
    await g.deploymentWhatsappTemplateDetach("deploymentId-1", "templateId-1");
    await h.updateEmbedConfig("deploymentId-1", probe());
    await g.deploymentUpdateEmbedConfig("deploymentId-1", probe());
    await h.updateDeploymentTemplate("deploymentId-1", "templateId-1", probe());
    await g.deploymentWhatsappTemplateUpdate("deploymentId-1", "templateId-1", probe());
    await h.updateDeploymentTemplateSettings("deploymentId-1", probe());
    await g.deploymentWhatsappTemplateSettingsUpdate("deploymentId-1", probe());

    expect(hand.sent).toEqual([
      sentAs(
        "POST",
        "/deployments",
        '{"name":"n","type":"EMBED","settings":{"a":[1]},"phoneNumberId":"p-1"}'
      ),
      sentAs("PATCH", "/deployments/deploymentId-1", '{"apiKeyConnectionId":null}'),
      sentAs("GET", "/deployments?probe=1", null),
      sentAs("GET", "/deployments/deploymentId-1", null),
      sentAs("DELETE", "/deployments/deploymentId-1", null),
      sentAs("GET", "/deployments/deploymentId-1/statistics", null),
      sentAs("GET", "/deployments/deploymentId-1/embed-config", null),
      sentAs("POST", "/deployments/deploymentId-1/avatar-session", null),
      sentAs("POST", "/deployments/deploymentId-1/avatar-session/sessionId-1/end", null),
      sentAs("GET", "/deployments/deploymentId-1/whatsapp-templates", null),
      sentAs("POST", "/deployments/deploymentId-1/whatsapp-templates", '{"probe":1}'),
      sentAs("DELETE", "/deployments/deploymentId-1/whatsapp-templates/templateId-1", null),
      sentAs("PATCH", "/deployments/deploymentId-1/embed-config", '{"probe":1}'),
      sentAs("PATCH", "/deployments/deploymentId-1/whatsapp-templates/templateId-1", '{"probe":1}'),
      sentAs("PATCH", "/deployments/deploymentId-1/whatsapp-templates/settings", '{"probe":1}')
    ]);

    expect(gen.sent).toEqual(hand.sent);
  });

  it("workflows: every method delegated to a sub-resource class sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new WorkflowsResourceImpl(hand.http);
    const g = {
      batch: new V1WorkflowBatchImpl(gen.http),
      builder: new V1WorkflowBuilderImpl(gen.http),
      edges: new V1WorkflowEdgesImpl(gen.http),
      nodes: new V1WorkflowNodesImpl(gen.http),
      overview: new V1WorkflowOverviewImpl(gen.http),
      testing: new V1WorkflowTestingImpl(gen.http)
    };

    await h.listNodeTypes();
    await g.builder.workflowBuilderListNodeTypes();
    await h.getNodeTypeSchema("nodeType-1");
    await g.builder.workflowBuilderGetNodeTypeSchema("nodeType-1");
    await h.listPlatformListenerEvents();
    await g.builder.workflowBuilderListPlatformListenerEvents();
    await h.createNode("workflowId-1", probe());
    await g.nodes.workflowNodeCreate("workflowId-1", probe());
    await h.getNode("workflowId-1", "nodeId-1");
    await g.nodes.workflowNodeGet("workflowId-1", "nodeId-1");
    await h.deleteNode("workflowId-1", "nodeId-1");
    await g.nodes.workflowNodeDelete("workflowId-1", "nodeId-1");
    await h.replaceTrigger("workflowId-1", probe());
    await g.nodes.workflowNodeReplaceTrigger("workflowId-1", probe());
    await h.listBranches("workflowId-1", "nodeId-1");
    await g.nodes.workflowNodeListBranches("workflowId-1", "nodeId-1");
    await h.createBranch("workflowId-1", "nodeId-1", probe());
    await g.nodes.workflowNodeCreateBranch("workflowId-1", "nodeId-1", probe());
    await h.createEdge("workflowId-1", probe());
    await g.edges.workflowEdgeCreate("workflowId-1", probe());
    await h.getOverview("workflowId-1");
    await g.overview.workflowOverviewGet("workflowId-1");
    await h.layout("workflowId-1");
    await g.overview.workflowOverviewLayout("workflowId-1");
    await h.getAvailableVariables("workflowId-1", "nodeId-1");
    await g.overview.workflowOverviewGetAvailableVariables("workflowId-1", "nodeId-1");
    await h.getOutputFormat("workflowId-1", "nodeId-1");
    await g.overview.workflowOverviewGetOutputFormat("workflowId-1", "nodeId-1");
    await h.getWebhookTestPayload("workflowId-1", "nodeId-1");
    await g.testing.workflowTestingGetWebhookTestPayload("workflowId-1", "nodeId-1");
    await h.validate("workflowId-1");
    await g.overview.workflowOverviewValidate("workflowId-1");
    await h.testNode("workflowId-1", "nodeId-1", probe());
    await g.testing.workflowTestingTestNode("workflowId-1", "nodeId-1", probe());
    await h.testWorkflow("workflowId-1", probe());
    await g.testing.workflowTestingTestWorkflow("workflowId-1", probe());
    await h.getExecutionStatus("workflowId-1", "executionId-1");
    await g.testing.workflowTestingGetExecutionStatus("workflowId-1", "executionId-1");
    await h.getNodeExecutionResult("workflowId-1", "executionId-1", "nodeId-1");
    await g.testing.workflowTestingGetNodeExecutionResult(
      "workflowId-1",
      "executionId-1",
      "nodeId-1"
    );
    await h.stopExecution("workflowId-1", "executionId-1");
    await g.testing.workflowTestingStopExecution("workflowId-1", "executionId-1");
    await h.batch("workflowId-1", probe());
    await g.batch.workflowBatchExecute("workflowId-1", probe());
    await h.updateNode("workflowId-1", "nodeId-1", probe());
    await g.nodes.workflowNodeUpdate("workflowId-1", "nodeId-1", probe());
    await h.reloadProps("workflowId-1", "nodeId-1", probe());
    await g.nodes.workflowNodeReloadProps("workflowId-1", "nodeId-1", probe());
    await h.updateBranch("workflowId-1", "nodeId-1", "branchId-1", probe());
    await g.nodes.workflowNodeUpdateBranch("workflowId-1", "nodeId-1", "branchId-1", probe());

    expect(await h.deleteEdge("workflowId-1", "edgeId-1")).toBeUndefined();
    expect(await g.edges.workflowEdgeDelete("workflowId-1", "edgeId-1")).toBeUndefined();
    expect(await h.deleteBranch("workflowId-1", "nodeId-1", "branchId-1")).toBeUndefined();
    expect(
      await g.nodes.workflowNodeDeleteBranch("workflowId-1", "nodeId-1", "branchId-1")
    ).toBeUndefined();

    expect(hand.sent).toEqual([
      sentAs("GET", "/workflows/node-types", null),
      sentAs("GET", "/workflows/node-types/nodeType-1", null),
      sentAs("GET", "/workflows/platform-listener-events", null),
      sentAs("POST", "/workflows/workflowId-1/nodes", '{"probe":1}'),
      sentAs("GET", "/workflows/workflowId-1/nodes/nodeId-1", null),
      sentAs("DELETE", "/workflows/workflowId-1/nodes/nodeId-1", null),
      sentAs("PUT", "/workflows/workflowId-1/trigger", '{"probe":1}'),
      sentAs("GET", "/workflows/workflowId-1/nodes/nodeId-1/branches", null),
      sentAs("POST", "/workflows/workflowId-1/nodes/nodeId-1/branches", '{"probe":1}'),
      sentAs("POST", "/workflows/workflowId-1/edges", '{"probe":1}'),
      sentAs("GET", "/workflows/workflowId-1/overview", null),
      sentAs("POST", "/workflows/workflowId-1/layout", null),
      sentAs("GET", "/workflows/workflowId-1/nodes/nodeId-1/available-variables", null),
      sentAs("GET", "/workflows/workflowId-1/nodes/nodeId-1/output-format", null),
      sentAs("GET", "/workflows/workflowId-1/nodes/nodeId-1/test-payload", null),
      sentAs("GET", "/workflows/workflowId-1/validate", null),
      sentAs("POST", "/workflows/workflowId-1/nodes/nodeId-1/test", '{"probe":1}'),
      sentAs("POST", "/workflows/workflowId-1/test", '{"probe":1}'),
      sentAs("GET", "/workflows/workflowId-1/executions/executionId-1", null),
      sentAs("GET", "/workflows/workflowId-1/executions/executionId-1/nodes/nodeId-1", null),
      sentAs("POST", "/workflows/workflowId-1/executions/executionId-1/stop", null),
      sentAs("POST", "/workflows/workflowId-1/batch", '{"probe":1}'),
      sentAs("PATCH", "/workflows/workflowId-1/nodes/nodeId-1", '{"probe":1}'),
      sentAs("POST", "/workflows/workflowId-1/nodes/nodeId-1/reload-props", '{"probe":1}'),
      sentAs("PATCH", "/workflows/workflowId-1/nodes/nodeId-1/branches/branchId-1", '{"probe":1}'),
      sentAs("DELETE", "/workflows/workflowId-1/edges/edgeId-1", null),
      sentAs("DELETE", "/workflows/workflowId-1/nodes/nodeId-1/branches/branchId-1", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("skills: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new SkillsResourceImpl(hand.http);
    const g = new V1SkillsImpl(gen.http);
    const g2 = new V1ExternalToolsImpl(gen.http);
    const g3 = new V1ToolConnectionImpl(gen.http);

    await h.listWorkflows(probe());
    await g.skillsListWorkflows(probe());
    await h.getWorkflow("workflowId-1");
    await g.skillsGetWorkflow("workflowId-1");
    await h.listTasks(probe());
    await g.skillsListTasks(probe());
    await h.listCollections(probe());
    await g.skillsListCollections(probe());
    await h.getCollection("collectionId-1");
    await g.skillsGetCollection("collectionId-1");
    await h.listDocumentTemplates(probe());
    await g.skillsListDocumentTemplates(probe());
    await h.getDocumentTemplate("templateId-1");
    await g.skillsGetDocumentTemplate("templateId-1");
    await h.createDocumentTemplate(probe());
    await g.skillsCreateDocumentTemplate(probe());
    await h.uploadDocumentTemplateFile("templateId-1", new Blob(["z"]), "f.bin");
    await g.skillsUploadDocumentTemplateFile("templateId-1", new Blob(["z"]), "f.bin");
    await h.deleteDocumentTemplate("templateId-1");
    await g.skillsDeleteDocumentTemplate("templateId-1");
    await h.deleteTask("taskId-1");
    await g.skillsDeleteTask("taskId-1");
    await h.createCollection(probe());
    await g.skillsCreateCollection(probe());
    await h.listExternalTools(probe());
    await g2.skillsListExternalTools(probe());
    await h.getExternalTool("externalToolId-1");
    await g2.skillsGetExternalTool("externalToolId-1");
    await h.uploadExternalToolIcon("externalToolId-1", new Blob(["z"]), "f.bin");
    await g.skillsUploadExternalToolIcon("externalToolId-1", new Blob(["z"]), "f.bin");
    await h.testExternalTool("externalToolId-1", probe());
    await g2.skillsTestExternalTool("externalToolId-1", probe());
    await h.attachDocumentsToCollection("collectionId-1", probe());
    await g.skillsAttachCollectionDocuments("collectionId-1", probe());
    await h.generateDocumentTemplate("templateId-1", probe());
    await g.skillsGenerateDocumentTemplate("templateId-1", probe());
    await h.listCollectionDocuments("collectionId-1", probe());
    await g.skillsListCollectionDocuments("collectionId-1", probe());
    await h.removeCollectionDocument("collectionId-1", "documentId-1");
    await g.skillsRemoveCollectionDocument("collectionId-1", "documentId-1");
    await h.getCollectionStatistics("collectionId-1");
    await g.skillsGetCollectionStatistics("collectionId-1");
    await h.searchCollection("collectionId-1", probe());
    await g.skillsSearchCollection("collectionId-1", probe());
    await h.queryCollection("collectionId-1", probe());
    await g.skillsQueryCollection("collectionId-1", probe());
    await h.searchMultipleCollections(probe());
    await g.skillsSearchMultipleCollections(probe());
    await h.deleteCollection("collectionId-1");
    await g.skillsDeleteCollection("collectionId-1");
    await h.getTask("taskId-1");
    await g.skillsGetTask("taskId-1");
    await h.updateCollection("collectionId-1", probe());
    await g.skillsUpdateCollection("collectionId-1", probe());

    await h.createTask(probe());
    await g.skillsCreateTask(probe());
    await h.updateTask("taskId-1", probe());
    await g.skillsUpdateTask("taskId-1", probe());
    await h.executeTask("taskId-1", probe());
    await g.skillsExecuteTask("taskId-1", probe());
    await h.createExternalTool(probe());
    await g2.skillsCreateExternalTool(probe());
    await h.updateExternalToolAuth("externalToolId-1", probe());
    await g2.skillsUpdateExternalTool("externalToolId-1", { auth: probe() });
    await h.duplicateTask("taskId-1", probe());
    await g.skillsDuplicateTask("taskId-1", probe());
    await h.updateExternalTool("externalToolId-1", probe(), { force: true });
    await g2.skillsUpdateExternalTool("externalToolId-1", probe(), { force: "true" });
    await h.updateExternalTool("externalToolId-1", probe(), { force: false });
    await g2.skillsUpdateExternalTool("externalToolId-1", probe());
    await h.deleteExternalTool("externalToolId-1");
    await g2.skillsDeleteExternalTool("externalToolId-1");
    await h.deleteExternalTool("externalToolId-1", { force: true });
    await g2.skillsDeleteExternalTool("externalToolId-1", { force: "true" });
    await h.initiateClientCredentials("externalToolId-1", "ops");
    await g3.toolConnectionInitiateClientCredentials("externalToolId-1", { name: "ops" });
    await h.initiateClientCredentials("externalToolId-1");
    await g3.toolConnectionInitiateClientCredentials("externalToolId-1");

    expect(hand.sent).toEqual([
      sentAs("GET", "/skills/workflows?probe=1", null),
      sentAs("GET", "/skills/workflows/workflowId-1", null),
      sentAs("GET", "/skills/tasks?probe=1", null),
      sentAs("GET", "/skills/collections?probe=1", null),
      sentAs("GET", "/skills/collections/collectionId-1", null),
      sentAs("GET", "/skills/document-templates?probe=1", null),
      sentAs("GET", "/skills/document-templates/templateId-1", null),
      sentAs("POST", "/skills/document-templates", '{"probe":1}'),
      {
        method: "POST",
        url: "https://example.invalid/api/public/v1/skills/document-templates/templateId-1/upload-file",
        body: null,
        formKeys: ["file"],
        credential: "api-key"
      },
      sentAs("DELETE", "/skills/document-templates/templateId-1", null),
      sentAs("DELETE", "/skills/tasks/taskId-1", null),
      sentAs("POST", "/skills/collections", '{"probe":1}'),
      sentAs("GET", "/skills/external-tools?probe=1", null),
      sentAs("GET", "/skills/external-tools/externalToolId-1", null),
      {
        method: "POST",
        url: "https://example.invalid/api/public/v1/skills/external-tools/externalToolId-1/upload-icon",
        body: null,
        formKeys: ["file"],
        credential: "api-key"
      },
      sentAs("POST", "/skills/external-tools/externalToolId-1/test", '{"probe":1}'),
      sentAs("POST", "/skills/collections/collectionId-1/documents", '{"probe":1}'),
      sentAs("POST", "/skills/document-templates/templateId-1/generate", '{"probe":1}'),
      sentAs("GET", "/skills/collections/collectionId-1/documents?probe=1", null),
      sentAs("DELETE", "/skills/collections/collectionId-1/documents/documentId-1", null),
      sentAs("GET", "/skills/collections/collectionId-1/statistics", null),
      sentAs("POST", "/skills/collections/collectionId-1/search", '{"probe":1}'),
      sentAs("POST", "/skills/collections/collectionId-1/query", '{"probe":1}'),
      sentAs("POST", "/skills/collections/search", '{"probe":1}'),
      sentAs("DELETE", "/skills/collections/collectionId-1", null),
      sentAs("GET", "/skills/tasks/taskId-1", null),
      sentAs("PATCH", "/skills/collections/collectionId-1", '{"probe":1}'),
      sentAs("POST", "/skills/tasks", '{"probe":1}'),
      sentAs("PATCH", "/skills/tasks/taskId-1", '{"probe":1}'),
      sentAs("POST", "/skills/tasks/taskId-1/execute", '{"probe":1}'),
      sentAs("POST", "/skills/external-tools", '{"probe":1}'),
      sentAs("PATCH", "/skills/external-tools/externalToolId-1", '{"auth":{"probe":1}}'),
      sentAs("POST", "/skills/tasks/taskId-1/duplicate", '{"probe":1}'),
      sentAs("PATCH", "/skills/external-tools/externalToolId-1?force=true", '{"probe":1}'),
      sentAs("PATCH", "/skills/external-tools/externalToolId-1", '{"probe":1}'),
      sentAs("DELETE", "/skills/external-tools/externalToolId-1", null),
      sentAs("DELETE", "/skills/external-tools/externalToolId-1?force=true", null),
      sentAs("POST", "/tools/externalToolId-1/initiate-client-credentials?name=ops", null),
      sentAs("POST", "/tools/externalToolId-1/initiate-client-credentials", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("channels: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new ChannelsResourceImpl(hand.http);
    const g = new V1ChannelsImpl(gen.http);

    await h.listConnections();
    await g.channelConnectionList();
    await h.getConnection("connectionId-1");
    await g.channelConnectionGet("connectionId-1");
    await h.searchAvailablePhoneNumbers(probe());
    await g.channelPhoneNumberSearchAvailable(probe());
    await h.buyPhoneNumber(probe());
    await g.channelPhoneNumberBuy(probe());
    await h.listPhoneNumbers(probe());
    await g.channelPhoneNumberList(probe());
    await h.getPhoneNumber("phoneNumberId-1");
    await g.channelPhoneNumberGet("phoneNumberId-1");
    await h.listWhatsAppSenders();
    await g.channelWhatsappSenderList();
    await h.createWhatsAppSender(probe());
    await g.channelWhatsappSenderCreate(probe());
    await h.getWhatsAppSender("senderId-1");
    await g.channelWhatsappSenderGet("senderId-1");
    await h.listWhatsAppTemplates(probe());
    await g.channelWhatsappTemplateList(probe());
    await h.getWhatsAppTemplate("templateId-1");
    await g.channelWhatsappTemplateGet("templateId-1");
    await h.deleteWhatsAppTemplate("templateId-1");
    await g.channelWhatsappTemplateDelete("templateId-1");
    await h.listTemplateApprovals(probe());
    await g.channelWhatsappTemplateApprovalList(probe());
    await h.submitTemplateApproval(probe());
    await g.channelWhatsappTemplateApprovalSubmit(probe());
    await h.testSendWhatsAppTemplate("templateId-1", probe());
    await g.channelWhatsappTemplateTestSend("templateId-1", probe());
    await h.getTestSendStatus("messageSid-1", probe());
    await g.channelWhatsappTemplateTestSendStatus("messageSid-1", probe());
    await h.createWhatsAppTemplate(probe());
    await g.channelWhatsappTemplateCreate(probe());

    await h.getSetupStatus("WHATSAPP");
    await g.channelSetupGet({ type: "WHATSAPP" });
    await h.autoProvision(probe());
    await g.channelSetupAutoProvision(probe());

    expect(hand.sent).toEqual([
      sentAs("GET", "/channels/connections", null),
      sentAs("GET", "/channels/connections/connectionId-1", null),
      sentAs("GET", "/channels/phone-numbers/available?probe=1", null),
      sentAs("POST", "/channels/phone-numbers/buy", '{"probe":1}'),
      sentAs("GET", "/channels/phone-numbers?probe=1", null),
      sentAs("GET", "/channels/phone-numbers/phoneNumberId-1", null),
      sentAs("GET", "/channels/whatsapp-senders", null),
      sentAs("POST", "/channels/whatsapp-senders", '{"probe":1}'),
      sentAs("GET", "/channels/whatsapp-senders/senderId-1", null),
      sentAs("GET", "/channels/whatsapp-templates?probe=1", null),
      sentAs("GET", "/channels/whatsapp-templates/templateId-1", null),
      sentAs("DELETE", "/channels/whatsapp-templates/templateId-1", null),
      sentAs("GET", "/channels/whatsapp-templates/approvals?probe=1", null),
      sentAs("POST", "/channels/whatsapp-templates/approvals", '{"probe":1}'),
      sentAs("POST", "/channels/whatsapp-templates/templateId-1/test-send", '{"probe":1}'),
      sentAs("GET", "/channels/whatsapp-templates/test-send/messageSid-1/status?probe=1", null),
      sentAs("POST", "/channels/whatsapp-templates", '{"probe":1}'),
      sentAs("GET", "/channels/setup?type=WHATSAPP", null),
      sentAs("POST", "/channels/setup", '{"probe":1}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("promptVariants: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new PromptVariantsResourceImpl(hand.http);
    const g = new V1PromptVariantsImpl(gen.http);

    await h.create("agentId-1", probe());
    await g.promptVariantCreate("agentId-1", probe());
    await h.rename("agentId-1", "variantRef-1", probe());
    await g.promptVariantRename("agentId-1", "variantRef-1", probe());
    await h.archive("agentId-1", "variantRef-1");
    await g.promptVariantArchive("agentId-1", "variantRef-1");
    await h.fork("agentId-1", "variantRef-1", probe());
    await g.promptVariantFork("agentId-1", "variantRef-1", probe());
    await h.listVersions("agentId-1", "variantRef-1");
    await g.promptVariantVersionList("agentId-1", "variantRef-1");
    await h.graph("agentId-1");
    await g.promptGraph("agentId-1");
    await h.compare("agentId-1", probe());
    await g.promptCompare("agentId-1", probe());
    await h.saveVersion("agentId-1", "variantRef-1", probe());
    await g.promptVariantSaveVersion("agentId-1", "variantRef-1", probe());

    await h.list("agentId-1", { includeArchived: true });
    await g.promptVariantList("agentId-1", { includeArchived: true });
    await h.list("agentId-1");
    await g.promptVariantList("agentId-1");

    expect(hand.sent).toEqual([
      sentAs("POST", "/agents/agentId-1/prompt-variants", '{"probe":1}'),
      sentAs("PATCH", "/agents/agentId-1/prompt-variants/variantRef-1", '{"probe":1}'),
      sentAs("DELETE", "/agents/agentId-1/prompt-variants/variantRef-1", null),
      sentAs("POST", "/agents/agentId-1/prompt-variants/variantRef-1/fork", '{"probe":1}'),
      sentAs("GET", "/agents/agentId-1/prompt-variants/variantRef-1/versions", null),
      sentAs("GET", "/agents/agentId-1/prompt-graph", null),
      sentAs("GET", "/agents/agentId-1/prompt-compare?probe=1", null),
      sentAs("POST", "/agents/agentId-1/prompt-variants/variantRef-1/versions", '{"probe":1}'),
      sentAs("GET", "/agents/agentId-1/prompt-variants?includeArchived=true", null),
      sentAs("GET", "/agents/agentId-1/prompt-variants", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("toolDiscovery: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new ToolDiscoveryResourceImpl(hand.http);
    const g = new V1ToolDiscoveryImpl(gen.http);

    await h.get("toolId-1", probe());
    await g.toolDiscoveryGet("toolId-1", probe());
    await h.credentials("toolId-1");
    await g.toolDiscoveryCredentials("toolId-1");
    await h.resolveOptions("toolId-1", probe());
    await g.toolDiscoveryResolveOptions("toolId-1", probe());
    await h.skills(probe());
    await g.toolDiscoverySkills(probe());
    await h.test("agentId-1", "toolConfigId-1", probe());
    await g.toolDiscoveryTest("agentId-1", "toolConfigId-1", probe());
    await h.execute("toolId-1", probe());
    await g.toolDiscoveryExecute("toolId-1", probe());

    await h.search(probe());
    await g.toolDiscoverySearch(probe());

    expect(hand.sent).toEqual([
      sentAs("GET", "/tools/toolId-1?probe=1", null),
      sentAs("GET", "/tools/toolId-1/credentials", null),
      sentAs("POST", "/tools/toolId-1/resolve-options", '{"probe":1}'),
      sentAs("GET", "/tools/skills?probe=1", null),
      sentAs("POST", "/agents/agentId-1/tools/toolConfigId-1/test", '{"probe":1}'),
      sentAs("POST", "/tools/toolId-1/execute", '{"probe":1}'),
      sentAs("GET", "/tools/search?probe=1", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("emulator: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new EmulatorResourceImpl(hand.http);
    const g = new V1EmulatorImpl(gen.http);

    await h.createSession("deploymentId-1", probe());
    await g.emulatorCreateSession("deploymentId-1", probe());
    await h.listSessions("deploymentId-1");
    await g.emulatorListSessions("deploymentId-1");
    await h.getSession("deploymentId-1", "sessionId-1");
    await g.emulatorGetSession("deploymentId-1", "sessionId-1");
    await h.sendMessage("deploymentId-1", "sessionId-1", probe());
    await g.emulatorSendMessage("deploymentId-1", "sessionId-1", probe());
    await h.saveScenario(probe());
    await g.emulatorSaveScenario(probe());
    await h.listScenarios(probe());
    await g.emulatorListScenarios(probe());
    await h.getScenario("scenarioId-1");
    await g.emulatorGetScenario("scenarioId-1");
    await h.replayScenario("scenarioId-1", probe());
    await g.emulatorReplayScenario("scenarioId-1", probe());

    // A 204 route resolves to `undefined`, never to the body the transport hands back.
    expect(await h.deleteSession("deploymentId-1", "sessionId-1")).toBeUndefined();
    expect(await g.emulatorDeleteSession("deploymentId-1", "sessionId-1")).toBeUndefined();
    expect(await h.deleteScenario("scenarioId-1")).toBeUndefined();
    expect(await g.emulatorDeleteScenario("scenarioId-1")).toBeUndefined();

    expect(hand.sent).toEqual([
      sentAs("POST", "/emulator/deploymentId-1/sessions", '{"probe":1}'),
      sentAs("GET", "/emulator/deploymentId-1/sessions", null),
      sentAs("GET", "/emulator/deploymentId-1/sessions/sessionId-1", null),
      sentAs("POST", "/emulator/deploymentId-1/sessions/sessionId-1/messages", '{"probe":1}'),
      sentAs("POST", "/emulator/scenarios", '{"probe":1}'),
      sentAs("GET", "/emulator/scenarios?probe=1", null),
      sentAs("GET", "/emulator/scenarios/scenarioId-1", null),
      sentAs("POST", "/emulator/scenarios/scenarioId-1/replay", '{"probe":1}'),
      sentAs("DELETE", "/emulator/deploymentId-1/sessions/sessionId-1", null),
      sentAs("DELETE", "/emulator/scenarios/scenarioId-1", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("workspaces: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new WorkspacesResourceImpl(hand.http);
    const g = new V1WorkspacesImpl(gen.http);

    await h.create(probe());
    await g.workspaceCreate(probe());
    await h.rename("slug-1", probe());
    await g.workspaceRename("slug-1", probe());
    await h.delete("slug-1");
    await g.workspaceDelete("slug-1");
    await h.restore("slug-1", probe());
    await g.workspaceRestore("slug-1", probe());
    await h.revert("slug-1", probe());
    await g.workspaceRevert("slug-1", probe());
    await h.listFiles("slug-1", probe());
    await g.workspaceListFolder("slug-1", probe());
    await h.search("slug-1", probe());
    await g.workspaceSearch("slug-1", probe());

    await h.list({ folderStats: true });
    await g.workspaceList({ include: "folder-stats" });
    await h.list();
    await g.workspaceList();
    await h.getFileUrl("slug-1", "docs/a.md", { workspaceId: "ws-1" });
    await g.workspaceGetFile("slug-1", { path: "docs/a.md", workspaceId: "ws-1" });
    await h.history("slug-1", "docs/a.md");
    await g.workspaceFileHistory("slug-1", { path: "docs/a.md" });
    await h.mintMountCredentials("slug-1");
    await g.workspaceMintMountCredentials("slug-1", {});
    await h.mintMountCredentials("slug-1", { access: "read" });
    await g.workspaceMintMountCredentials("slug-1", { access: "read" });

    expect(hand.sent).toEqual([
      sentAs("POST", "/workspaces", '{"probe":1}'),
      sentAs("PATCH", "/workspaces/slug-1", '{"probe":1}'),
      sentAs("DELETE", "/workspaces/slug-1", null),
      sentAs("POST", "/workspaces/slug-1/restore", '{"probe":1}'),
      sentAs("POST", "/workspaces/slug-1/revert", '{"probe":1}'),
      sentAs("GET", "/workspaces/slug-1/files?probe=1", null),
      sentAs("GET", "/workspaces/slug-1/search?probe=1", null),
      sentAs("GET", "/workspaces?include=folder-stats", null),
      sentAs("GET", "/workspaces", null),
      sentAs("GET", "/workspaces/slug-1/file?path=docs%2Fa.md&workspaceId=ws-1", null),
      sentAs("GET", "/workspaces/slug-1/history?path=docs%2Fa.md", null),
      sentAs("POST", "/workspaces/slug-1/mount-credentials", "{}"),
      sentAs("POST", "/workspaces/slug-1/mount-credentials", '{"access":"read"}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("workspaces.uploadBatch sends each file under `files` and their paths as one JSON field", async () => {
    const forms: FormData[] = [];
    const fetchImpl: typeof globalThis.fetch = async (_input, init) => {
      if (init?.body instanceof FormData) forms.push(init.body);
      return new Response(JSON.stringify({ success: true, data: { results: [] } }), {
        status: 200,
        headers: { "content-type": "application/json" }
      });
    };
    const http = new HttpClient({
      baseUrl: "https://example.invalid",
      apiKey: "k",
      fetch: fetchImpl,
      maxRetries: 0
    });
    const docs = new WorkspacesResourceImpl(http);
    const entries = [
      { path: "a/one.txt", file: new Blob(["1"]), fileName: "one.txt" },
      { path: "b/two.txt", file: new Blob(["2"]), fileName: "two.txt" }
    ];

    await docs.uploadBatch("slug-1", entries, { noClobber: true, workspaceId: "ws-1" });
    await docs.uploadBatch("slug-1", entries, { noClobber: false });

    const [clobberSafe, plain] = forms;
    expect(clobberSafe?.getAll("files")).toHaveLength(2);
    expect(clobberSafe?.get("paths")).toBe('["a/one.txt","b/two.txt"]');
    expect(clobberSafe?.get("noClobber")).toBe("true");
    expect(clobberSafe?.get("workspaceId")).toBe("ws-1");
    // `noClobber: false` and an absent `workspaceId` send no field at all.
    expect(plain?.has("noClobber")).toBe(false);
    expect(plain?.has("workspaceId")).toBe(false);
    expect(plain?.get("paths")).toBe('["a/one.txt","b/two.txt"]');
  });

  // The exports return the body's text, the folder archive the raw `Response`, and the two
  // writes send `{}` when called with no body — each is pinned to the generated call it makes.
  it("exports, the folder archive, createConnection and promote send the generated requests", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});

    const csv = await new AnalyticsResourceImpl(hand.http).exportCsv({ timePeriod: "last_7_days" });
    await new V1AnalyticsImpl(gen.http).analyticsExport({ timePeriod: "last_7_days" });
    const ndjson = await new CueTranscriptsResourceImpl(hand.http).export({
      format: "json",
      limit: 2
    });
    await new V1CueTranscriptsImpl(gen.http).cueTranscriptsExport({ format: "json", limit: 2 });
    await new WorkspacesResourceImpl(hand.http).downloadFolderArchive("slug-1", { path: "docs" });
    await new V1WorkspacesImpl(gen.http).workspaceFolderArchive("slug-1", { path: "docs" });
    await new WorkspacesResourceImpl(hand.http).downloadFolderArchive("slug-1");
    await new V1WorkspacesImpl(gen.http).workspaceFolderArchive("slug-1");
    const hc = new ChannelsResourceImpl(hand.http);
    const gc = new V1ChannelsImpl(gen.http);
    await hc.createConnection();
    await gc.channelConnectionCreate({});
    await hc.createConnection({ region: "ie1" });
    await gc.channelConnectionCreate({ region: "ie1" });
    const hp = new PromptVariantsResourceImpl(hand.http);
    const gp = new V1PromptVariantsImpl(gen.http);
    await hp.promote("agentId-1", "variantRef-1");
    await gp.promptVariantPromote("agentId-1", "variantRef-1", {});
    await hp.promote("agentId-1", "variantRef-1", { publish: true });
    await gp.promptVariantPromote("agentId-1", "variantRef-1", { publish: true });

    // The exports hand back the body as text, untouched.
    expect(csv).toBe('{"success":true,"data":{}}');
    expect(ndjson).toBe(csv);
    expect(hand.sent).toEqual([
      sentAs("GET", "/analytics/export?timePeriod=last_7_days", null),
      sentAs("GET", "/cue/transcripts/export?format=json&limit=2", null),
      sentAs("GET", "/workspaces/slug-1/folder-archive?path=docs", null),
      sentAs("GET", "/workspaces/slug-1/folder-archive", null),
      sentAs("POST", "/channels/connections", "{}"),
      sentAs("POST", "/channels/connections", '{"region":"ie1"}'),
      sentAs("POST", "/agents/agentId-1/prompt-variants/variantRef-1/promote", "{}"),
      sentAs("POST", "/agents/agentId-1/prompt-variants/variantRef-1/promote", '{"publish":true}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("cloudImports: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new CloudImportsResourceImpl(hand.http);
    const g = new V1CloudImportsImpl(gen.http);

    await h.browse("google-drive", probe());
    await g.cloudImportBrowse("google-drive", probe());
    await h.search("google-drive", probe());
    await g.cloudImportSearch("google-drive", probe());
    await h.import("google-drive", probe());
    await g.cloudImportItems("google-drive", probe());

    await h.listProviders();
    await g.cloudImportListProviders();

    expect(hand.sent).toEqual([
      sentAs("GET", "/documents/imports/google-drive/items?probe=1", null),
      sentAs("GET", "/documents/imports/google-drive/search?probe=1", null),
      sentAs("POST", "/documents/imports/google-drive/import", '{"probe":1}'),
      sentAs("GET", "/documents/imports/providers", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("conversations: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new ConversationsResourceImpl(hand.http);
    const g = new V1ConversationsImpl(gen.http);
    const g2 = new V1CallsImpl(gen.http);

    await h.addComment("conversationId-1", probe());
    await g.conversationAddComment("conversationId-1", probe());
    await h.close("conversationId-1");
    await g.conversationClose("conversationId-1");
    await h.getComments("conversationId-1");
    await g.conversationListComments("conversationId-1");
    await h.getMetadata("conversationId-1");
    await g.conversationGetMetadata("conversationId-1");
    await h.markAsRead("conversationId-1");
    await g.conversationMarkAsRead("conversationId-1");
    await h.search(probe());
    await g.conversationSearch(probe());
    await h.sendAgentMessage("conversationId-1", probe());
    await g.conversationSendAgentMessage("conversationId-1", probe());
    await h.sendWhatsappTemplate("conversationId-1", probe());
    await g.conversationSendWhatsappTemplate("conversationId-1", probe());
    await h.getCallRecording("callSid-1");
    await g2.callRecordingGet("callSid-1");
    await h.getAssignedUsers("conversationId-1");
    await g.conversationGetAssignedUsers("conversationId-1");

    await h.list(probe());
    await g.conversationList(probe());
    await h.get("conversationId-1", probe());
    await g.conversationGet("conversationId-1", probe());
    await h.setAssignedUsers("conversationId-1", probe());
    await g.conversationSetAssignedUsers("conversationId-1", probe());
    await h.updateTopic("conversationId-1", probe());
    await g.conversationUpdateTopic("conversationId-1", probe());
    await h.updateMetadata("conversationId-1", probe());
    await g.conversationUpdateMetadata("conversationId-1", probe());
    await h.updateStatuses("conversationId-1", probe());
    await g.conversationUpdateStatuses("conversationId-1", probe());
    await h.getMessages("conversationId-1", probe());
    await g.conversationListMessages("conversationId-1", probe());

    expect(hand.sent).toEqual([
      sentAs("POST", "/conversations/conversationId-1/comments", '{"probe":1}'),
      sentAs("DELETE", "/conversations/conversationId-1", null),
      sentAs("GET", "/conversations/conversationId-1/comments", null),
      sentAs("GET", "/conversations/conversationId-1/metadata", null),
      sentAs("POST", "/conversations/conversationId-1/mark-as-read", null),
      sentAs("GET", "/conversations/search?probe=1", null),
      sentAs("POST", "/conversations/conversationId-1/agent-message", '{"probe":1}'),
      sentAs("POST", "/conversations/conversationId-1/whatsapp-template", '{"probe":1}'),
      sentAs("GET", "/calls/callSid-1/recording", null),
      sentAs("GET", "/conversations/conversationId-1/assigned-users", null),
      sentAs("GET", "/conversations?probe=1", null),
      sentAs("GET", "/conversations/conversationId-1?probe=1", null),
      sentAs("PUT", "/conversations/conversationId-1/assigned-users", '{"probe":1}'),
      sentAs("PATCH", "/conversations/conversationId-1/topic", '{"probe":1}'),
      sentAs("PATCH", "/conversations/conversationId-1/metadata", '{"probe":1}'),
      sentAs("PATCH", "/conversations/conversationId-1/statuses", '{"probe":1}'),
      sentAs("GET", "/conversations/conversationId-1/messages?probe=1", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("chat: every delegated method sends the same request, carrying the session token", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new ChatResource(hand.http);
    const asTok = new V1Api(gen.http).withRequestOptions({ chatSessionToken: "tok" });
    const g = asTok.chat;
    const gd = asTok.deployments;
    const file = new Blob(["z"]);

    await h.stop("deploymentId-1", probe(), { token: "tok" });
    await g.chatStopTurn("deploymentId-1", probe());
    await h.status("deploymentId-1", { token: "tok" });
    await g.chatTurnStatus("deploymentId-1");
    await h.uploadAttachments("deploymentId-1", [{ file, fileName: "f.bin" }], { token: "tok" });
    await g.chatUploadAttachments("deploymentId-1", [{ file, fileName: "f.bin" }]);
    await h.streamRaw("deploymentId-1", probe(), { token: "tok" });
    await g.chatSendMessageStream("deploymentId-1", probe());
    // Only `before` and `limit` travel: a caller's object carrying more sends no more.
    const query = { before: "m-1", limit: 5, extra: "x" };
    await h.history("deploymentId-1", { token: "tok" }, query);
    await g.chatHistoryList("deploymentId-1", { before: "m-1", limit: 5 });
    await h.history("deploymentId-1", { token: "tok" });
    await g.chatHistoryList("deploymentId-1");
    await h.refresh("deploymentId-1", { token: "tok" });
    await gd.deploymentChatSessionRefresh("deploymentId-1");
    // The mint is the one chat route on the ORG KEY, never on a session token.
    await h.createSession("deploymentId-1", probe());
    await new V1DeploymentsImpl(gen.http).deploymentChatSessionCreate("deploymentId-1", probe());

    const asVisitor = (sent: Sent): Sent => ({ ...sent, credential: "chat-session" });
    expect(hand.sent).toEqual([
      asVisitor(sentAs("POST", "/deployments/deploymentId-1/chat/stop", '{"probe":1}')),
      asVisitor(sentAs("GET", "/deployments/deploymentId-1/chat/status", null)),
      {
        method: "POST",
        url: "https://example.invalid/api/public/v1/deployments/deploymentId-1/chat/attachments",
        body: null,
        formKeys: ["files"],
        credential: "chat-session"
      },
      asVisitor(sentAs("POST", "/deployments/deploymentId-1/chat", '{"probe":1}')),
      asVisitor(
        sentAs("GET", "/deployments/deploymentId-1/chat/messages?before=m-1&limit=5", null)
      ),
      asVisitor(sentAs("GET", "/deployments/deploymentId-1/chat/messages", null)),
      asVisitor(sentAs("POST", "/deployments/deploymentId-1/chat-session/refresh", null)),
      sentAs("POST", "/deployments/deploymentId-1/chat-session", '{"probe":1}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("phoneNumbers: the paged list sends the same query and returns the same page", async () => {
    const hand = recordingHttp([{ id: "p" }], { page: 2, limit: 1, total: 3 });
    const gen = recordingHttp([{ id: "p" }], { page: 2, limit: 1, total: 3 });
    const h = new PhoneNumbersResourceImpl(hand.http);
    const g = new V1PhoneNumbersImpl(gen.http);

    const handPage = await h.list({ page: 2, limit: 1 });
    const genPage = await g.phoneNumberList({ page: 2, limit: 1 });

    expect(gen.sent).toEqual(hand.sent);
    expect(hand.sent.map((sent) => [sent.method, sent.url])).toEqual([
      ["GET", "https://example.invalid/api/public/v1/phone-numbers?page=2&limit=1"]
    ]);
    expect(genPage).toEqual(handPage);
    expect(handPage.meta.paging).toBe("has-more");
  });

  it("assets: the upload is multipart on the same URL, under the same field", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const file = new Blob(["x"], { type: "image/png" });

    await new AssetsResourceImpl(hand.http).upload(file, "a.png");
    await new V1AssetsImpl(gen.http).assetUpload(file, "a.png");

    expect(hand.sent).toEqual([
      {
        method: "POST",
        url: "https://example.invalid/api/public/v1/assets",
        body: null,
        formKeys: ["file"],
        credential: "api-key"
      }
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });
});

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
