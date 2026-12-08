/**
 * VAULT — the provider credentials an organization brings itself: its own model
 * keys, and the Runway and LiveKit keys the live video avatar runs on.
 *
 * ## 🔴 WRITE-ONLY FOR VALUES
 *
 * A secret goes in through {@link SetVaultSecretBody} and never comes back out,
 * whole or masked. No type below that describes a RESPONSE has a field that can
 * hold a secret value: reads and writes alike answer with
 * {@link VaultSecretMetadata}. Keep your own copy of anything you store.
 *
 * ## One secret per provider
 *
 * `provider` is a catalog id from `client.vault.listProviders()`, not a row id.
 * An organization holds at most one secret per provider, and a write replaces
 * the whole of it.
 */

/** Provider grouping. */
export type VaultCategory = "ai_model" | "browser_automation" | "oauth" | "webhook" | "custom";

/**
 * Where a stored secret came from. `pool`: a key Nexus lends the organization,
 * which no route here replaces or deletes. `byok`: one the organization brought.
 */
export type VaultSecretSource = "pool" | "byok";

/** One provider a secret can be stored for, and the field names its secret takes. */
export interface VaultProvider {
  /** The `provider` the secret methods take. */
  id: string;
  category: VaultCategory;
  displayName: string;
  /** Field names `secrets` must carry. */
  requiredSecrets: string[];
  /** Field names `secrets` may carry as well. No other name is accepted. */
  optionalSecrets: string[];
  description: string | null;
  docsUrl: string | null;
}

/** Response from `client.vault.listProviders()`. */
export interface ListVaultProvidersResponse {
  providers: VaultProvider[];
}

/** What is known about a stored secret. Never the secret. */
export interface VaultSecretMetadata {
  provider: string;
  category: VaultCategory;
  source: VaultSecretSource;
  /** The operator's own name for it, or `null`. */
  label: string | null;
  /** ISO 8601 creation timestamp. */
  createdAt: string;
  /** ISO 8601 last-updated timestamp. */
  updatedAt: string;
}

/** Response from `client.vault.listSecrets()`. */
export interface ListVaultSecretsResponse {
  secrets: VaultSecretMetadata[];
}

/**
 * Request body for `client.vault.setSecret()`.
 *
 * `secrets` is the WHOLE secret: a replace stores exactly these fields and
 * keeps none of the previous ones. Which names it must and may carry is the
 * provider's `requiredSecrets` and `optionalSecrets`.
 */
export interface SetVaultSecretBody {
  /** Field name to value, e.g. `{ apiKey: "…" }`. Each value is at most 10 000 characters. */
  secrets: Record<string, string>;
  /** A name for your own use, at most 200 characters. Omitted on a replace, the stored label is kept. */
  label?: string;
}

/** Response from `client.vault.deleteSecret()`. */
export interface DeleteVaultSecretResponse {
  provider: string;
  deleted: true;
}

/**
 * `NexusApiError.code` of every refusal the two vault write methods answer
 * themselves. A body that fails its schema is the ordinary `VALIDATION_ERROR`.
 *
 * - `VAULT_PROVIDER_NOT_CONFIGURABLE` (400): the provider is unknown, or is
 *   connected through its own flow (OAuth, webhook).
 * - `VAULT_MISSING_REQUIRED_FIELD` (400): `secrets` lacks a required field, or
 *   carries it blank.
 * - `VAULT_UNKNOWN_SECRET_FIELD` (400): `secrets` carries a field the provider
 *   does not take.
 * - `VAULT_INVALID_SECRET_FIELD` (400): a field's value cannot be used, such as
 *   a LiveKit `url` that is not `wss://`.
 * - `VAULT_SECRET_POOL_MANAGED` (409): the stored secret is a key Nexus lends.
 * - `VAULT_SECRET_NOT_FOUND` (404): nothing is stored for the provider.
 */
export type VaultErrorCode =
  | "VAULT_PROVIDER_NOT_CONFIGURABLE"
  | "VAULT_MISSING_REQUIRED_FIELD"
  | "VAULT_UNKNOWN_SECRET_FIELD"
  | "VAULT_INVALID_SECRET_FIELD"
  | "VAULT_SECRET_POOL_MANAGED"
  | "VAULT_SECRET_NOT_FOUND";
