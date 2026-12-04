import type { V1RouteCommand } from "./route-command";

/**
 * The `nexus v1` leaves whose Public API route is DEPRECATED, by contract
 * descriptor (`V1RouteCommand.route`), and the `--help` announcement each carries.
 *
 * ── WHY A HAND-WRITTEN SET, AND WHY THAT IS NOT A DRIFT HOLE ─────────────────
 *
 * Deprecation is not in the contract the generator reads: it lives on the
 * backend controller, as the RFC 9745 `Deprecation` and RFC 8594 `Sunset`
 * headers a handler answers. Teaching `scripts/generate-v1-commands.ts` to read
 * controllers would pull `apps/backend`'s governance parsers into this package's
 * typecheck, so the set is declared here — the same choice
 * `src/commands/version.ts` makes for the hand-written `nexus version` tree.
 *
 * The direction that matters is enforced, not trusted:
 * `scripts/_lib/generated-docs-deprecation-disclosure.ts` reads the controllers'
 * OWN headers and reds any generated help screen that cites a deprecated route
 * without saying so. A route that becomes deprecated and is missing here is
 * therefore a red on the next run, never a silent omission. The opposite
 * direction — an entry left behind after a route is removed — names a
 * descriptor no generated table carries any more, and announces nothing.
 *
 * ⚠️ NO DATE, DELIBERATELY, for the reason `version.ts` gives: the schedule is
 * computed in the controller at module load, and the live headers carry it.
 * `route-deprecation-warnings.ts` surfaces them on any call this binary makes.
 */
const DEPRECATED_V1_ROUTES: ReadonlySet<string> = new Set([
  // `v1-agent-versions.controller.ts` — `@DeprecatedForPromptVariants()` on all
  // seven handlers. Prompt variants replace this surface.
  "VersionList",
  "VersionGet",
  "VersionCreateCheckpoint",
  "VersionUpdate",
  "VersionDelete",
  "VersionRestore",
  "VersionPublish",
  // `v1-claude-code-skills.controller.ts` — both handlers answer `Deprecation`
  // and `Sunset`. `nexus claude-code install` replaces them.
  "ClaudeCodeSkillExists",
  "ClaudeCodeSkillDownload"
]);

export function isDeprecatedV1Route(entry: Pick<V1RouteCommand, "route">): boolean {
  return DEPRECATED_V1_ROUTES.has(entry.route);
}

/** The announcement on a deprecated leaf's own screen. Read FIRST, so `before`. */
export const DEPRECATED_V1_ROUTE_HELP = `
DEPRECATED — THIS PUBLIC API ROUTE IS SCHEDULED FOR REMOVAL.
  It answers RFC 9745 "Deprecation" and RFC 8594 "Sunset" headers. It still
  operates; read the live schedule off those headers, or the API reference,
  rather than from this screen.
`;

/** The announcement on a domain group's screen when any of its routes is deprecated. */
export function deprecatedV1DomainHelp(deprecated: number, total: number): string {
  const which =
    deprecated === total
      ? "EVERY ROUTE IN THIS GROUP IS"
      : `${deprecated} OF THE ${total} ROUTES IN THIS GROUP ARE`;
  return `
DEPRECATED — ${which} SCHEDULED FOR REMOVAL.
  Each deprecated route answers RFC 9745 "Deprecation" and RFC 8594 "Sunset"
  headers and says so on its own --help. Read the live schedule off those
  headers rather than from this screen.
`;
}
