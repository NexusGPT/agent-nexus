import { ZPublicApiV1 } from "@nexus/types/public-api-v1";

/**
 * WHETHER A ROUTE ID IS ONE THE KNOWN-ISSUES READ END ACCEPTS — the published
 * contract's `KnownIssuesForRoute` params, read from `@nexus/types`.
 *
 * A command whose route id this refuses can never carry a `route:` label, so
 * `cliRouteIds` in `docs-artifacts.ts` refuses it where someone is adding the command.
 *
 * It is a conformance module because `wire-types-bundle.test.ts` allows `@nexus/types`
 * in no other kind of file under `src/`.
 */
export function isKnownIssuesRouteLabel(routeId: string): boolean {
  return ZPublicApiV1.KnownIssuesForRoute.Params.safeParse({ route: routeId }).success;
}
