import {
  atom,
  intersect,
  NEVER,
  type Node,
  print,
  type Prop,
  UNDEFINED,
  union,
  UNKNOWN,
  withoutUndefined
} from "./ts-ir";

/**
 * Render a Zod v4 schema as the TEXT of a standalone TypeScript type.
 *
 * The published SDK may not import `@nexusgpt/types` or `zod` (see the header of
 * `../response-contract.project.ts` for the bundle rule), so a contract schema
 * cannot travel to a consumer as `z.infer<typeof S>`. What can travel is the type
 * that inference would have produced, written out. This module writes it.
 *
 * ## The target is the inference, not the JSON Schema
 *
 * Every rule below mirrors one clause of zod's own `$InferObjectOutput` /
 * `$InferObjectInput` and the per-schema `output` / `input` slots, because the
 * proof that the rendering is right is a COMPILER comparison against that
 * inference (`../v1-sdk-types-equal-the-contract.test.ts`), not a reading of this
 * file. So: a key is optional when the field schema's `_zod.optout` (output) or
 * `_zod.optin` (input) says so, an optional value carries `| undefined`, a
 * `.default()` strips `undefined` from the output, a keyless strict object is
 * `Record<string, never>`, and a loose object carries `[key: string]: unknown`.
 *
 * Two deliberate departures, both for the RECEIVED side only, and both exactly
 * what `Received<S>` in `../../src/v1-contract-equality.ts` applies:
 *
 * - `Date` is `string` — it arrives over JSON.
 * - Intersections of object shapes are flattened into one object, which is what
 *   that type's structural walk does too.
 *
 * ## What it refuses to guess
 *
 * A schema whose inferred type is not derivable from its runtime shape — a
 * `z.custom<T>()`, a `.transform()`'s output, `z.any()` — renders as `unknown`
 * and is reported in {@link RenderReport.opaque}. A `z.lazy()` is reported there
 * too, but rendered from its runtime shape: its inferred type is the annotation
 * on the variable holding it (`z.ZodType<unknown>`, say), which nothing at
 * runtime carries, and the runtime shape is the more useful type to publish. Rendering `unknown` is honest
 * about what the generator knows; the report is what lets the equality gate say
 * which slots it could not assert rather than going red on them blindly.
 */

/** Which side of the wire a type describes. */
export type Side = "input" | "output";

/** Minimal view of a Zod v4 schema — only the fields this module reads. */
export interface ZodLike {
  _zod: {
    def: ZodDef;
    optin?: "optional" | "defaulted";
    optout?: "optional";
  };
}

/**
 * The `def` of a Zod v4 schema, as far as this module reads one.
 *
 * Only `type` is declared. Every other field differs per schema kind and is read
 * through {@link defField} as `unknown`, then narrowed — an index signature here
 * would make zod's own def interfaces unassignable to this type.
 */
export interface ZodDef {
  readonly type: string;
  readonly coerce?: boolean;
}

/**
 * Whether a caller may omit this key, as zod's TYPES say it.
 *
 * For a `z.preprocess(fn, S)` the runtime flag is the leading transform's — a
 * transform accepts `undefined` — while zod's declared `$ZodPreprocessInternals`
 * takes `optin` from `S`, which is also what the server enforces once `fn` has
 * run. So a preprocess defers to `S`. Measured: a required
 * `z.preprocess(f, z.boolean())` reports `optin: "optional"` at runtime.
 */
export function inputOptin(schema: ZodLike): ZodLike["_zod"]["optin"] {
  const def = defOf(schema);
  if (def.type === "pipe") {
    const inner = defField(def, "in");
    const out = defField(def, "out");
    if (isZod(inner) && isZod(out) && defOf(inner).type === "transform") return inputOptin(out);
  }
  return schema._zod.optin;
}

/**
 * The same schema seen without its `coerce` flag, so the walker renders the type
 * it coerces to. A shallow view: only `def.coerce` differs.
 */
function withoutCoerce(schema: ZodLike): ZodLike {
  return { _zod: { ...schema._zod, def: { ...schema._zod.def, coerce: false } } };
}

/** One field of a def, as `unknown`, for the caller to narrow. */
export function defField(def: ZodDef, key: string): unknown {
  return Reflect.get(def, key);
}

/** One problem the renderer met, located by a dotted path inside the slot. */
export interface OpaqueSpot {
  at: string;
  why: string;
}

/** Everything a single slot rendering produced besides its text. */
export interface RenderReport {
  /** Parts whose inferred type could not be derived. The slot cannot be asserted equal. */
  opaque: OpaqueSpot[];
  /**
   * Parts rendered NARROWER than zod's inference, on purpose, on the request
   * side: zod infers `unknown` for what a coercing schema accepts, and a caller
   * is better served by the type it coerces TO. The slot is asserted ASSIGNABLE
   * to the inference — everything the SDK lets a caller send, the contract
   * accepts — rather than equal to it.
   */
  narrowed: OpaqueSpot[];
}

