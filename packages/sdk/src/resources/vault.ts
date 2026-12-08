import type {
  DeleteVaultSecretResponse,
  ListVaultProvidersResponse,
  ListVaultSecretsResponse,
  SetVaultSecretBody,
  VaultSecretMetadata
} from "../types/vault";
import { BaseResource } from "./base-resource";

/**
 * VAULT — the organization's own provider keys. Accessed via `client.vault`.
 *
 * ## 🔴 WRITE-ONLY FOR VALUES
 *
 * `setSecret()` is the only method a secret value travels through, and it
 * travels one way. Every response in this resource is metadata: which provider,
 * from where, since when. No method reads a stored value back, whole or masked,
 * to any scope.
 *
 * ## 🔴 A WRITE CHANGES WHOSE ACCOUNT THE ORGANIZATION RUNS ON
 *
 * A provider key is not a setting of one agent. Storing one moves everything in
 * the organization that uses that provider onto the new key from the next call
 * on, and its usage is billed to that key's account; deleting one stops all of
 * it at once. That is what holding the `vault:write` scope means, and it is why
 * the vault has its own scopes rather than borrowing `credentials:*`.
 *
 * ## `provider` is a catalog id
 *
 * It comes from `listProviders()`. An organization holds at most one secret per
 * provider. Providers connected through their own flow (OAuth, webhooks) are
 * not listed and cannot be written here.
 *
 * ## A key Nexus lends is never touched
 *
 * A stored secret whose `source` is `"pool"` is one Nexus lends the
 * organization. `setSecret()` and `deleteSecret()` both refuse it with 409
 * `VAULT_SECRET_POOL_MANAGED`, because overwriting it would silently move the
 * organization's traffic onto another account.
 */
export class VaultResource extends BaseResource {
  /**
   * List the providers a secret can be stored for, and the field names each
   * one's secret takes.
   *
   * Requires the `vault:read` scope.
   *
   * @returns The configurable providers. The catalog is the same for every
   *   organization; it says nothing about what this one has stored.
   */
  async listProviders(): Promise<ListVaultProvidersResponse> {
    return this.http.request<ListVaultProvidersResponse>("GET", `/vault/providers`);
  }

  /**
   * List what the organization has stored.
   *
   * Requires the `vault:read` scope.
   *
   * @returns Metadata only: provider, category, source, label and dates. Never
   *   a stored value.
   */
  async listSecrets(): Promise<ListVaultSecretsResponse> {
    return this.http.request<ListVaultSecretsResponse>("GET", `/vault/secrets`);
  }

  /**
   * Store the organization's own key for a provider, or replace the one it
   * stored before.
   *
   * Requires the `vault:write` scope.
   *
   * ⚠️ THIS REPLACES A PROVIDER CREDENTIAL FOR THE WHOLE ORGANIZATION.
   * `body.secrets` is the WHOLE secret: a replace keeps no field of the previous
   * one. It must carry the provider's `requiredSecrets` and nothing outside its
   * `requiredSecrets` and `optionalSecrets`.
   *
   * @param provider - Provider id from `listProviders()`, e.g. `"runway"`.
   * @param body - The secret's fields, and an optional label.
   * @returns The stored secret's metadata. The response never contains the
   *   secret: nothing you sent in `body.secrets` is echoed back.
   * @throws {NexusApiError} 400 `VALIDATION_ERROR`,
   *   `VAULT_PROVIDER_NOT_CONFIGURABLE`, `VAULT_MISSING_REQUIRED_FIELD`,
   *   `VAULT_UNKNOWN_SECRET_FIELD` or `VAULT_INVALID_SECRET_FIELD`; 409
   *   `VAULT_SECRET_POOL_MANAGED`. See `VaultErrorCode`.
   */
  async setSecret(provider: string, body: SetVaultSecretBody): Promise<VaultSecretMetadata> {
    return this.http.request<VaultSecretMetadata>(
      "PUT",
      `/vault/secrets/${encodeURIComponent(provider)}`,
      { body }
    );
  }

  /**
   * Delete the organization's own key for a provider.
   *
   * Requires the `vault:write` scope.
   *
   * ⚠️ EVERYTHING THAT USES THE PROVIDER STOPS WORKING AT ONCE, for the whole
   * organization, until a key is stored again.
   *
   * @param provider - Provider id from `listProviders()`.
   * @returns The provider whose secret was deleted. The response never contains
   *   the secret.
   * @throws {NexusApiError} 400 `VAULT_PROVIDER_NOT_CONFIGURABLE`; 404
   *   `VAULT_SECRET_NOT_FOUND` when nothing is stored for the provider; 409
   *   `VAULT_SECRET_POOL_MANAGED`.
   */
  async deleteSecret(provider: string): Promise<DeleteVaultSecretResponse> {
    return this.http.request<DeleteVaultSecretResponse>(
      "DELETE",
      `/vault/secrets/${encodeURIComponent(provider)}`
    );
  }
}
