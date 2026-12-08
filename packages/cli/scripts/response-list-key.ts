/**
 * WHICH KEY OF A ROUTE'S RESPONSE DOCUMENT HOLDS ITS ROWS.
 *
 * Read by `v1-contract-projection.ts` at generation time and written into each
 * `<namespace>.contract.generated.ts` as `responseListKey`, so the id-thread sweep
 * can read a producer that prints the route's own document (`{ reports }`,
 * `{ tracks, total, … }`) without `src/` importing `ZPublicApiV1` — whose source
 * the CLI's `erasableSyntaxOnly` tsconfig cannot compile.
 *
 * Structural over zod v4's `_zod.def`, the same reading `v1-commands/route-model.ts`
 * makes, so a schema from a second zod copy is read the same way.
 */

interface ZodLike {
  readonly _zod: { readonly def: { readonly type: string } & Readonly<Record<string, unknown>> };
}

function isZod(value: unknown): value is ZodLike {
  if (typeof value !== "object" || value === null || !("_zod" in value)) return false;
  const inner = value._zod;
  if (typeof inner !== "object" || inner === null || !("def" in inner)) return false;
  const def = inner.def;
  return typeof def === "object" && def !== null && "type" in def && typeof def.type === "string";
}

/** The wrappers that change nothing about which keys an object carries. */
const TRANSPARENT = new Set(["optional", "nullable", "default", "readonly"]);

function unwrap(schema: ZodLike): ZodLike {
  const def = schema._zod.def;
  if (TRANSPARENT.has(def.type) && isZod(def.innerType)) return unwrap(def.innerType);
  // A `.pipe()` changes the value, so its OUTPUT is what reaches the CLI.
  if (def.type === "pipe" && isZod(def.out) && def.out._zod.def.type !== "transform") {
    return unwrap(def.out);
  }
  return schema;
}

/**
 * The array-valued top-level keys of an object schema, or `undefined` when the
 * schema is not an object at all.
 */
export function arrayKeysOf(schema: unknown): string[] | undefined {
  if (!isZod(schema)) return undefined;
  const object = unwrap(schema);
  if (object._zod.def.type !== "object") return undefined;
  const shape = object._zod.def.shape;
  if (typeof shape !== "object" || shape === null) return undefined;
  return Object.entries(shape)
    .filter(([, field]) => isZod(field) && unwrap(field)._zod.def.type === "array")
    .map(([key]) => key);
}

/**
 * The ONE array-valued key, or `undefined`. Zero keys is not a list document;
 * two is ambiguity, and picking one would thread ids out of the wrong list.
 */
export function responseListKeyOf(schema: unknown): string | undefined {
  const keys = arrayKeysOf(schema);
  return keys?.length === 1 ? keys[0] : undefined;
}