export function isZod(value: unknown): value is ZodLike {
  if (typeof value !== "object" || value === null || !("_zod" in value)) return false;
  const zod: unknown = value._zod;
  return typeof zod === "object" && zod !== null && "def" in zod;
}

function defOf(schema: ZodLike): ZodDef {
  return schema._zod.def;
}

function child(def: ZodDef, key: string): ZodLike {
  const value = defField(def, key);
  if (!isZod(value)) {
    throw new Error(`zod-to-ts: def.${key} of a "${def.type}" schema is not a schema`);
  }
  return value;
}

function literalText(value: unknown): string {
  if (value === null) return "null";
  if (value === undefined) return "undefined";
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (typeof value === "bigint") return `${value}n`;
  throw new Error(`zod-to-ts: unrenderable literal of type ${typeof value}`);
}

/**
 * One renderer per (side), carrying the state a whole module needs: the lazy
 * schemas hoisted to named aliases, and the report for the slot in progress.
 */
export class ZodTypeRenderer {
  private readonly lazyNames = new Map<ZodLike, string>();
  private readonly lazyBodies: { name: string; text: string }[] = [];
  private report: RenderReport = { opaque: [], narrowed: [] };

  constructor(
    private readonly side: Side,
    private readonly lazyPrefix: string
  ) {}

  /** Render one slot. The report covers this call only. */
  render(schema: ZodLike): { text: string; report: RenderReport } {
    this.report = { opaque: [], narrowed: [] };
    const text = print(this.node(schema, "$"), "");
    return { text, report: this.report };
  }

  /** Aliases hoisted for recursive (`z.lazy`) schemas, in first-seen order. */
  hoisted(): readonly { name: string; text: string }[] {
    return this.lazyBodies;
  }

  private opaque(at: string, why: string): Node {
    this.report.opaque.push({ at, why });
    return UNKNOWN;
  }

  private node(schema: ZodLike, at: string): Node {
    const def = defOf(schema);
    const side = this.side;
    // `z.coerce.*()` accepts anything and converts it, so zod infers its INPUT
    // as `unknown` — `ZodCoercedNumber<T = unknown>` and its siblings. A caller
    // is told the type it coerces to instead, and the narrowing is reported.
    if (side === "input" && defField(def, "coerce") === true) {
      this.report.narrowed.push({
        at,
        why: `z.coerce.${def.type}() — zod infers its input as unknown`
      });
      return def.type === "date" ? atom("Date") : this.node(withoutCoerce(schema), at);
    }
    switch (def.type) {
      case "string":
        return atom("string");
      case "number":
      case "int":
      case "nan":
        return atom("number");
      case "boolean":
      case "success":
        return atom("boolean");
      case "bigint":
        return atom("bigint");
      case "symbol":
        return atom("symbol");
      case "null":
        return atom("null");
      case "undefined":
        return UNDEFINED;
      case "void":
        return atom("void");
      case "never":
        return NEVER;
      case "unknown":
        return UNKNOWN;
      case "any":
        return this.opaque(at, "z.any() infers `any`, which this SDK never publishes");
      case "date":
        return atom(side === "output" ? "string" : "Date");
      case "file":
        return atom("File");
      case "template_literal":
        return this.opaque(at, "a template literal type is not reconstructed");
      case "custom":
        return this.opaque(at, "z.custom<T>() carries T only at compile time");
      case "transform":
        return side === "input"
          ? UNKNOWN
          : this.opaque(at, "a transform's output is its function's return type");
      case "function":
        return this.opaque(at, "a function schema has no JSON shape");
      case "promise":
        return this.opaque(at, "a promise schema has no JSON shape");
      case "map":
      case "set":
        return this.opaque(at, `a ${def.type} schema has no JSON shape`);

      case "literal": {
        const values = defField(def, "values");
        if (!Array.isArray(values)) throw new Error("zod-to-ts: literal without values");
        return union(values.map((v: unknown) => atom(literalText(v))));
      }
      case "enum": {
        const entries = defField(def, "entries");
        if (typeof entries !== "object" || entries === null) {
          throw new Error("zod-to-ts: enum without entries");
        }
        return union(Object.values(entries).map((v: unknown) => atom(literalText(v))));
      }

      case "optional":
        return union([this.node(child(def, "innerType"), at), UNDEFINED]);
      case "nullable":
        return union([this.node(child(def, "innerType"), at), atom("null")]);
      case "nonoptional":
        return withoutUndefined(this.node(child(def, "innerType"), at));
      case "default":
      case "prefault": {
        const inner = this.node(child(def, "innerType"), at);
        return side === "output" ? withoutUndefined(inner) : union([inner, UNDEFINED]);
      }
      case "catch":
        return this.node(child(def, "innerType"), at);
      case "readonly":
        return this.readonly(this.node(child(def, "innerType"), at));
      case "pipe": {
        if (side === "output") return this.node(child(def, "out"), at);
        const inner = child(def, "in");
        // `z.preprocess(fn, S)` is a pipe from a transform into S: zod infers its
        // input as the transform's, `unknown`. A caller is told S's input instead.
        if (defOf(inner).type === "transform") {
          this.report.narrowed.push({
            at,
            why: "z.preprocess() — zod infers its input as unknown"
          });
          return this.node(child(def, "out"), at);
        }
        return this.node(inner, at);
      }
      case "lazy":
        return this.lazy(schema, def, at);

      case "array":
        return { k: "array", el: this.node(child(def, "element"), `${at}[]`), readonly: false };
      case "tuple": {
        const items = defField(def, "items");
        if (!Array.isArray(items)) throw new Error("zod-to-ts: tuple without items");
        const restSchema = defField(def, "rest");
        const rest = isZod(restSchema) ? this.node(restSchema, `${at}[…]`) : null;
        return {
          k: "tuple",
          items: items.map((item: unknown, i: number) => {
            if (!isZod(item)) throw new Error("zod-to-ts: tuple item is not a schema");
            return this.node(item, `${at}[${i}]`);
          }),
          rest,
          readonly: false
        };
      }
      case "union": {
        const options = defField(def, "options");
        if (!Array.isArray(options)) throw new Error("zod-to-ts: union without options");
        return union(
          options.map((option: unknown) => {
            if (!isZod(option)) throw new Error("zod-to-ts: union option is not a schema");
            return this.node(option, at);
          })
        );
      }
      case "intersection":
        return intersect(
          [this.node(child(def, "left"), at), this.node(child(def, "right"), at)],
          side === "output"
        );
      case "record":
        return {
          k: "record",
          key: this.node(child(def, "keyType"), `${at}{key}`),
          value: this.node(child(def, "valueType"), `${at}{value}`),
          // `z.partialRecord` — zod infers `Partial<Record<K, V>>`.
          partial: defField(def, "partial") === true
        };
      case "object":
        return this.object(def, at);
      default:
        return this.opaque(at, `unhandled zod type "${def.type}"`);
    }
  }

