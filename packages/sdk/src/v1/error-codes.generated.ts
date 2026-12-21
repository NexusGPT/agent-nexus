// GENERATED FILE — DO NOT EDIT.
// Regenerate with: pnpm --filter @agent-nexus/sdk run gen:v1
//
// The error codes any Public API v1 route can answer with, rendered from
// `V1_ERROR_CODES` in `@nexus/types/public-api-v1`.
// `scripts/v1-sdk.codegen.test.ts` refuses a stale copy.

/**
 * The error codes the API answers with on any route, each with its HTTP status and what it
 * means. A resource may answer with codes of its own that are not listed here.
 */
export const NEXUS_ERROR_CODES = {
  /** 403 — The route returns an organization-wide credential, which an agent's own skill key may not read. Use a key you hold yourself. */
  AGENT_SKILL_KEY_DENIED: { status: 403, meaning: "The route returns an organization-wide credential, which an agent's own skill key may not read. Use a key you hold yourself." },
  /** 401 — The API key is past its expiry date. Create a new one. */
  API_KEY_EXPIRED: { status: 401, meaning: "The API key is past its expiry date. Create a new one." },
  /** 401 — The API key's owner left its organization, so the key stopped working. An organization admin must create a new one. */
  API_KEY_OWNER_NOT_MEMBER: { status: 401, meaning: "The API key's owner left its organization, so the key stopped working. An organization admin must create a new one." },
  /** 401 — A signed-in browser session was sent to a route that takes an API key. */
  API_KEY_REQUIRED: { status: 401, meaning: "A signed-in browser session was sent to a route that takes an API key." },
  /** 400 — The request was refused for the reason in the message. */
  BAD_REQUEST: { status: 400, meaning: "The request was refused for the reason in the message." },
  /** 409 — The request contradicts the resource's current state, such as a duplicate. */
  CONFLICT: { status: 409, meaning: "The request contradicts the resource's current state, such as a duplicate." },
  /** 403 — The caller may not do this, for the reason in the message. */
  FORBIDDEN: { status: 403, meaning: "The caller may not do this, for the reason in the message." },
  /** 403 — The API key lacks the scope this route requires. */
  INSUFFICIENT_SCOPE: { status: 403, meaning: "The API key lacks the scope this route requires." },
  /** 401 — The API key does not exist, is malformed, or was revoked. */
  INVALID_API_KEY: { status: 401, meaning: "The API key does not exist, is malformed, or was revoked." },
  /** 401 — The chat-session token is malformed, expired, or was minted for something else. */
  INVALID_TOKEN: { status: 401, meaning: "The chat-session token is malformed, expired, or was minted for something else." },
  /** 404 — The resource does not exist, or the caller may not see it. */
  NOT_FOUND: { status: 404, meaning: "The resource does not exist, or the caller may not see it." },
  /** 403 — The personal token's owner is not a member of the organization the request named, or it does not exist. */
  NOT_ORG_MEMBER: { status: 403, meaning: "The personal token's owner is not a member of the organization the request named, or it does not exist." },
  /** 403 — The API key has no scopes at all. Create a new key with the scopes it needs. */
  NO_SCOPES: { status: 403, meaning: "The API key has no scopes at all. Create a new key with the scopes it needs." },
  /** 400 — The route is not served at the requested API version. `details.servedAt` lists the versions that serve it. */
  OPERATION_NOT_IN_API_VERSION: { status: 400, meaning: "The route is not served at the requested API version. `details.servedAt` lists the versions that serve it." },
  /** 403 — A personal token called an organization's route without naming one. Send the `organization-id` header. */
  ORGANIZATION_REQUIRED: { status: 403, meaning: "A personal token called an organization's route without naming one. Send the `organization-id` header." },
  /** 403 — The API key belongs to one organization and the request named another. Use a personal token, or drop the `organization-id` header. */
  ORG_SCOPED_KEY_ORG_MISMATCH: { status: 403, meaning: "The API key belongs to one organization and the request named another. Use a personal token, or drop the `organization-id` header." },
  /** 503 — The server is momentarily busy. The same request can succeed shortly after. */
  SERVICE_UNAVAILABLE: { status: 503, meaning: "The server is momentarily busy. The same request can succeed shortly after." },
  /** 401 — The request carried no credential this route accepts. Send an API key. */
  UNAUTHORIZED: { status: 401, meaning: "The request carried no credential this route accepts. Send an API key." },
  /** 400 — No such API version. `details.knownVersions` lists the ones that exist. */
  UNKNOWN_API_VERSION: { status: 400, meaning: "No such API version. `details.knownVersions` lists the ones that exist." },
  /** 403 — The caller's organization role is not one the API recognises. An organization admin must check the membership. */
  UNRECOGNISED_ORG_ROLE: { status: 403, meaning: "The caller's organization role is not one the API recognises. An organization admin must check the membership." },
  /** 400 — The request does not match the route's schema. The message names what is wrong. */
  VALIDATION_ERROR: { status: 400, meaning: "The request does not match the route's schema. The message names what is wrong." }
} as const;
