import "@nexusgpt/config/lib/public-api-v1-reads-source.cjs";

import { BOOLEAN_QUERY_SPELLINGS } from "@nexusgpt/types/public-api-v1";
import { z } from "zod";

/**
 * The JSON Schema the v1 contract projection walks, and every normalisation it
 * applies before walking: the shared converter call, the zod 4.6 re-spellings it
 * undoes, refused keys, single-arm unions, boolean query params and intersections.
 *
 * `v1-contract-projection.ts` owns the walk and the descriptor surface; this file
 * owns what a node looks like by the time the walk reads it.
 */

export type JsonSchemaNode = {
  type?: string | string[];
  enum?: unknown[];
  properties?: Record<string, JsonSchemaNode>;
  required?: string[];
  items?: JsonSchemaNode;
  anyOf?: JsonSchemaNode[];
  oneOf?: JsonSchemaNode[];
  allOf?: JsonSchemaNode[];
  not?: JsonSchemaNode;
};

/**
 * A key whose schema accepts no JSON value at all — `z.never()`, or `z.undefined()`, which a
 * JSON body cannot carry — is a REFUSAL, not a field. The four retired level names
 * (NexusGPT/nexus `packages/types/src/schemas/ModelConfig/retired-effort-level-fields.ts`) are the case: each
 * parses only when absent and answers any value with a 400 naming `reasoningLevel`.
 *
 * The shared converter cannot say so on its own. With `unrepresentable: "any"`, `z.undefined()`
 * converts to `{}` — the schema that accepts EVERYTHING — so before this the contract the CLI
 * advertised listed every refused key as an optional field of `type: "unknown"`, the exact
 * opposite of what the server does with it. The override marks it `{ not: {} }`, the JSON
 * Schema spelling of "no value is valid", which `z.never()` already converts to; both then
 * leave the projection through {@link acceptsNoValue}.
 *
 * The override is local to this projection. The MCP catalog's own converter
 * (`build-tool-input-schema.ts`) is untouched, and what it advertises is not this file's call.
 *
 * ── The two zod 4.6 re-spellings this projection undoes ─────────────────────
 *
 * zod 4.6 added two passes to the converter's `finalize` that rewrite a schema
 * into an equivalent JSON Schema with a different shape. Every walk below was
 * written against the zod 4.1 shapes, and both rewrites change what it projects:
 *
 *   · `foldIntersection` folds an intersection's `allOf` into one object — and,
 *     when a member is a union, DISTRIBUTES over it: `A & (X | Y)` is emitted as
 *     `oneOf: [A&X, A&Y]`. `ScoreRecord`'s body is exactly that shape, so it came
 *     out as a three-arm `oneOf`, {@link unwrapSingleArm} declined it, the body
 *     projected to zero fields, and `contract-binding.offer.ts` threw on the enum
 *     binding that could no longer find `scorableType`. The override below hands
 *     each intersection's `allOf` a fresh array: the fold finds its work by the
 *     IDENTITY of the array the intersection processor recorded, so a copy is
 *     left as the `allOf` 4.1 emitted and {@link flattenAllOf} reads it as before.
 *   · `compactTypeUnion` rewrites `anyOf: [{type: "a"}, {type: "b"}]` to
 *     `type: ["a", "b"]`. That turned every nullable scalar into a `string|null`
 *     field where {@link unwrapSingleArm} used to drop the null arm.
 *     {@link expandTypeArrays} restores the `anyOf`. The rewrite is the ONLY
 *     source of a type array — every processor assigns a single type — so the
 *     inverse is exact.
 *
 * debt: the fold is suppressed through a zod 4.6 INTERNAL — `finalize` matching
 *       `ctx.intersections` to `allOf` arrays by identity — not a public option.
 *       Ceiling: correct for zod 4.6.x as read in 4.6.7's `to-json-schema.js`.
 *       Upgrade trigger: any zod minor or major bump. A bump that stops honouring
 *       the copy is loud, not silent: `ScoreRecord` projects no fields again,
 *       `gen:contract-help` throws in `contract-binding.offer.ts`, and
 *       pr-checks.yml's `generated` job reds on the regenerated files.
 */
export function convert(schema: z.ZodType): JsonSchemaNode {
  const generated = z.toJSONSchema(schema, {
    io: "input",
    unrepresentable: "any",
    override: ({ zodSchema, jsonSchema }) => {
      const { def } = zodSchema._zod;
      if (def.type === "undefined") jsonSchema.not = {};
      if (def.type === "intersection" && Array.isArray(jsonSchema.allOf)) {
        jsonSchema.allOf = [...jsonSchema.allOf];
      }
    }
  });
  const { $schema: _dialect, ...rest } = generated as JsonSchemaNode & { $schema?: unknown };
  return expandTypeArrays(rest);
}

/**
 * `type: ["a", "b"]` back to `anyOf: [{type: "a"}, {type: "b"}]`, at every
 * schema position this projection reads. See {@link convert}.
 */
