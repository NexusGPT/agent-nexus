import type { VaultSecretMetadata } from "@agent-nexus/sdk";

/**
 * The six fields of a stored secret this CLI will print, and nothing else.
 *
 * 🔴 AN ALLOW-LIST ON THE CLIENT, ON PURPOSE, ALTHOUGH THE SERVER ALREADY HAS
 * ONE. The API's vault responses are metadata by contract. `printRecord` and a
 * `--json` document, though, print EVERY key of whatever object they are
 * handed, so on their own they would faithfully print a field a future server
 * regression added. Copying the six named fields means the worst a wrong
 * response can do here is print less. A new metadata field therefore has to be
 * added to this function before it shows, which is the cost, and it is the
 * right way round for the one surface whose neighbouring data is a credential.
 */
export function printableVaultMetadata(secret: VaultSecretMetadata): VaultSecretMetadata {
  return {
    provider: secret.provider,
    category: secret.category,
    source: secret.source,
    label: secret.label,
    createdAt: secret.createdAt,
    updatedAt: secret.updatedAt
  };
}
