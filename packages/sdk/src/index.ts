// Client
export type { NexusClientOptions } from "./client";
export { NexusClient } from "./client";

// Regions — the deployments a client can target by name, and the one table
// every Nexus client reads them from.
export type { NexusRegion } from "./regions";
export {
  DEFAULT_NEXUS_BASE_URL,
  DEFAULT_NEXUS_REGION,
  isNexusRegion,
  NEXUS_REGION_BASE_URLS,
  NEXUS_REGIONS
} from "./regions";

// Errors
export type { NexusErrorCode, NexusKnownErrorCode } from "./errors";
export {
  isNexusKnownErrorCode,
  NexusApiError,
  NexusAuthenticationError,
  NexusConnectionError,
  NexusError,
  NexusTimeoutError
} from "./errors";
export { NEXUS_ERROR_CODES } from "./v1/error-codes.generated";

// Resources
/**
 * DERIVED, never restated.
 *
 * This was a hand-maintained list of 32 names against the 40 the resources
 * barrel declares, and the 8 it omitted were not private — `CustomersResource`,
 * `MeResource` and six others were reachable through `client.customers` and
 * unnameable by anyone wanting to construct one over a custom transport, write a
 * typed double against it, or `instanceof` it.
 *
 * `export *` cannot drift. It is the same fix, and the same reasoning, as the
 * `export type * from "./types"` at the foot of this file — that one replaced a
 * list of 208 names against 329.
 *
 * What decides membership is now `./resources` itself: a class it exports is
 * public, a class it does not is not. `BaseResource` is the one deliberate
 * exclusion and its header says so.
 */
export * from "./resources";

// The generated v1 client: `client.v1`'s class, and every route's request and
// response types under one namespace — `V1.AnalyticsReportCreateBody`.
export { V1Api } from "./v1/resources.generated";
export type { V1UploadFile } from "./v1/runtime";
export type * as V1 from "./v1/types.generated";
export type { V1RequestOptions } from "./v1/v1-resource";

// HTTP client (for advanced usage)
export type { HttpClientOptions, RequestOptions, RetryNotice, RetryRefusal } from "./http-client";
export { HttpClient, normalizePagingMeta } from "./http-client";

// Route retirement — the `Deprecation` / `Sunset` signal a response carries
// about its own route, exposed so an embedding application can log it, meter it
// or put it in front of a user. Install `onDeprecation` on `HttpClient` or
// `NexusClient`; the SDK writes nothing itself.
//
// The two parsers and the two header names are exported with the record because
// a consumer proxying our responses, or holding its own transport, needs to read
// the same two headers the same two ways — and because the VALUES are two
// different syntaxes, which is the one thing about this signal that surprises
// everyone. See `./deprecation.ts`.
export type { DeprecationNotice } from "./deprecation";
export {
  DEPRECATION_HEADER,
  parseDeprecationHeader,
  parseSunsetHeader,
  readDeprecationNotice,
  SUNSET_HEADER
} from "./deprecation";

// Pagination — the one VALUE in `types/`, and it has to be named here because
// the `export type *` at the foot of this file carries types only. It is the
// list a consumer builds an exhaustive `Record<PagingState, T>` from.
export { PAGING_STATES } from "./types/common";

// The browser door — a chat-only client for a page holding a session token and
// no organization API key. See `./browser-chat.ts` for why `NexusClient` is the
// wrong shape for that case and must stay the wrong shape for it.
export type { BrowserChatClientOptions } from "./browser-chat";
export { createBrowserChatClient } from "./browser-chat";

// Response-contract checking — the seam that lets a caller SEE a payload that
// no longer matches the shape its route publishes. Off unless a reporter is
// installed; see `./response-contract.ts` for why it never alters a payload.
//
// 🔴 THE MANIFEST ITSELF IS NOT HERE, AND ITS ABSENCE IS THE FEATURE.
// `V1_RESPONSE_CONTRACT` is the published shape of every v1 route and is bigger
// than the whole of the rest of this package; exporting it from the main entry
// is what made every consumer ship it, reporter or no reporter. It lives behind
// `@agent-nexus/sdk/v1-response-contract` and is passed in as
// `responseContract`. Adding it to this file re-creates the defect exactly, and
// `the-entry-bundle-carries-no-route-manifest.test.ts` is what refuses that.
export type {
  ContractIssue,
  ContractReport,
  ContractReporter,
  PayloadShape,
  ResponseContractState,
  RouteShape,
  RouteShapeManifest
} from "./response-contract";
export { formatContractReport, MAX_ARRAY_SAMPLE, MAX_ISSUES } from "./response-contract";

// Timeouts — the two deadlines an operation runs under, exported so a caller
// raising `timeout` deliberately can start from the right one rather than
// guessing (and so the CLI's own defaults derive from these rather than restate
// them).
export { DEFAULT_REQUEST_TIMEOUT_MS, LONG_RUNNING_TIMEOUT_MS } from "./timeouts";

// Types
/**
 * DERIVED, never restated.
 *
 * This was a hand-maintained list of the 14 types `./resources/prompt-assistant`
 * declares, and it had already drifted: `AwaitThreadOptions`,
 * `AwaitThreadResult` and `PromptAssistantThreadProgress` were missing for as
 * long as anyone had been adding to it by hand. `awaitThread` is public, so what
 * was impossible was DECLARING a variable to hold what it takes or hands back —
 * the same shape that cost `packages/cli` 15 `as any` casts when the types
 * barrel had a hole, and invisible to every runtime test because an import that
 * does not resolve is a compile error and nothing else.
 *
 * `export type *` cannot drift. It is the same fix, and the same reasoning, as
 * the `export *` over `./resources` above and the `export type * from "./types"`
 * at the foot of this file.
 *
 * What decides membership is now `./resources/prompt-assistant` itself. Measured
 * before converting: its 14 exported types collide with none of the names the
 * `types/` barrel declares, so this statement sitting above
 * `export type * from "./types"` produces no ambiguous re-export.
 *
 * The VALUES below stay named by hand, and have to: `export type *` carries
 * types only, so a type-only export of `PROMPT_ASSISTANT_MAX_WAIT_SECONDS`
 * would ship a root where reading the server's hold cap to size a caller's own
 * abort is a runtime `undefined`. Same reason `PAGING_STATES` is named above.
 */
export type * from "./resources/prompt-assistant";
export {
  isPromptAssistantTerminalStatus,
  PROMPT_ASSISTANT_MAX_WAIT_SECONDS,
  PROMPT_ASSISTANT_TERMINAL_STATUSES
} from "./resources/prompt-assistant";
/**
 * Every public type, re-exported wholesale.
 *
 * This was a hand-maintained list of 208 names against the 329 the `types/`
 * barrel declares. The 121 it omitted were not private — they were the argument
 * and return types of methods this package exports, unnameable by the callers
 * that have to pass them. `packages/cli` carried 15 `as any` casts for exactly
 * that reason.
 *
 * `export type *` cannot drift. See the header on `./types` for the same
 * reasoning one level down.
 */
export type * from "./types";
