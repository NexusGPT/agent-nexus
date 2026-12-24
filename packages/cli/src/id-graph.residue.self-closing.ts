import type { ResidueEntry } from "./id-graph.residue.types";

/**
 * THE SELF-CLOSING HALF OF `id-graph.residue.ts` — params a PRODUCER-side code
 * change resolves, with no edit to either table. The header of that file owns
 * why the residue exists and what reds when a row is missing.
 *
 * ⚠️ THESE ROWS SHOULD BE DELETED WHEN THEY CLOSE. A `producer-unbound` row names
 * a leaf that already exists, already answers, and is already swept — it simply
 * carries no `bindCommand` call, so nothing PROVES it is a read. Land the binding
 * and the derivation resolves the param; the test then reports the row as
 * stale. A `producer-list-unreadable` row closes the same way once its producer
 * prints through a printer `json-shape.scan.ts` can read.
 */
export const SELF_CLOSING_RESIDUE: readonly ResidueEntry[] = [
  {
    leaf: "task usage",
    param: "taskId",
    reason: "producer-unbound",
    because:
      "`task list` serves `/skills/tasks` but reads the console's task list, not the v1 route, " +
      "so it binds no contract and the graph cannot read a task id out of it. Binding `task " +
      "list` to `SkillsListTasks` would make it this leaf's producer."
  },
  {
    leaf: "task collection list",
    param: "taskId",
    reason: "producer-unbound",
    because:
      "Same producer as `task usage`: `task list` reads the console's task list and binds no " +
      "contract, so no bound leaf yields a task id. Binding `task list` to `SkillsListTasks` " +
      "closes this row with the other."
  },
  {
    leaf: "workspace files",
    param: "slug",
    reason: "producer-list-unreadable",
    because:
      "`workspace list` is bound and its rows carry the `slug` this takes, but its `--json` is a " +
      "bare `console.log` of the workspace array, which `json-shape.scan.ts` classifies as no " +
      "shape at all — so where the rows sit is not derivable. Routing it through a printer the " +
      "scan reads would change that command's shipped document, which is its own decision."
  },
  {
    leaf: "role access-requests",
    param: "roleId",
    reason: "producer-unbound",
    because:
      "`role list` is `safe` and already swept, but carries no `bindCommand`, so nothing proves it is a GET."
  },
  {
    leaf: "role boards",
    param: "roleId",
    reason: "producer-unbound",
    because: "Same `role list` binding gap as `role access-requests`."
  },
  {
    leaf: "task-eval session list",
    param: "taskId",
    reason: "producer-unbound",
    because: "`task list` is `safe` and already swept, but carries no `bindCommand`."
  },
  {
    leaf: "custom-model get",
    param: "customModelId",
    reason: "producer-unbound",
    because: "`custom-model list` is `safe` and already swept, but carries no `bindCommand`."
  },
  {
    leaf: "custom-model references",
    param: "customModelId",
    reason: "producer-unbound",
    because: "Same `custom-model list` binding gap as `custom-model get`."
  },
  {
    leaf: "tracks task get",
    param: "taskId",
    reason: "producer-unbound",
    because:
      "`tracks task list` IS bound, and its route is `/tracks/:trackId/tasks` — a route that " +
      "needs a track id of its own, so it is not a collection this graph can start from. A " +
      "flat `GET /tracks/tasks` producer would resolve it."
  }
];
