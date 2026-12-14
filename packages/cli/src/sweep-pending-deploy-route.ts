/**
 * THE SHAPE of one pending-deploy declaration — its own module, so the table in
 * `./sweep-routes-pending-deploy` holds the declarations and nothing else, and
 * the readers that only need the type (`command-universe/drift-report.ts`,
 * `id-graph.pending-deploy.ts`) do not import the table to get it.
 */

/**
 * One leaf's route that the DEPLOYED API cannot serve yet.
 *
 * Two fields rather than one string, because the sweep needs both and they are
 * read by different things: {@link route} is spliced into an ERE by
 * `scripts/route-not-deployed.sh`, and {@link cause} is printed for a human.
 * Carrying them in one sentence would mean parsing prose to recover the path,
 * and a reword would then silently unbind the matcher.
 */
export interface SweepPendingDeployRoute {
  /**
   * The request path EXACTLY as the deployed API's own 404 spells it, `/api`
   * prefix included — `/api/public/v1/<noun>`. A LIVE noun is the wrong
   * illustration here however convenient it reads: any concrete one deploys and
   * takes the sentence false with it, which is the decay this whole module
   * exists to make loud rather than to carry in its own prose.
   *
   * 🚨 NOT as the generated contract spells it (`/public/v1/<noun>`). The
   * matcher binds to the MESSAGE, so declaring the contract's form would need a
   * prefix transformation nothing checks — and {@link DriftReport} refuses a
   * v1-contract binding in this module on purpose.
   *
   * It is spliced into a regular expression, so it must be a literal path. The
   * matcher REFUSES anything outside `/[A-Za-z0-9/_.~-]+` segments, and so does
   * `scripts/command-universe.ts` before the sweep executes a single leaf — a
   * declaration reading `.*` would match every 404 there is.
   *
   * A path PARAMETER is declared as a whole `:name` segment, as the v1 contract
   * spells it (`/api/public/v1/<noun>/:id`). The sweep threads a real id into
   * that segment, so the 404 names the id; the matcher lets the segment match
   * exactly one path segment and binds every literal segment exactly.
   */
  readonly route: string;
  /** Why the route is absent, in one sentence. Printed in the sweep's report. */
  readonly cause: string;
}
