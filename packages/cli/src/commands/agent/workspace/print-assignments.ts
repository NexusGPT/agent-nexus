import type { V1 } from "@agent-nexus/sdk";

import { printEnvelope, printTable } from "../../../output";

/**
 * The agent's assignment list, as every one of the three routes returns it.
 *
 * Attach and detach answer with the WHOLE list read back after the write, not
 * with the ids that were sent, so this is what confirms a change — and the
 * response is printed as-is under `--json` rather than narrowed to the array.
 */
export function printAgentWorkspaces(result: V1.AgentWorkspaceListResponse): void {
  printEnvelope(result, () =>
    printTable(result.workspaces, [
      { key: "workspaceId", label: "WORKSPACE ID", width: 36 },
      { key: "slug", label: "SLUG", width: 30 },
      { key: "mode", label: "MODE", width: 10 },
      { key: "isShared", label: "SHARED", width: 6 }
    ])
  );
}
