import { DbEnum } from "@nexusgpt/types";

/**
 * THE VIBE AUDIT EVENT TYPES THE PUBLISHED CONTRACT DECLARES — what
 * `vibe-audit-event-types.generated.ts` mirrors, read from `@nexusgpt/types`.
 *
 * `@nexusgpt/types` resolves to the published version this package pins, so the
 * generated list follows the contract this repository builds against. A new member
 * reaches the CLI when that pin is bumped: `vibe-audit-event-types.test.ts` reds on the
 * bump until `gen:audit-types` is re-run, so the CLI cannot ship refusing a `--type`
 * value the feed emits.
 *
 * It is a conformance module because `wire-types-bundle.test.ts` allows `@nexusgpt/types`
 * in no other kind of file under `src/` — the package pulls Zod and the generated
 * Prisma enums, the +5MB the standalone binary exists to avoid. The bare specifier is
 * deliberate, for the reason `mcp-sync-outcomes.conformance.ts` gives.
 */
export const PUBLISHED_VIBE_AUDIT_EVENT_TYPES: readonly string[] =
  DbEnum.VIBE_AUDIT_EVENT_TYPE_VALUES;
