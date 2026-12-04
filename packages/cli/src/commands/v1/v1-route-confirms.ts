import { carriesDestructiveVerb } from "../../util/destructive-confirmation.verbs";
import type { V1RouteCommand } from "./route-command";

/** The leaf's command path, as the classification and the destructive gate key it. */
export function v1LeafPath(entry: V1RouteCommand): string {
  return `v1 ${entry.domain} ${entry.operation}`;
}

/**
 * WHETHER A `nexus v1` LEAF ASKS BEFORE IT ACTS — the one predicate, read by the
 * registrar that makes the leaf ask and by `destructive-confirmation.sets.ts`,
 * which lists it among the commands that do. One function for both, so the list
 * cannot claim a confirmation the leaf does not make.
 *
 * A generated door is no way around the rule the hand-written commands keep: a
 * leaf whose own words carry a destructive verb — the same
 * `carriesDestructiveVerb` the gate derives its candidates with — or whose route
 * is a `DELETE`, refuses in a script without `--yes`. The `DELETE` arm catches a
 * route the verb list does not name, so its leaf is not a quieter way to delete.
 */
export function confirmsBeforeActing(entry: V1RouteCommand): boolean {
  return entry.method === "DELETE" || carriesDestructiveVerb(v1LeafPath(entry));
}
