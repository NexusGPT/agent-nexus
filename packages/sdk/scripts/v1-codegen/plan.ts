import type { V1DescriptorView, V1Domain } from "./contract-domains";
import {
  defField,
  inputOptin,
  isZod,
  type OpaqueSpot,
  type Side,
  type ZodLike,
  ZodTypeRenderer
} from "./zod-to-ts";

/**
 * Everything the three renderers need, computed ONCE from the contract so the
 * types module, the resource module and the equality oracle cannot disagree
 * about a name, a slot or a paging decision.
 */

/** A request or response slot of one descriptor. */
export type SlotKind = "PathVars" | "Params" | "Body" | "Response";

/** One emitted type alias. */
export interface TypeSlot {
  /** Alias name in the types module — `AssetGetResponse`. */
  alias: string;
  /** Which descriptor slot it renders, or `Item` for a paged element. */
  slot: SlotKind | "Item";
  side: Side;
  /** The alias's right-hand side: a type literal, or another alias it shares a schema with. */
  text: string;
  /** Where rendering declined to assert a shape. Empty means fully rendered. */
  opaque: OpaqueSpot[];
  /** Where a request type is deliberately narrower than zod's inference. */
  narrowed: OpaqueSpot[];
}

/** How a method calls the HTTP client and what it returns. */
export type CallShape =
  | { kind: "json"; result: string }
  | { kind: "page"; item: string }
  | { kind: "raw" }
  // A route that DECLARES it writes no body (`noResponse`) resolves to `void`;
  // one that declares neither a body nor its absence stays `unknown`.
  | { kind: "none"; because: string }
  | { kind: "unknown"; because: string };

/** One generated method. */
export interface MethodPlan {
  descriptor: V1DescriptorView;
  methodName: string;
  pathParams: { name: string; type: string }[];
  /** Body alias, and whether a caller may omit it. */
  body: { alias: string; optional: boolean } | null;
  /** Query alias, and whether a caller may omit it. */
  params: { alias: string; optional: boolean } | null;
  multipart: { field: string; multiple: boolean } | null;
  call: CallShape;
}

/** One generated resource class. */
export interface DomainPlan {
  domain: V1Domain;
  className: string;
  propertyName: string;
  methods: MethodPlan[];
}

export interface V1Plan {
  domains: DomainPlan[];
  types: TypeSlot[];
  hoisted: { name: string; text: string }[];
}

function pascal(file: string): string {
  return file
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function camel(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function fieldSchema(object: ZodLike | undefined, field: string): ZodLike | undefined {
  if (!object) return undefined;
  const def = object._zod.def;
  if (def.type !== "object") return undefined;
  const shape = defField(def, "shape");
  if (typeof shape !== "object" || shape === null) return undefined;
  const value: unknown = Reflect.get(shape, field);
  return isZod(value) ? value : undefined;
}

function objectKeys(object: ZodLike | undefined): string[] {
  if (!object) return [];
  const def = object._zod.def;
  if (def.type !== "object") return [];
  const shape = defField(def, "shape");
  return typeof shape === "object" && shape !== null ? Object.keys(shape) : [];
}

/**
 * The array element a GET returns, when the route is a PAGE.
 *
 * A v1 list handler calls `createApiSuccess(items, meta)`, so `data` on the wire
 * is the bare array and the paging metadata rides the envelope — which is exactly
 * what `HttpClient.requestPage` reads. A route is a page when it is a GET, its
 * declared `Response` is an array, and its query declares `page`.
 *
 * `limit` alone is NOT a page signal, and treating it as one was measured wrong:
 * `PhoneNumberSearchAvailable` and `ConversationSearch` take a `limit` and return
 * one bounded array with no envelope `meta`, and the hand-written resources call
 * them with `request<T[]>`. An array GET with no `page` stays `request<T[]>`.
 */
function pagedElement(d: V1DescriptorView): ZodLike | null {
  if (d.method !== "GET" || !d.Response) return null;
  const def = d.Response._zod.def;
  if (def.type !== "array") return null;
  if (!objectKeys(d.Params).includes("page")) return null;
  const element: unknown = defField(def, "element");
  return isZod(element) ? element : null;
}

/** Every key of an object schema may be omitted by the caller (input side). */
function allOptional(object: ZodLike): boolean {
  const def = object._zod.def;
  const own = inputOptin(object);
  if (own === "optional" || own === "defaulted") return true;
  if (def.type !== "object") return false;
  const shape = defField(def, "shape");
  if (typeof shape !== "object" || shape === null) return false;
  return Object.values(shape).every(
    (field: unknown) =>
      isZod(field) && (inputOptin(field) === "optional" || inputOptin(field) === "defaulted")
  );
}

export function planV1(domains: V1Domain[]): V1Plan {
  const renderers: Record<Side, ZodTypeRenderer> = {
    input: new ZodTypeRenderer("input", "V1RecursiveInput"),
    output: new ZodTypeRenderer("output", "V1RecursiveOutput")
  };
  const types: TypeSlot[] = [];
  // One alias per (schema object, side): a schema the contract reuses across
  // routes is written once and every later slot aliases the first name.
  const firstAlias = new Map<ZodLike, Partial<Record<Side, string>>>();

  const emit = (alias: string, slot: TypeSlot["slot"], side: Side, schema: ZodLike): string => {
    const prior = firstAlias.get(schema)?.[side];
    if (prior) {
      const first = types.find((t) => t.alias === prior);
      types.push({
        alias,
        slot,
        side,
        text: prior,
        opaque: first?.opaque ?? [],
        narrowed: first?.narrowed ?? []
      });
      return alias;
    }
    const { text, report } = renderers[side].render(schema);
    firstAlias.set(schema, { ...firstAlias.get(schema), [side]: alias });
    types.push({ alias, slot, side, text, opaque: report.opaque, narrowed: report.narrowed });
    return alias;
  };

  const plans: DomainPlan[] = domains.map((domain) => {
    const methods = domain.descriptors.map((d): MethodPlan => {
      const pathParams = [...d.path.matchAll(/:([A-Za-z0-9_]+)/g)].map((m) => {
        const schema = fieldSchema(d.PathVars, m[1]);
        return {
          name: m[1],
          type: schema ? renderers.input.render(schema).text : "string"
        };
      });
      if (d.PathVars) emit(`${d.name}PathVars`, "PathVars", "input", d.PathVars);
      const body = d.Body
        ? { alias: emit(`${d.name}Body`, "Body", "input", d.Body), optional: allOptional(d.Body) }
        : null;
      const params = d.Params
        ? {
            alias: emit(`${d.name}Params`, "Params", "input", d.Params),
            optional: allOptional(d.Params)
          }
        : null;

      let call: CallShape;
      if (d.rawResponse) {
        call = { kind: "raw" };
      } else if (d.Response) {
        const response = emit(`${d.name}Response`, "Response", "output", d.Response);
        const element = pagedElement(d);
        call = element
          ? { kind: "page", item: emit(`${d.name}Item`, "Item", "output", element) }
          : { kind: "json", result: response };
      } else if (d.noResponse) {
        call = { kind: "none", because: d.noResponse.because };
      } else {
        call = { kind: "unknown", because: "no response schema" };
      }

      return {
        descriptor: d,
        methodName: camel(d.name),
        pathParams,
        body,
        params,
        multipart: d.multipart ?? null,
        call
      };
    });
    return {
      domain,
      className: `V1${pascal(domain.file)}`,
      propertyName: camel(pascal(domain.file)),
      methods
    };
  });

  return {
    domains: plans,
    types,
    hoisted: [...renderers.input.hoisted(), ...renderers.output.hoisted()]
  };
}
