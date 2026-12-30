import type { TypeSlot, V1Plan } from "./plan";

/**
 * Render `src/v1/types.generated.ts`: every request and response slot of every
 * v1 route as a named, dependency-free type alias.
 *
 * Request slots (`PathVars`, `Params`, `Body`) are the schema's INPUT type — what
 * a caller sends, defaults optional. Response slots (`Response`, and `Item` for a
 * page's element) are the OUTPUT type as it survives JSON — `Date` is `string`.
 */

const SLOT_DOC: Record<TypeSlot["slot"], string> = {
  PathVars: "path parameters",
  Params: "query parameters",
  Body: "request body",
  Response: "response `data`",
  Item: "one element of the page"
};

function routeOf(alias: string, slot: TypeSlot["slot"]): string {
  return alias.slice(0, alias.length - slot.length);
}

export function renderTypesModule(plan: V1Plan): string {
  const opaqueSlots = plan.types.filter((t) => t.opaque.length > 0);
  const body = plan.types
    .map((t) => {
      const lines = [`/** \`${routeOf(t.alias, t.slot)}\` — ${SLOT_DOC[t.slot]}.`];
      for (const spot of t.narrowed) {
        lines.push(
          ` *`,
          ` * Narrower than the contract's inference at \`${spot.at}\` (${spot.why}): the type it parses to.`
        );
      }
      for (const spot of t.opaque) {
        lines.push(` *`, ` * Not asserted equal to the contract at \`${spot.at}\`: ${spot.why}.`);
      }
      lines.push(` */`);
      const doc = lines.length === 2 ? `${lines[0]} */` : lines.join("\n");
      return `${doc}\nexport type ${t.alias} = ${t.text};`;
    })
    .join("\n\n");

  const hoisted = plan.hoisted
    .map(
      (h) =>
        `/** A recursive contract schema, named so it can refer to itself. */\nexport type ${h.name} = ${h.text};`
    )
    .join("\n\n");

  return `// GENERATED FILE — DO NOT EDIT.
// Regenerate with: pnpm --filter @agent-nexus/sdk run gen:v1
//
// The request and response types of every Public API v1 route, rendered from the
// Zod contract in \`@nexusgpt/types\` as plain TypeScript with no import.
// \`scripts/v1-sdk-types-equal-the-contract.generated.ts\` proves each alias equals
// the schema's own inference; \`scripts/v1-sdk.codegen.test.ts\` refuses a stale copy.
//
// ${plan.types.length} aliases; ${opaqueSlots.length} hold a part whose inferred type is not derivable from
// the schema's runtime shape, each named in its own doc comment.

${hoisted ? `${hoisted}\n\n` : ""}${body}
`;
}
