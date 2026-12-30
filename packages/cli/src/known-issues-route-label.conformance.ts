import { ZPublicApiV1 } from "@nexusgpt/types/public-api-v1";

/**
 * WHETHER A ROUTE ID IS ONE THE KNOWN-ISSUES READ END ACCEPTS — the published
 * contract's `KnownIssuesForRoute` params, read from `@nexusgpt/types`.
 *
 * A command whose route id this refuses can never carry a `route:` label, so
 * `known-issues-route-label.conformance.test.ts` refuses it on the pull request that
 * adds the command. Nothing on the build path may import this module: the public
 * mirror builds the CLI without `@nexusgpt/types`.
 *
 * It is a conformance module because `wire-types-bundle.test.ts` allows `@nexusgpt/types`
 * in no other kind of file under `src/`.
 */
export function isKnownIssuesRouteLabel(routeId: string): boolean {
  return ZPublicApiV1.KnownIssuesForRoute.Params.safeParse({ route: routeId }).success;
}
