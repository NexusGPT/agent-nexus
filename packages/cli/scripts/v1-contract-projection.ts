import "@nexusgpt/config/lib/public-api-v1-reads-source.cjs";

import { ZPublicApiV1 } from "@nexusgpt/types/public-api-v1";
import { z } from "zod";

/**
 * THE ONE READ of the Public API v1 Zod contract in this package, and it happens
 * at BUILD TIME ONLY.
 *
 * ── Why this file is in `scripts/` and not in `src/` ────────────────────────
 *
 * It was in `src/` for one iteration, named `.conformance.ts` because
 * `wire-types-bundle.test.ts` allows `@nexusgpt/types` under that suffix. That was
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

 * ── WHICH COPY OF THE CONTRACT THIS READS ───────────────────────────────────
 *
 * The package specifier, mapped to the SOURCE. Under node's own conditions it points at
 * `dist/`, so a bare `tsx` projected whatever was last built, and the drift check that
 * re-runs this generator read the same stale copy and called the artifact current.
 * Measured: with `INSTAGRAM` removed from the built copy only, that check passed.
 * The workspace manifest gives the entry a `source` condition, the package scripts run `tsx
 * --conditions=source`, and the first import (`@nexusgpt/config/lib/public-api-v1-reads-source.cjs`)
 * refuses a run that does not land on the source, before the contract loads. A published manifest carries no `source`
 * condition, so where this package is installed the installed version is the contract.
 *
 * `zod` is a devDependency of `packages/cli`, declared for this script. It never
 * reaches the published binary: `dependencies` is `commander` alone, and
 * `wire-types-bundle.test.ts` asserts that separation. It briefly was NOT
 * declared and resolved anyway, through the realpath of the `@nexusgpt/types`
 * symlink — the generator ran while `require.resolve("zod")` from this directory
 * failed. Declare a dependency you import; a resolution that works only under
 * one runner is not one.
 *
 * The split that falls out is the right one, and it is also cheaper:
 *
 *   · IS THE GENERATED FILE CURRENT WITH THE CONTRACT? → the generator, re-run by
 *     the `generated` job of pr-checks.yml, which needs Zod and has it here.
 *   · DO THE FLAGS AGREE WITH THE GENERATED FILE? → `contract-help.test.ts`,
 *     which compares the live commander tree against the committed data and needs
 *     no Zod at all.
 *
 * ── Why `z.toJSONSchema` and not a hand-rolled Zod walk ──────────────────────
 *
 * Because production already does it this way.
 * NexusGPT/nexus `apps/backend/src/public/v1/mcp-inbound/infrastructure/catalog/build-tool-input-schema.ts`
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
 * module is reachable by almost nothing, because it imports `@nexusgpt/types`.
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
import { responseListKeyOf } from "./response-list-key";
import {
  acceptsNoValue,
  convert,
  flattenAllOf,
  type JsonSchemaNode,
  unwrapSingleArm
} from "./v1-json-schema-node";

export { type ProjectedDescriptor, type ProjectedField, type Slot, SLOTS };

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

/** Every descriptor key the contract composes, sorted. Ordering is never left to iteration. */
export function descriptorNames(): string[] {
  return Object.keys(DESCRIPTORS).sort();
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