  private readonly(node: Node): Node {
    if (node.k === "array" || node.k === "tuple" || node.k === "object") {
      return { ...node, readonly: true };
    }
    return node;
  }

  private object(def: ZodDef, at: string): Node {
    const shape = defField(def, "shape");
    if (typeof shape !== "object" || shape === null) {
      throw new Error("zod-to-ts: object without shape");
    }
    const props: Prop[] = [];
    for (const [name, field] of Object.entries(shape)) {
      if (!isZod(field)) throw new Error(`zod-to-ts: ${at}.${name} is not a schema`);
      const flag = this.side === "output" ? field._zod.optout : inputOptin(field);
      props.push({
        name,
        optional: flag === "optional" || flag === "defaulted",
        type: this.node(field, `${at}.${name}`)
      });
    }
    const catchallSchema = defField(def, "catchall");
    const catchall = isZod(catchallSchema) ? catchallSchema : null;
    const catchallType = catchall ? defOf(catchall).type : null;
    // A strict object's catchall is `never`: nothing extra is accepted, so no
    // index signature. A loose one's is `unknown`.
    const index =
      catchall === null || catchallType === "never" ? null : this.node(catchall, `${at}{…}`);
    if (props.length === 0 && index === null) {
      return atom("Record<string, never>");
    }
    return { k: "object", props, index, readonly: false };
  }

  private lazy(schema: ZodLike, def: ZodDef, at: string): Node {
    // Reported on EVERY reference, not only the first: each slot that reaches the
    // alias inherits the same unverifiable inference.
    this.report.opaque.push({
      at,
      why:
        "a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and " +
        "the runtime does not carry the annotation — rendered from its runtime shape"
    });
    const known = this.lazyNames.get(schema);
    if (known) return atom(known);
    const getter = defField(def, "getter");
    if (typeof getter !== "function") throw new Error("zod-to-ts: lazy without getter");
    const name = `${this.lazyPrefix}${this.lazyNames.size + 1}`;
    this.lazyNames.set(schema, name);
    const inner: unknown = getter();
    if (!isZod(inner)) throw new Error("zod-to-ts: lazy getter returned a non-schema");
    const body = print(this.node(inner, at), "");
    this.lazyBodies.push({ name, text: body });
    return atom(name);
  }
}
