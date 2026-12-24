import type { V1 } from "@agent-nexus/sdk";

import type { Column } from "../../../output";

// Annotated, not inferred: a bare literal widens `key` to `string` and the column keys stop
// being checked against the row.
/** The table every `nexus task collection` leaf prints: the task's collections. */
export const TASK_COLLECTION_COLUMNS: readonly Column<
  V1.SkillsListTaskCollectionsResponse[number]
>[] = [
  { key: "id", label: "COLLECTION ID", width: 36 },
  { key: "name", label: "NAME", width: 30 },
  { key: "documentCount", label: "DOCS", width: 6 }
];