function expandTypeArrays(node: JsonSchemaNode): JsonSchemaNode {
  const { type, properties, items, anyOf, oneOf, allOf, not, ...rest } = node;
  const out: JsonSchemaNode = { ...rest };
  if (Array.isArray(type)) out.anyOf = type.map((member) => ({ type: member }));
  else if (type !== undefined) out.type = type;
  if (properties) {
    out.properties = Object.fromEntries(
      Object.entries(properties).map(([key, child]) => [key, expandTypeArrays(child)])
    );
  }
  if (items) out.items = expandTypeArrays(items);
  if (anyOf) out.anyOf = [...(out.anyOf ?? []), ...anyOf.map(expandTypeArrays)];
  if (oneOf) out.oneOf = oneOf.map(expandTypeArrays);
  if (allOf) out.allOf = allOf.map(expandTypeArrays);
  if (not) out.not = expandTypeArrays(not);
  return out;
}

/** `{ not: {} }`: the node no value satisfies. See {@link convert}. */
export function acceptsNoValue(node: JsonSchemaNode): boolean {
  return node.not !== undefined && Object.keys(node.not).length === 0;
}

/**
 * Collapse a union down to its single object/enum arm when there is exactly one.
 *
 * `z.optional` and `z.nullable` are the common producers, and without this every
 * optional object reads as `type: undefined` and its children vanish. A union
 * with two real arms is left alone and reported as `unknown` — guessing which
 * arm a reader meant is how a generator starts inventing.
 */
export function unwrapSingleArm(node: JsonSchemaNode): JsonSchemaNode {
  const arms = node.anyOf ?? node.oneOf;
  if (!arms) return node;
  if (isBooleanQueryParam(arms)) return { type: "boolean", ...stripUnion(node) };
  const meaningful = arms.filter((arm) => arm.type !== "null");
  return meaningful.length === 1 ? { ...meaningful[0], ...stripUnion(node) } : node;
}

/**
 * `BooleanQueryParamSchema`'s input: a real boolean, or one of its four text spellings.
 *
 * Under `io: "input"` the converter describes the pre-transform union
 * `boolean | "true" | "false" | "1" | "0"`. That is two meaningful arms, so
 * {@link unwrapSingleArm}'s policy would leave it alone and the field would
 * project as `unknown` — which is what `--print-contract` printed for
 * `includeArchived`, `includeChildExecutions`, `includeTestRuns`, `visibleOnly`
 * and `verbose`. It is not an ambiguous union: every arm means one boolean, and
 * the CLI already gives those fields a boolean flag (`flagKindOf`). The set is
 * read from `BOOLEAN_QUERY_SPELLINGS`, the schema's own list, so a spelling
 * added there cannot leave this test matching a set the contract no longer has.
 */
function isBooleanQueryParam(arms: JsonSchemaNode[]): boolean {
  const meaningful = arms.filter((arm) => arm.type !== "null");
  if (meaningful.length !== 2) return false;
  const textArm = meaningful.find((arm) => arm.type === "string");
  if (!meaningful.some((arm) => arm.type === "boolean" && arm.enum === undefined)) return false;
  const spellings = textArm?.enum;
  return (
    spellings !== undefined &&
    spellings.length === BOOLEAN_QUERY_SPELLINGS.length &&
    BOOLEAN_QUERY_SPELLINGS.every((spelling) => spellings.includes(spelling))
  );
}

function stripUnion(node: JsonSchemaNode): JsonSchemaNode {
  const { anyOf: _a, oneOf: _o, ...rest } = node;
  return rest;
}

/**
 * Merge an `allOf` node's object arms into one node.
 *
 * `z.intersection` is emitted as `allOf`, and `allOf` carries NO top-level
 * `properties` — every field lives inside an arm. `walk` in `v1-contract-projection.ts` reads
 * `resolved.properties`, so before this an intersection projected to ZERO
 * FIELDS: `ScoreRecord`, whose body is
 * `ScoreDescriptorSchema.omit({emitterType:true})` intersected with
 * `ScoreValueSchema`, produced `fields: []` and `--print-contract` showed a POST
 * that appeared to take nothing. `allOf` was declared on {@link JsonSchemaNode}
 * and read by nothing, which is why it failed silently rather than throwing.
 *
 * 🔴 A MULTI-ARM UNION INSIDE AN INTERSECTION STILL CONTRIBUTES NOTHING, and
 * that is this file's existing policy rather than a shortcoming of the merge:
 * {@link unwrapSingleArm} leaves a genuine two-or-more-arm union alone because
 * "guessing which arm a reader meant is how a generator starts inventing". A
 * discriminated value union is exactly that shape, so its members are declared
 * at the flag in the command file and printed in `--help`, where a human wrote
 * which flag pairs with which discriminant.
 *
 * Later arms win on a key collision, matching how the arms were intersected.
 */
export function flattenAllOf(node: JsonSchemaNode): JsonSchemaNode {
  if (!node.allOf) return node;

  const properties: Record<string, JsonSchemaNode> = { ...(node.properties ?? {}) };
  const required = new Set(node.required ?? []);

  for (const rawArm of node.allOf) {
    const arm = unwrapSingleArm(rawArm);
    // An arm that is still a multi-arm union has no properties of its own; it is
    // skipped rather than guessed at. See this function's docblock.
    for (const [key, child] of Object.entries(arm.properties ?? {})) properties[key] = child;
    for (const key of arm.required ?? []) required.add(key);
  }

  const { allOf: _all, ...rest } = node;
  return {
    ...rest,
    properties,
    ...(required.size > 0 ? { required: [...required] } : {})
  };
}
