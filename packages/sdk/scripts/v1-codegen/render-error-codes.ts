import "@nexusgpt/config/lib/public-api-v1-reads-source.cjs";

import { V1_ERROR_CODES } from "@nexus/types/public-api-v1";

/**
 * Render `src/v1/error-codes.generated.ts`: the contract's error-code registry as plain
 * TypeScript with no import, so the published package carries the table itself.
 */
export function renderErrorCodesModule(): string {
  const codes = Object.entries(V1_ERROR_CODES).sort(([a], [b]) => (a < b ? -1 : 1));
  // A registry that resolved to nothing would render a valid module exporting no code.
  if (codes.length === 0) throw new Error("the v1 contract declares ZERO error codes");

  const rows = codes
    .map(
      ([code, { status, meaning }]) =>
        `  /** ${status} — ${meaning} */\n` +
        `  ${code}: { status: ${status}, meaning: ${JSON.stringify(meaning)} }`
    )
    .join(",\n");

  return `// GENERATED FILE — DO NOT EDIT.
// Regenerate with: pnpm --filter @agent-nexus/sdk run gen:v1
//
// The error codes any Public API v1 route can answer with, rendered from
// \`V1_ERROR_CODES\` in \`@nexus/types/public-api-v1\`.
// \`scripts/v1-sdk.codegen.test.ts\` refuses a stale copy.

/**
 * The error codes the API answers with on any route, each with its HTTP status and what it
 * means. A resource may answer with codes of its own that are not listed here.
 */
export const NEXUS_ERROR_CODES = {
${rows}
} as const;
`;
}
