import type { ToolCredentialsType } from "./credentials";

// ============================================================================
// Connect tool bodies
// ============================================================================

/** Body for connecting a tool via OAuth. */
export interface ConnectToolOAuthBody {
  authType: "oauth";
  /**
   * Ignored. The tool passed to `connect()` decides which sign-in starts; the
   * field stays accepted so callers that still send it keep working.
   */
  service?: string;
}

/** Body for connecting a tool via HTTP API key. */
export interface ConnectToolHttpBody {
  authType: "http";
  apiKey: string;
  name?: string;
}

/** Union body for connecting a tool (OAuth or HTTP). */
export type ConnectToolBody = ConnectToolOAuthBody | ConnectToolHttpBody;

// ============================================================================
// Connect tool responses
// ============================================================================

/** Response when initiating an OAuth connection flow. */
export interface ConnectToolOAuthResponse {
  authorizationUrl: string;
  handshakeId: string;
  expiresAt: string;
}

/** `ToolCredentials.status`, restated from the Postgres enum. */
export type ToolCredentialStatus = "PENDING" | "ACTIVE" | "INACTIVE" | "NEEDS_REAUTH";

/**
 * Response when creating an HTTP credential directly. The Pipedream create
 * (`createPipedreamCredential()`) answers the same shape. A just-created
 * credential's `status` is `"ACTIVE"`.
 */
export interface ConnectToolHttpResponse {
  id: string;
  name: string | null;
  type: ToolCredentialsType;
  status: ToolCredentialStatus;
  createdAt: string;
}

// ============================================================================
// Handshake status
// ============================================================================

/**
 * Stable, machine-readable classification for FAILED/EXPIRED handshakes
 * so SDK consumers can branch on the cause without parsing the
 * human-readable `errorMessage`. Null on PENDING/COMPLETED and on
 * unclassified FAILED outcomes. Mirrors the backend's
 * `HandshakeStatusResponseSchema` (NexusGPT/nexus `packages/types/src/api/public/v1/schemas/tool-connection.schemas.ts`).
 */
export type HandshakeErrorCode =
  "ORG_HAS_NO_MEMBERS" | "PIPEDREAM_TOOL_NOT_IN_MARKETPLACE" | "PIPEDREAM_INVALID_ACCOUNT";

/** Status of an OAuth handshake polling request. */
export interface HandshakeStatusResponse {
  status: "PENDING" | "COMPLETED" | "FAILED" | "EXPIRED";
  connectionId: string | null;
  errorMessage: string | null;
  errorCode: HandshakeErrorCode | null;
  expiresAt: string | null;
}

// ============================================================================
// Create Pipedream credential
// ============================================================================

/** Body for creating a Pipedream credential after OAuth via connect link. */
export interface CreatePipedreamCredentialBody {
  accountId: string;
  name?: string;
}

/** Response when a Pipedream credential is created — the same shape `connect()` answers for an API key. */
export type CreatePipedreamCredentialResponse = ConnectToolHttpResponse;

// ============================================================================
// Delete credential
// ============================================================================

/** Response from `toolConnection.deleteCredential()`. */
export interface DeleteToolCredentialResponse {
  deleted: true;
}
