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
import { ChatResource } from "../resources/chat";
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
import { type DocsResource, DocsResource as DocsResourceImpl } from "../resources/docs";
import {
  type DocumentTemplateFoldersResource,
  DocumentTemplateFoldersResource as DocumentTemplateFoldersResourceImpl
} from "../resources/document-template-folders";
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
import { type ScoresResource, ScoresResource as ScoresResourceImpl } from "../resources/scores";
import {
  type SkillFoldersResource,
  SkillFoldersResource as SkillFoldersResourceImpl
} from "../resources/skill-folders";
import { type TicketsResource, TicketsResource as TicketsResourceImpl } from "../resources/tickets";
import {
  type ToolConnectionResource,
  ToolConnectionResource as ToolConnectionResourceImpl
} from "../resources/tool-connection";
import { type TracingResource, TracingResource as TracingResourceImpl } from "../resources/tracing";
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
  type V1Docs,
  V1Docs as V1DocsImpl,
  type V1DocumentTemplateFolders,
  V1DocumentTemplateFolders as V1DocumentTemplateFoldersImpl,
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
  type V1Scores,
  V1Scores as V1ScoresImpl,
  type V1SkillFolders,
  V1SkillFolders as V1SkillFoldersImpl,
  type V1Tickets,
  V1Tickets as V1TicketsImpl,
  type V1ToolConnection,
  V1ToolConnection as V1ToolConnectionImpl,
  type V1Tracing,
  V1Tracing as V1TracingImpl,
  type V1UserGroups,
  V1UserGroups as V1UserGroupsImpl,
  type V1Vault,
  V1Vault as V1VaultImpl,
  type V1WorkflowExecutions,
  V1WorkflowExecutions as V1WorkflowExecutionsImpl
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
 * | `htmlMessageTemplates` | reads, delete, render and fill — `create`/`update` stay hand-written |
 * | `agentCollections`, `avatars`, `apiKeyConnections`, `docs` | small reads and writes |
 * | `cueTranscripts` | a paged list and a read — `export` stays hand-written (raw CSV) |
 * | `versions` | a paged list, CRUD, restore and publish |
 * | `credentials` | a paged list, connect, status, CRUD — `waitForConnection` composes them |
 * | `tracing` | paged lists, reads, analytics with an array query, exports |
 * | `agentTools` | reads, delete, attachCollection — `create`/`update` stay hand-written |
 * | `agentSkills` | reads, update, delete, the ZIP upload — `create` stays hand-written |
 * | `analytics` | `query` — the overview, feedback and structured reads stay hand-written |
 * | `agents` | a list, CRUD, duplicate — the picture upload and generation stay hand-written |
 * | `mcpServers`, `permissions`, `vault`, `toolConnection` | small reads and writes |
 * | `promptAssistant` | chat and threads — `awaitThread` composes them |
 * | `workflowExecutions` | lists, reads, retry, cancel, polls, export — `diagnose` composes them |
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
  >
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
  Expect<Equals<AnalyticsResource["query"], V1Analytics["analyticsQuery"]>>
];

// ─── agents, mcpServers, permissions, promptAssistant, toolConnection, vault,
// workflowExecutions ─────────────────────────────────────────────────────────

export type AgentsParity = [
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

    expect(hand.sent).toEqual([
      sentAs("GET", "/html-message-templates?search=s&limit=2", null),
      sentAs("GET", "/html-message-templates/t-1", null),
      sentAs("DELETE", "/html-message-templates/t-1", null),
      sentAs("POST", "/html-message-templates/t-1/render", '{"data":{"a":1}}'),
      sentAs("POST", "/html-message-templates/t-1/fill", '{"context":"c"}')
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
      sentAs("DELETE", "/agents/a-1/tools/t-1", null),
      sentAs("POST", "/agents/a-1/tools/attach-collection", '{"collectionId":"c-1"}'),
      sentAs("GET", "/agents/a-1/skills", null),
      sentAs("GET", "/agents/a-1/skills/s-1", null),
      sentAs("PATCH", "/agents/a-1/skills/s-1", '{"name":"n"}'),
      sentAs("DELETE", "/agents/a-1/skills/s-1", null),
      upload,
      sentAs("GET", "/agents/a-1/skills/s-1/download", null),
      sentAs("POST", "/analytics/query", '{"query":"q"}')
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
