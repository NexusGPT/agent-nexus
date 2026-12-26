import type { DeploymentType } from "./deployments";
import type { ToolCredentialStatus } from "./tool-connection";

// ============================================================================
// Credential types
// ============================================================================

export type CredentialSource = "oauth_connection" | "api_key_connection" | "tool_credential";
export type CredentialStatus = "CONNECTED" | "EXPIRING_SOON" | "NEEDS_REAUTH" | "DISCONNECTED";
/** Who may use a credential: anyone the organization's permissions allow, or its owner only. */
export type CredentialSharing = "SHARED" | "PERSONAL";
export type CredentialSortField = "name" | "service" | "status" | "createdAt";

// ============================================================================
// Response types
// ============================================================================

export interface CredentialLinkedDeployment {
  id: string;
  name: string;
  type: DeploymentType;
}

export interface CredentialCreator {
  id: string;
  firstName: string | null;
  lastName: string | null;
}

export interface Credential {
  id: string;
  source: CredentialSource;
  service: string;
  name: string | null;
  description: string | null;
  accountIdentifier: string | null;
  status: CredentialStatus;
  failureReason: string | null;
  sharing: CredentialSharing;
  createdAt: string;
  updatedAt: string | null;
  lastUsedAt: string | null;
  linkedDeployments: CredentialLinkedDeployment[];
  createdBy: CredentialCreator | null;
  serviceImageUrl?: string | null;
  /**
   * The external tool this credential is scoped to, or null for the
   * organization-wide sources (`oauth_connection`, `api_key_connection`).
   *
   * `service` is a display label and two tools can share one, so it cannot
   * answer "is THIS tool connected" — this can. It is the id
   * `tools.credentials(toolId)` takes.
   */
  toolId?: string | null;
  /**
   * The OAuth connection this credential wraps, or null for every other source.
   *
   * 🔴 THIS IS NOT `id`. `id` identifies the credential; this identifies the
   * OAuth connection behind it, and the OAuth-scoped routes take the latter —
   * `client.cloudImports.browse`, `client.cloudImports.search` and
   * `client.cloudImports.import` each take a `connectionId` resolved as an OAuth
   * connection id. Both values are UUIDs, so passing the wrong one is accepted
   * by the type system and refused by the server as an invalid credential.
   *
   * Use it when the connection was made outside your own API calls — in the app
   * UI, or by a call whose handshake id you no longer hold. The handshake
   * status poll publishes the id only while you still have that handshake id.
   *
   * ⚠️ Deliberately not named `connectionId`: the handshake status response's
   * `connectionId` is polymorphic — an OAuth connection id for a built-in
   * provider, a tool-credential id for a Pipedream one — and both are UUIDs.
   * This field is one entity's id or null.
   */
  oauthConnectionId?: string | null;
  /**
   * The app slug (`slack`, `google_sheets`) of the external tool a `tool_credential` is scoped
   * to, or null for every other source and for a tool with no slug. Match an app's credentials
   * on this and not on `service`, which is a label. `credentials.connect` takes the same value
   * as its `service`.
   */
  appSlug?: string | null;
}

// ============================================================================
// Request bodies
// ============================================================================

export interface UpdateCredentialBody {
  name?: string;
  description?: string | null;
}

// ============================================================================
// Query params
// ============================================================================

export interface ListCredentialsParams {
  page?: number;
  limit?: number;
  source?: CredentialSource;
  service?: string;
  status?: CredentialStatus;
  search?: string;
  /** Only the credentials scoped to this external tool. */
  toolId?: string;
  sortBy?: CredentialSortField;
  sortOrder?: "asc" | "desc";
}

// ============================================================================
// Delete response
// ============================================================================

/**
 * Why Nexus still holds access at the provider after the credential was deleted:
 * the account is still connected elsewhere in Nexus, the connection named no provider
 * account so none of that could be checked, the provider offers no way for an
 * app to end its own access, Nexus holds no token the provider would accept, or this
 * deployment does not reach the provider.
 */
export type ProviderAccessKeptReason =
  | "account-connected-elsewhere"
  | "account-unidentified"
  | "provider-offers-no-revocation"
  | "no-usable-token"
  | "provider-not-offered";

/**
 * What deleting a credential did to Nexus's access at the provider. `kept` is not a
 * failure — the credential IS deleted — and names the page where the account holder can
 * remove the access themselves.
 */
export type ProviderAccess =
  | { status: "revoked" }
  | {
      status: "kept";
      reason: ProviderAccessKeptReason;
      message: string;
      manageAccessUrl: string;
    };

export interface DeleteCredentialResponse {
  deleted: true;
  /** `null` for a credential holding no OAuth grant of Nexus's. */
  providerAccess: ProviderAccess | null;
}

// ============================================================================
// Connect an external app — standalone (no workflow, no agent, no node)
// ============================================================================

/**
 * OAuth arm of `POST /public/v1/credentials/connect`.
 *
 * `service` is the account to authorize — a built-in OAuth service name
 * (`GMAIL`, `GOOGLE_SHEETS`, `NOTION`, …) or a Pipedream app slug
 * (`google_sheets`). It is NOT a tool id, and no tool id is needed: the
 * tool-scoped route's OAuth branch never reads the one it demands.
 */
export interface ConnectCredentialOAuthBody {
  authType: "oauth";
  service: string;
}

/**
 * API-key arm of `POST /public/v1/credentials/connect`.
 *
 * `toolId` IS required here, unlike the OAuth arm: the key is stored against
 * that tool's auth block. Resolve it with `client.tools.search()`.
 *
 * The tool-scoped route spells this same branch `authType: "http"`, after the
 * `user_http` auth block it writes. Same mechanism, clearer word.
 */
export interface ConnectCredentialApiKeyBody {
  authType: "api_key";
  toolId: string;
  apiKey: string;
  name?: string;
}

export type ConnectCredentialBody = ConnectCredentialOAuthBody | ConnectCredentialApiKeyBody;

/** Nothing is connected yet — open `authorizationUrl`, then poll `connectStatus`. */
export interface ConnectCredentialOAuthResult {
  authType: "oauth";
  authorizationUrl: string;
  handshakeId: string;
  expiresAt: string;
}

/** `ToolCredentials.type`, restated from the Postgres enum. */
export type ToolCredentialsType =
  | "oauth"
  | "user_oauth"
  | "service_http"
  | "user_http"
  | "none"
  | "pipedream";

/**
 * The credential exists as of this response.
 *
 * 🚨 TWO IDS. `credentialId` is the unified inventory id — the one
 * `credentials.get/update/delete` and `credentials.cards.listByCredential`
 * take. `toolCredentialId` is the tool-scoped id that `tools.credentials()`
 * lists and `toolConnection.deleteCredential()` takes. Both are UUIDs and
 * neither namespace accepts the other's.
 *
 * `credentialId` is `null` only for a tool-credential row that carries no
 * unified `Credential` row.
 */
export interface ConnectCredentialApiKeyResult {
  authType: "api_key";
  credentialId: string | null;
  toolCredentialId: string;
  name: string | null;
  type: ToolCredentialsType;
  /** A just-created credential is `"ACTIVE"`. */
  status: ToolCredentialStatus;
  createdAt: string;
}

export type ConnectCredentialResult = ConnectCredentialOAuthResult | ConnectCredentialApiKeyResult;
