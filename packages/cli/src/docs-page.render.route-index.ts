import { isDeprecatedV1Route } from "./commands/v1/deprecated-routes";
import type { DocCommand } from "./docs-page.model.types";

/**
 * The body of a ROUTE INDEX page: one table per group, one row per command.
 *
 * A namespace generated from the API contract has a command per route, and each
 * command's `--help` repeats what the API reference already documents. Printing
 * them all made a page of over a megabyte, which also feeds docs search. The page
 * says which command reaches which route; `--help` has the rest.
 *
 * A row whose route is deprecated says so IN the row. This page cites every route
 * it lists, and NexusGPT/nexus `scripts/verify-docs-deprecations.ts` refuses a page
 * that cites a deprecated route in silence — so the disclosure sits beside the
 * citation rather than in a banner a reader of one row never scrolls to.
 */
export function renderRouteIndex(commands: readonly DocCommand[]): string[] {
  const groups = new Map<string, string[]>();
  for (const command of commands) {
    if (command.route === undefined || command.hidden) continue;
    const group = command.path.split(" ").slice(0, -1).join(" ");
    const { method, path } = command.route;
    const status = isDeprecatedV1Route(command.route) ? " · **deprecated**" : "";
    const row = `| \`nexus ${command.path}\` | ${method} | \`/api/public/v1${path}\`${status} |`;
    groups.set(group, [...(groups.get(group) ?? []), row]);
  }
  return [...groups].flatMap(([group, rows]) => [
    `## nexus ${group}`,
    "",
    "| Command | Method | Path |",
    "| --- | --- | --- |",
    ...rows,
    ""
  ]);
}
