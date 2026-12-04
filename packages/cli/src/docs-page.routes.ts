import { Command } from "commander";

import { indexCommandTree } from "./command-tree-index";
import { isRouteIndex, type V1RouteMark, v1RouteMarkOf } from "./commands/v1/route-registry";
import { registerNamespaces } from "./root-namespace-registrars";

export interface DocRoutes {
  /** Command path → the API route a generated command calls. */
  readonly routeByPath: ReadonlyMap<string, V1RouteMark>;
  /** Namespaces whose page is an index of routes. */
  readonly routeIndexes: ReadonlySet<string>;
}

/**
 * The route facts the docs need, read off the live commands. Here rather than on
 * `CommandNode`, which holds only what commander itself knows.
 */
export function routesByPath(): DocRoutes {
  const program = new Command().name("nexus").exitOverride();
  registerNamespaces(program);
  const routeByPath = new Map<string, V1RouteMark>();
  const routeIndexes = new Set<string>();
  for (const [path, command] of indexCommandTree(program)) {
    const mark = v1RouteMarkOf(command);
    if (mark !== undefined) routeByPath.set(path, mark);
    if (isRouteIndex(command)) routeIndexes.add(path);
  }
  return { routeByPath, routeIndexes };
}
