import { describe, expect, it } from "vitest";

import { HttpClient } from "../http-client";
import {
  type AccessCardsResource,
  AccessCardsResource as AccessCardsResourceImpl
} from "../resources/access-cards";
import { type AssetsResource, AssetsResource as AssetsResourceImpl } from "../resources/assets";
import { ChatResource } from "../resources/chat";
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
import { type MeResource, MeResource as MeResourceImpl } from "../resources/me";
import { type ModelsResource, ModelsResource as ModelsResourceImpl } from "../resources/models";
import {
  type PhoneNumbersResource,
  PhoneNumbersResource as PhoneNumbersResourceImpl
} from "../resources/phone-numbers";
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
  type UserGroupsResource,
  UserGroupsResource as UserGroupsResourceImpl
} from "../resources/user-groups";
import type { Equals, Expect } from "../v1-contract-equality";
import {
  type V1AccessCards,
  V1AccessCards as V1AccessCardsImpl,
  type V1AgentFolders,
  V1AgentFolders as V1AgentFoldersImpl,
  V1Api,
  type V1Assets,
  V1Assets as V1AssetsImpl,
  type V1Customers,
  V1Customers as V1CustomersImpl,
  type V1CustomModels,
  V1CustomModels as V1CustomModelsImpl,
  type V1DeploymentFolders,
  V1DeploymentFolders as V1DeploymentFoldersImpl,
  type V1DocumentTemplateFolders,
  V1DocumentTemplateFolders as V1DocumentTemplateFoldersImpl,
  type V1GoldenConversations,
  V1GoldenConversations as V1GoldenConversationsImpl,
  type V1HtmlMessageTemplates,
  V1HtmlMessageTemplates as V1HtmlMessageTemplatesImpl,
  type V1KnownIssues,
  V1KnownIssues as V1KnownIssuesImpl,
  type V1Me,
  V1Me as V1MeImpl,
  type V1Models,
  V1Models as V1ModelsImpl,
  type V1PhoneNumbers,
  V1PhoneNumbers as V1PhoneNumbersImpl,
  type V1PromptEvalRuns,
  V1PromptEvalRuns as V1PromptEvalRunsImpl,
  type V1Scores,
  V1Scores as V1ScoresImpl,
  type V1SkillFolders,
  V1SkillFolders as V1SkillFoldersImpl,
  type V1Tickets,
  V1Tickets as V1TicketsImpl,
  type V1UserGroups,
  V1UserGroups as V1UserGroupsImpl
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
