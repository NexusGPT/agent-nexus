/**
 * The pure core of the `vibe-audit-event-types.generated.ts` codegen: render the
 * module that mirrors the published `VibeAuditEventType` enum.
 *
 * It touches no filesystem, and two callers share it:
 *
 *   - `scripts/generate-vibe-audit-event-types.ts` reads the members from
 *     `vibe-audit-event-types.conformance.ts`, calls this, and writes the result.
 *   - `vibe-audit-event-types.test.ts` re-renders the module and fails when the
 *     committed file no longer matches.
 *
 * Sharing it is the point. A second renderer in the test would agree with the
 * generator only by luck, and drift is exactly the case where the two must not
 * diverge.
 *
 * This module lives under `src/` because `tsconfig.json` sets `rootDir: src` —
 * a test cannot import from `scripts/` without breaking typecheck. It does not
 * reach the published binary: `src/index.ts` cannot reach it, so tsup leaves
 * it out of the bundle. The generated array is what ships.
 */

/** The enum this CLI mirrors. Named once, used by the script and the test. */
export const ENUM_NAME = "VibeAuditEventType";

/** The exact text of `src/vibe-audit-event-types.generated.ts` for `members`. */
export function renderGeneratedModule(members: readonly string[]): string {
  const entries = members.map((member) => `  "${member}"`).join(",\n");
  return `// GENERATED FILE — DO NOT EDIT BY HAND.
// Source: @nexus/types (the published @nexusgpt/types), DbEnum.VIBE_AUDIT_EVENT_TYPE_VALUES.
// Regenerate: pnpm --filter @agent-nexus/cli run gen:audit-types
//
// \`vibe-audit-event-types.test.ts\` fails when this file drifts from the
// published enum, so a new event type cannot ship with the CLI still refusing it.

/**
 * Every event type the Vibe audit feed can emit — the allowed values of
 * \`nexus vibe audit list --type\`.
 *
 * In schema declaration order, which groups by lifecycle (trigger, build,
 * deploy, capacity) rather than alphabetically.
 */
export const VIBE_AUDIT_EVENT_TYPES = [
${entries}
] as const;

export type VibeAuditEventType = (typeof VIBE_AUDIT_EVENT_TYPES)[number];
`;
}
