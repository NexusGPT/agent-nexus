import type { ApiKeyConnection } from "@agent-nexus/sdk";

import { printRecord, printSuccess } from "../../output";

/**
 * What `nexus channel connect-api-key` prints once the connection exists.
 *
 * The id is labelled `apiKeyConnectionId` because that is the field
 * `deployment create` takes it as — and it is NOT a credential id, which
 * `credential list` shows for the same connection. The response carries no
 * secret, so nothing here needs redacting.
 */
export function printCreatedApiKeyConnection(connection: ApiKeyConnection): void {
  printRecord(connection, [
    { key: "id", label: "ID (apiKeyConnectionId)" },
    { key: "service", label: "Service" },
    { key: "name", label: "Name" },
    { key: "status", label: "Status" },
    { key: "apiKeyConnectionId", label: "Parent" },
    { key: "createdAt", label: "Created" }
  ]);
  printSuccess("API key connection created.");
}
