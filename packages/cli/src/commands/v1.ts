import type { Command } from "commander";

import { deprecatedV1DomainHelp, isDeprecatedV1Route } from "./v1/deprecated-routes";
import { V1_ROUTE_COMMANDS } from "./v1/generated/index.generated";
import { v1DomainInScope } from "./v1/leaf-scope";
import { registerV1Route } from "./v1/register-v1-route";
import { markRouteIndex } from "./v1/route-registry";

/**
 * `nexus v1` — THE COMPLETE PUBLIC API v1 SURFACE, ONE COMMAND PER ROUTE.
 *
 * Generated, not written: `scripts/generate-v1-commands.ts` emits one entry per
 * route of the v1 contract, from the same plan that generates the SDK's
 * `client.v1`, and each leaf sends the request that `client.v1` method sends,
 * with the method named under `satisfies keyof V1Api` so a rename reds the CLI's
 * typecheck. So the tree mirrors the SDK one to one — `nexus v1 <domain>
 * <operation>` is `client.v1.<domain>.<method>` — and a route added to the
 * contract is a command after one regeneration, with nothing hand-written to
 * forget. `scripts/v1-commands/route-model.ts` says why the request goes through
 * the raw HTTP client rather than the typed method.
 *
 * The hand-written namespaces stay, and they are where to look first: they add
 * behaviour a contract cannot carry — follow modes, tables, interactive flows,
 * flags shaped for a person. This namespace is the place where nothing is
 * missing. The two never collide: the generator owns `v1` outright and every
 * other top-level name is hand-written.
 *
 * `v1-routes-reach-the-cli.test.ts` is the gate: it builds the real tree and
 * fails on any contract route no registered leaf calls.
 */
export function registerV1Commands(program: Command): void {
  const v1 = program
    .command("v1")
    .description("Every Public API v1 route as a command, generated from the contract")
    .addHelpText(
      "after",
      `
This namespace is the COMPLETE, contract-generated surface: one command per
Public API v1 route, grouped by contract file, each sending the request the
matching client.v1 method of @agent-nexus/sdk sends. Output is always the JSON
the route answers, as { data, meta? }.

Arguments follow the route: path parameters are positional, query parameters are
flags, --body takes JSON, a .json file path or '-' for stdin, and --file uploads.
Add --help to any command for its flags, an example and its notes.

The chat visitor routes take a chat-session token instead of your API key, read
from NEXUS_CHAT_SESSION_TOKEN.

The hand-written commands (nexus agent, nexus workflow, ...) cover the same
routes with friendlier flags, tables and follow modes — prefer them when they
exist. Reach for this namespace when they do not, or when you want the route
exactly as the contract defines it.

Examples:
  $ nexus v1 analytics-reports list
  $ nexus v1 analytics-reports get 11111111-1111-4111-8111-111111111111
  $ nexus v1 analytics-reports create --body ./report.json`
    );

  markRouteIndex(v1);

  // A group's screen lists every leaf with its route, so it cites a deprecated
  // route whenever one of its leaves does — and has to say so itself.
  const routesPerDomain = new Map<string, { total: number; deprecated: number }>();
  for (const entry of V1_ROUTE_COMMANDS) {
    const tally = routesPerDomain.get(entry.domain) ?? { total: 0, deprecated: 0 };
    tally.total += 1;
    if (isDeprecatedV1Route(entry)) tally.deprecated += 1;
    routesPerDomain.set(entry.domain, tally);
  }

  const groups = new Map<string, Command>();
  for (const entry of V1_ROUTE_COMMANDS) {
    let group = groups.get(entry.domain);
    if (group === undefined) {
      group = v1
        .command(entry.domain)
        .description(`Routes from the v1 contract's ${entry.domain} file`);
      const tally = routesPerDomain.get(entry.domain);
      if (tally !== undefined && tally.deprecated > 0) {
        group.addHelpText("before", deprecatedV1DomainHelp(tally.deprecated, tally.total));
      }
      groups.set(entry.domain, group);
    }
    // A domain's LEAVES only when the scope admits it — `./v1/leaf-scope.ts` says
    // why the binary builds just the domain its command line names.
    if (v1DomainInScope(entry.domain)) registerV1Route(group, program, entry);
  }
}
