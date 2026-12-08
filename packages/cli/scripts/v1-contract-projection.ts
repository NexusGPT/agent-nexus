// ⚠️ THE SOURCE, BY RELATIVE PATH — never the `@nexus/types/public-api-v1`
// specifier. See "WHY THIS IMPORT IS NOT THE PACKAGE SPECIFIER" below; changing
// it back reintroduces a false green that no gate in this repo can see.
import { existsSync, realpathSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { z } from "zod";

import { ZPublicApiV1 } from "../../types/src/api/public/v1/index";
import { WORKSPACE_SOURCE_ALIASES } from "../vitest.aliases";
import { responseListKeyOf } from "./response-list-key";

/** `packages/cli`, this script's package. */
const CLI_ROOT = dirname(dirname(fileURLToPath(import.meta.url)));

/**
 * THE ONE READ of the Public API v1 Zod contract in this package, and it happens
 * at BUILD TIME ONLY.
 *
 * ── Why this file is in `scripts/` and not in `src/` ────────────────────────
 *
 * It was in `src/` for one iteration, named `.conformance.ts` because
 * `wire-types-bundle.test.ts` allows `@nexus/types` under that suffix. That was
 * wrong twice over, and both faults were caught by gates already in this
 * package rather than by reading:
 *
 *   · `zod` is not resolvable from `src/` at all — `packages/cli` publishes
 *     standalone with `commander` as its only runtime dependency. `tsx` resolved
 *     it anyway through pnpm hoisting, so the GENERATOR ran clean while
 *     `tsc --noEmit` refused the import. A phantom dependency that works when you
 *     run it and fails when you build it.
 *   · `request-body-boundary.test.ts` refused the `as unknown as` double cast the
 *     descriptor lookup used. Correctly: the repo bans that shape, and casting
 *     past a guard to reach a contract is precisely the move this whole mission
 *     is trying to delete. The lookup below is a single widening cast plus a real
 *     narrowing check.
 *
 * A build-time script has neither constraint, and the CLI never imports it.

 * ── 🚨 WHY THIS IMPORT IS NOT THE PACKAGE SPECIFIER ─────────────────────────
 *
 * `@nexus/types`' exports map for `./public-api-v1` declares a `node` condition
 * pointing at `dist/` and a `default` pointing at `src/`. `tsx` applies `node`.
 * So `import … from "@nexus/types/public-api-v1"` in this script read the BUILT
 * package, and every value this projection emitted was as old as the last
 * `packages/types` build.
 *
 * That is not merely a staleness risk, it is a FALSE GREEN in the gate that is
 * supposed to catch staleness. `scripts/generated-drift.mjs` re-runs this
 * generator and requires no diff against the committed artifact. Both sides went
 * through the same resolution, so with a stale `dist` the check regenerated stale
 * output, compared it to committed stale output, found no difference, and
 * reported the artifact current. The one condition that makes the gate's input
 * wrong was the one condition the gate could not observe. Measured: with
 * `INSTAGRAM` removed from the built copy only, the drift check passed while the
 * source said otherwise.
 *
 * Reading the source removes the assumption instead of checking it. `dist` is
 * never consulted, so its freshness cannot matter, and the generator works in a
 * fresh clone with nothing built. It also makes this script agree with `tsc`,
 * which already resolves `@nexus/types` through the `default`/source condition
 * here (`moduleResolution: "bundler"`) — before this, typecheck and codegen were
 * reading two different copies of the same contract.
 *
 * TWO ALTERNATIVES WERE WORSE:
 *   · Make the generator depend on a `packages/types` build in the turbo graph.
 *     It only holds for invocations that go through turbo, and `generated-drift`
 *     shells out to `pnpm --filter … run gen:contract-help` directly — as does
 *     anyone running the script by hand. It closes one path and leaves the hole
 *     open in the others, while adding a build to every drift run.
 *   · Assert `dist` is newer than its sources. Git does not preserve mtimes, so
 *     a fresh clone or a branch switch orders them arbitrarily: the check would
 *     fail on correct trees and pass on stale ones. A heuristic guarding a
 *     dependency we can simply not have.
 *
 * `checkContractSource()` below keeps the relative path honest.
 *
 * `zod` is a devDependency of `packages/cli`, declared for this script. It never
 * reaches the published binary: `dependencies` is `commander` alone, and
 * `wire-types-bundle.test.ts` asserts that separation. It briefly was NOT
 * declared and resolved anyway, through the realpath of the `@nexus/types`
 * symlink — the generator ran while `require.resolve("zod")` from this directory
 * failed. Declare a dependency you import; a resolution that works only under
 * one runner is not one.
 *
 * The split that falls out is the right one, and it is also cheaper:
 *
 *   · IS THE GENERATED FILE CURRENT WITH THE CONTRACT? → the generator, re-run by
 *     `scripts/generated-drift.mjs`, which needs Zod and has it here.
 *   · DO THE FLAGS AGREE WITH THE GENERATED FILE? → `contract-help.test.ts`,
 *     which compares the live commander tree against the committed data and needs
 *     no Zod at all.
 *
 * ── Why `z.toJSONSchema` and not a hand-rolled Zod walk ──────────────────────
 *
 * Because production already does it this way.
 * `apps/backend/src/public/v1/mcp-inbound/infrastructure/catalog/build-tool-input-schema.ts`
 * derives every MCP tool's input schema with exactly the call below, same two
 * options and the same reasons: `io: "input"` describes what the CLIENT sends
 * (the pre-transform shape), and `unrepresentable: "any"` keeps one exotic type
 * from throwing and taking the catalog with it. A second JSON-Schema projection
 * of the same contract would be a second thing to drift, and the CLI would then
 * disagree with the MCP catalog about what an endpoint accepts.
 *
 * A consequence worth stating, because it cuts both ways: this projection
 * inherits that converter's judgement of what is required. For a key that is a
 * `z.preprocess(fn, inner)` the converter reads the optionality of `inner` — so
 * `ListDeploymentsParamsSchema.isActive` (`z.boolean().optional()` inside the
 * preprocess) and the phone-number search flags (`.default(false)` inside it) are
 * listed optional, which is what the server does with an absent one.
 */
/**
 * The data shapes live in the PURE module, not here.
 *
 * `contract-help.render.ts` is runtime-safe and reachable by anything; this
 * module is reachable by almost nothing, because it imports `@nexus/types`.
 * Declaring the types there and producing them here points the dependency the
 * safe way: a consumer of the shape never has to reach a module that pulls Zod
 * in order to name it.
 */
import {
  type ProjectedDescriptor,
  type ProjectedField,
  type Slot,
  SLOTS
} from "../src/contract-help.render";

export { type ProjectedDescriptor, type ProjectedField, type Slot, SLOTS };

type JsonSchemaNode = {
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
 * A single widening cast, never a double cast through `unknown`.
 *
 * `ZPublicApiV1` composes ~430 descriptors of ~50 differently shaped literal
 * types, so there is no useful named type to index it by. Widening to
 * `Record<string, unknown>` is legal in one step and keeps every lookup
 * `unknown` until `isDescriptor` narrows it, which is the behaviour a double
 * cast would have thrown away.
 */
const DESCRIPTORS = ZPublicApiV1 as Record<string, unknown>;

/** A contract descriptor: an object carrying at least `method` and `path`. */
function isDescriptor(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && "method" in value && "path" in value;
}

/**
 * The relative import above must name the SAME file `vitest.aliases.ts` maps the
 * package specifier to.
 *
 * Two resolutions of one contract already caused this file's worst bug. That
 * table is the repo's single answer to "where is the source of a workspace
 * package", `vitest.config.ts` and `workspace-imports-stay-aliased.test.ts`
 * already read it, and a relative path that quietly stops agreeing with it puts
 * the generator back on a different copy from everything else. Throws rather
 * than warns: a warning on a build-time script scrolls past.
 */
export function checkContractSource(cliRoot: string, declared: string | undefined): void {
  if (declared === undefined) {
    throw new Error(
      `WORKSPACE_SOURCE_ALIASES no longer declares "@nexus/types/public-api-v1". This script ` +
        `imports the contract source by relative path and that table is what keeps the path honest.`
    );
  }

  // The table's values are absolute paths the derivation resolved through `realpathSync`.
  // `cliRoot` comes from this module's own URL, which a runner that preserves symlinks
  // (`--preserve-symlinks`) leaves as the checkout was REACHED — so both sides go through
  // `realpathSync` before they are compared, one convention for both, never the raw path
  // against the resolved one.
  const imported = resolve(cliRoot, "..", "types", "src", "api", "public", "v1", "index.ts");
  if (!existsSync(imported)) {
    throw new Error(`The contract source does not exist at ${imported}.`);
  }

  if (realpathSync(declared) !== realpathSync(imported)) {
    throw new Error(
      `The contract source moved. This script imports:\n  ${realpathSync(imported)}\n` +
        `WORKSPACE_SOURCE_ALIASES declares:\n  ${realpathSync(declared)}\n` +
        `Point the import at the declared path, or the generator reads a different copy of the ` +
        `contract from the one vitest and tsc read.`
    );
  }
}

checkContractSource(CLI_ROOT, WORKSPACE_SOURCE_ALIASES["@nexus/types/public-api-v1"]);

/** Every descriptor key the contract composes, sorted. Ordering is never left to iteration. */
export function descriptorNames(): string[] {
  return Object.keys(DESCRIPTORS).sort();
}

/**
 * A key whose schema accepts no JSON value at all — `z.never()`, or `z.undefined()`, which a
 * JSON body cannot carry — is a REFUSAL, not a field. The four retired level names
 * (`packages/types/src/schemas/ModelConfig/retired-effort-level-fields.ts`) are the case: each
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
 *       `scripts/generated-drift.mjs` reds on the regenerated files.
 */
function convert(schema: z.ZodType): JsonSchemaNode {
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
function acceptsNoValue(node: JsonSchemaNode): boolean {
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
function unwrapSingleArm(node: JsonSchemaNode): JsonSchemaNode {
  const arms = node.anyOf ?? node.oneOf;
  if (!arms) return node;
  const meaningful = arms.filter((arm) => arm.type !== "null");
  return meaningful.length === 1 ? { ...meaningful[0], ...stripUnion(node) } : node;
}

function stripUnion(node: JsonSchemaNode): JsonSchemaNode {
  const { anyOf: _a, oneOf: _o, ...rest } = node;
  return rest;
}

/**
 * Merge an `allOf` node's object arms into one node.
 *
 * `z.intersection` is emitted as `allOf`, and `allOf` carries NO top-level
 * `properties` — every field lives inside an arm. {@link walk} reads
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
function flattenAllOf(node: JsonSchemaNode): JsonSchemaNode {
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

const MAX_DEPTH = 4;

function walk(
  node: JsonSchemaNode,
  slot: Slot,
  prefix: string,
  depth: number,
  out: ProjectedField[]
): void {
  if (depth > MAX_DEPTH) return;
  const resolved = flattenAllOf(unwrapSingleArm(node));
  const required = new Set(resolved.required ?? []);

  for (const [key, rawChild] of Object.entries(resolved.properties ?? {})) {
    // A refused key is not something the endpoint takes, so it is not a field. See `convert`.
    if (acceptsNoValue(rawChild)) continue;
    const child = flattenAllOf(unwrapSingleArm(rawChild));
    const path = prefix === "" ? `${slot}.${key}` : `${prefix}.${key}`;
    const type = Array.isArray(child.type) ? child.type.join("|") : (child.type ?? "unknown");

    const enumValues = child.enum?.every((v) => typeof v === "string")
      ? (child.enum as string[])
      : undefined;

    const isObject = type === "object";
    const childProps = Object.keys(child.properties ?? {}).length;

    out.push({
      path,
      slot,
      type,
      required: required.has(key),
      depth,
      ...(enumValues ? { enumValues } : {}),
      ...(isObject && childProps === 0 ? { opaque: true } : {})
    });

    if (isObject && childProps > 0) walk(child, slot, path, depth + 1, out);

    if (type === "array" && child.items) {
      const element = unwrapSingleArm(child.items);
      if (element.type === "object") walk(element, slot, `${path}[]`, depth + 1, out);
      else if (element.enum?.every((v) => typeof v === "string")) {
        out.push({
          path: `${path}[]`,
          slot,
          type: element.type === undefined ? "unknown" : String(element.type),
          required: true,
          depth: depth + 1,
          enumValues: element.enum as string[]
        });
      }
    }
  }
}

/**
 * Flatten one descriptor's input schemas.
 *
 * Throws on an unknown name rather than returning an empty projection: an empty
 * result is indistinguishable from a descriptor with no input, and every
 * assertion downstream would pass over nothing.
 */
export function projectDescriptor(name: string): ProjectedDescriptor {
  const descriptor = DESCRIPTORS[name];
  if (!isDescriptor(descriptor)) {
    throw new Error(
      `No descriptor "${name}" in ZPublicApiV1. Known names: ${descriptorNames().join(", ")}`
    );
  }

  const fields: ProjectedField[] = [];
  for (const slot of SLOTS) {
    const schema = descriptor[slot];
    if (!(schema instanceof z.ZodType)) continue;
    walk(convert(schema), slot, "", 0, fields);
  }

  const method = String(descriptor.method);
  const responseListKey = method === "GET" ? responseListKeyOf(descriptor.Response) : undefined;

  return {
    name,
    method,
    route: String(descriptor.path),
    ...(responseListKey !== undefined && { responseListKey }),
    fields
  };
}

/** Every enum in a descriptor, keyed by the path a binding would name. */
export function enumsOf(descriptor: ProjectedDescriptor): Map<string, readonly string[]> {
  const found = new Map<string, readonly string[]>();
  for (const field of descriptor.fields) {
    if (field.enumValues) found.set(field.path, field.enumValues);
  }
  return found;
}
