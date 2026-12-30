import { DbEnum, MCP_SYNC_ERROR_CODES } from "@nexusgpt/types";

/**
 * THE TWO VOCABULARIES `mcp-server sync` READS ITS VERDICT OUT OF.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * WHY THIS IS A CONFORMANCE MODULE AND NOT AN IMPORT IN THE SPEC
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * `wire-types-bundle.test.ts` forbids `@nexusgpt/types` in EVERY file under `src/` that is
 * not a `*.conformance.ts` — reachable from the published binary or not — because that
 * package pulls Zod and the generated Prisma enums, which is the +5MB the CLI's
 * standalone publishing model exists to avoid. So the vocabularies are read HERE and
 * the module that classifies them stays importable by the bundle.
 *
 * The same shape, and the same three walls, as `mcp-server-tool-counts.conformance.ts`.
 *
 * ## 🔴 WHY THE ARMS THESE FEED NEED A RUNTIME READING AT ALL
 *
 * `sync-verdict.ts` splits ONE answer into five states, and the split is hand-written
 * against types that travel
 *
 *   schema.prisma -> DbEnum.McpSyncOutcome ----\
 *   MCP_SYNC_ERROR_CODES --------------------- > McpServerSummary (types)
 *                                              -> McpServerSummary (SDK, hand-written)
 *                                              -> the five branches in sync-verdict.ts
 *
 * where every link but the last is somebody else's file. A member added to either
 * vocabulary arrives at the classifier as a string, and the classifier's DEFAULTS then
 * decide its meaning with nobody having chosen: a new outcome lands in `unlisted`, and
 * a new ERROR code lands in `ran-and-failed`. Both defaults are the right direction and
 * neither is a decision. Comparing the hand-written tables against these readings makes
 * each new member a red instead.
 *
 * ⚠️ `null` IS IN NEITHER LIST AND MUST NOT BE ADDED TO EITHER. It is the column being
 * NULL — a server nobody has dialled, or a non-FAILED outcome carrying no code — not a
 * member of a value set. `classifyMcpSyncAnswer` handles both nulls explicitly.
 *
 * ## 🔴 BOTH READS COME FROM THE BARE `@nexusgpt/types`, AND THE SUBPATH IS NOT A STYLE
 * ## CHOICE — IT BLINDS A GATE
 *
 * `MCP_SYNC_ERROR_CODES` lives in `shared/domain/mcp/mcp-sync-error-code.ts` and is
 * reachable two ways: `@nexusgpt/types/domain`, and the bare `@nexusgpt/types`, which
 * re-exports it through three `export * from` hops. They are the same value.
 *
 * The bare specifier is the one a syntactic resolver can follow — `export * from` is
 * a chain it walks, and a subpath matches no single-alias map — so it is the spelling
 * that keeps both reads open to a scan. No scan in this repository reads this file.
 */

/** `McpServer.lastSyncOutcome`'s Prisma enum. */
export const PUBLISHED_MCP_SYNC_OUTCOMES: readonly string[] = DbEnum.MCP_SYNC_OUTCOME_VALUES;

/**
 * `McpServer.lastSyncErrorCode`'s vocabulary.
 *
 * 🔴 NOT a Prisma enum — the column is a string so a new failure class needs no
 * migration, which is exactly why the CLI cannot rely on having heard of every member
 * and why `sync-verdict.ts` tests for the ONE code that means the discovery never
 * started rather than enumerating the ones that mean it ran.
 *
 * A SPREAD, not `= MCP_SYNC_ERROR_CODES`: an array literal assembled in THIS module is a
 * shape a syntactic resolver reads, where an alias to a name imported from another package
 * stops it one hop short.
 */
export const PUBLISHED_MCP_SYNC_ERROR_CODES: readonly string[] = [...MCP_SYNC_ERROR_CODES];
