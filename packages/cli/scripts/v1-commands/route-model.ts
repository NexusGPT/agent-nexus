import type { DomainPlan, MethodPlan, V1Plan } from "../../../sdk/scripts/v1-codegen/plan";
import {
  defField,
  inputOptin,
  isZod,
  type ZodLike,
  ZodTypeRenderer
} from "../../../sdk/scripts/v1-codegen/zod-to-ts";
import { operationNames } from "./naming";

/**
 * One `nexus v1` leaf, as DATA — everything the renderer needs, computed from the
 * SDK generator's own plan so the CLI can never spell a domain, a method, a path
 * or an argument order differently from `client.v1`.
 *
 * ── Why the leaf sends through the raw HTTP client, not the typed method ─────
 *
 * Calling `client.v1.<domain>.<method>(body)` needs the command-line JSON narrowed
 * to the SDK's request type, and the only cast-free way to narrow it is the
 * route's own Zod schema at RUNTIME. That means `@nexus/types` inside the
 * published binary, which `src/wire-types-bundle.test.ts` refuses: measured with
 * tsup's settings, the contract-validated tables took `dist/index.js` from
 * 3,165,388 to 5,412,466 bytes (+71%, Zod and the Prisma enums), against
 * 3,492,385 (+10.3%) for these. So the entry carries the request's SHAPE, the
 * leaf sends it through the same raw `HttpClient` `nexus api` uses, the server
 * validates as it does for every hand-written command — and the entry names its
 * `client.v1` method under `satisfies keyof`, so a renamed SDK method is a CLI
 * typecheck error rather than a command that silently drifts.
 */

/** How a query key is typed on the command line. */
export type FlagKind =
  | { kind: "string" }
  | { kind: "number" }
  | { kind: "boolean" }
  | { kind: "date" }
  | { kind: "choice"; choices: string[] }
  | { kind: "list"; of: "string" | "number" }
  | { kind: "json" };

export interface QueryFlag {
  key: string;
  flag: string;
  required: boolean;
  type: FlagKind;
}

export interface V1RouteModel {
  route: string;
  domainFile: string;
  domainProperty: string;
  operation: string;
  methodName: string;
  httpMethod: string;
  /** Path relative to `/public/v1`, as the contract declares it. */
  path: string;
  pathParams: string[];
  query: { optional: boolean; flags: QueryFlag[] | null } | null;
  body: { optional: boolean } | null;
  upload: { multiple: boolean; field: string } | null;
  call: MethodPlan["call"]["kind"];
  /** The contract declares `longRunning`: the route runs a model or a third party before it answers. */
  longRunning: boolean;
  /** One runnable invocation, values sampled from the contract — see {@link exampleOf}. */
  example: string;
}

const PUBLIC_V1 = "/public/v1";

/** Unwrap the wrappers that do not change which keys an object carries. */
function objectShape(schema: ZodLike): Record<string, ZodLike> | null {
  const def = schema._zod.def;
  if (def.type === "optional" || def.type === "default" || def.type === "nullable") {
    const inner = defField(def, "innerType");
    return isZod(inner) ? objectShape(inner) : null;
  }
  if (def.type === "pipe") {
    const into = defField(def, "out");
    const from = defField(def, "in");
    if (isZod(from) && from._zod.def.type !== "transform") return objectShape(from);
    return isZod(into) ? objectShape(into) : null;
  }
  if (def.type !== "object") return null;
  const shape = defField(def, "shape");
  if (typeof shape !== "object" || shape === null) return null;
  const fields: Record<string, ZodLike> = {};
  for (const [key, value] of Object.entries(shape)) {
    if (!isZod(value)) return null;
    fields[key] = value;
  }
  return fields;
}

function stripNullish(text: string): string[] {
  return text
    .split("|")
    .map((part) => part.trim())
    .filter((part) => part !== "undefined" && part !== "null" && part !== "");
}

/** The CLI flag kind, read off the SDK's own rendering of the field's request type. */
export function flagKindOf(text: string): FlagKind {
  if (text.includes("\n") || text.includes("{")) return { kind: "json" };
  const parts = stripNullish(text);
  if (parts.length === 0) return { kind: "json" };
  if (parts.every((p) => /^"[^"]*"$/.test(p))) {
    return { kind: "choice", choices: parts.map((p) => p.slice(1, -1)) };
  }
  if (parts.length === 1) {
    const [only] = parts;
    if (only === "string") return { kind: "string" };
    if (only === "number") return { kind: "number" };
    if (only === "boolean") return { kind: "boolean" };
    if (only === "Date") return { kind: "date" };
    const element =
      /^(?:readonly )?(\w+)\[\]$/.exec(only)?.[1] ?? /^\(([^)]*)\)\[\]$/.exec(only)?.[1];
    if (element === "string" || element === "number") return { kind: "list", of: element };
    if (element !== undefined && element.split("|").every((p) => /^"[^"]*"$/.test(p.trim()))) {
      return { kind: "list", of: "string" };
    }
  }
  if (parts.includes("string") && parts.every((p) => p === "string" || /^"[^"]*"$/.test(p))) {
    return { kind: "string" };
  }
  // `string | string[]` — a route accepting `?k=a,b` and `?k=a&k=b` alike. A
  // repeatable flag sends the second form, which every such schema accepts.
  if (parts.every((p) => p === "string" || p === "string[]" || p === "readonly string[]")) {
    return { kind: "list", of: "string" };
  }
  return { kind: "json" };
}

function kebab(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/_/g, "-")
    .toLowerCase();
}

/**
 * Flags the leaf registers itself, plus the root program's globals from
 * `buildRootProgram` in `src/index.ts`. A query key spelled like a global never
 * receives its value — the root parses its own options across all of argv first
 * (that file's header has the measurement) — so it is refused here, at
 * generation time, rather than found as a silently-empty flag.
 */
export const RESERVED_FLAGS: ReadonlySet<string> = new Set([
  "body",
  "file",
  "output",
  "query-json",
  "help",
  "version",
  "json",
  "api-key",
  "base-url",
  "api-region",
  "dashboard-url",
  "profile",
  "timeout",
  "auto-update",
  "no-auto-update"
]);

/** The UUID the hand-written commands' examples use, a valid v4. */
const SAMPLE_UUID = "11111111-1111-4111-8111-111111111111";

function unwrapped(schema: ZodLike): ZodLike {
  const def = schema._zod.def;
  const inner =
    def.type === "optional" || def.type === "default" || def.type === "nullable"
      ? defField(def, "innerType")
      : def.type === "pipe"
        ? defField(def, "out")
        : undefined;
  return isZod(inner) ? unwrapped(inner) : schema;
}

function formatOf(schema: ZodLike): string | undefined {
  const def = schema._zod.def;
  const own = defField(def, "format");
  if (typeof own === "string") return own;
  const checks = defField(def, "checks");
  if (!Array.isArray(checks)) return undefined;
  for (const check of checks) {
    if (isZod(check)) {
      const format = defField(check._zod.def, "format");
      if (typeof format === "string") return format;
    }
  }
  return undefined;
}

/**
 * A value the route's own schema accepts for this slot — so a generated example
 * is runnable, and `help-truth`'s path- and flag-id rules judge it against the
 * contract and find it true. Falls back to a plain word where the schema fixes
 * no format.
 */
function sampleFor(schema: ZodLike | undefined, name: string): string {
  if (schema === undefined) return /ids?$/i.test(name) ? SAMPLE_UUID : "example";
  const inner = unwrapped(schema);
  const def = inner._zod.def;
  // Descend to the value a single slot carries: an array's element, a union's
  // first option. `unwrapped` already prefers a pipe's VALIDATED side, so a
  // split-then-validate schema samples what it validates, not what it splits.
  if (def.type === "array") {
    const element = defField(def, "element");
    return sampleFor(isZod(element) ? element : undefined, name);
  }
  if (def.type === "union") {
    const options = defField(def, "options");
    const first: unknown = Array.isArray(options) ? options[0] : undefined;
    return sampleFor(isZod(first) ? first : undefined, name);
  }
  if (def.type === "enum") {
    const entries = defField(def, "entries");
    const first =
      typeof entries === "object" && entries !== null ? Object.values(entries)[0] : undefined;
    if (typeof first === "string" || typeof first === "number") return String(first);
  }
  if (def.type === "number" || def.type === "int") return "1";
  if (def.type === "boolean") return "true";
  switch (formatOf(inner)) {
    case "uuid":
    case "guid":
      return SAMPLE_UUID;
    case "email":
      return "ada@example.com";
    case "datetime":
      return "2026-01-01T00:00:00.000Z";
    case "url":
      return "https://example.com";
    default:
      return /ids?$/i.test(name) ? SAMPLE_UUID : "example";
  }
}

function flagSample(flag: QueryFlag, schema: ZodLike | undefined): string {
  switch (flag.type.kind) {
    case "choice":
      return flag.type.choices[0] ?? "example";
    case "number":
      return "1";
    case "boolean":
      return "true";
    case "date":
      return "2026-01-01T00:00:00.000Z";
    case "json":
      return "'{}'";
    default:
      return sampleFor(schema, flag.key);
  }
}

/** `nexus v1 <domain> <operation>` with every positional and every REQUIRED input filled. */
function exampleOf(model: Omit<V1RouteModel, "example">, method: MethodPlan): string {
  const d = method.descriptor;
  const pathShape = d.PathVars ? objectShape(d.PathVars) : null;
  const queryShape = d.Params ? objectShape(d.Params) : null;
  const parts = ["nexus", "v1", model.domainFile, model.operation];
  for (const name of model.pathParams) parts.push(sampleFor(pathShape?.[name], name));
  for (const flag of model.query?.flags ?? []) {
    if (flag.required) parts.push(`--${flag.flag}`, flagSample(flag, queryShape?.[flag.key]));
  }
  if (model.query !== null && model.query.flags === null && !model.query.optional) {
    parts.push("--query-json", "./query.json");
  }
  if (model.upload !== null)
    parts.push("--file", model.upload.multiple ? "./a.pdf ./b.pdf" : "./file.pdf");
  if (model.body !== null && !model.body.optional) parts.push("--body", "./body.json");
  return parts.join(" ");
}

function queryFlags(route: string, params: ZodLike): QueryFlag[] | null {
  const shape = objectShape(params);
  if (shape === null) return null;
  const renderer = new ZodTypeRenderer("input", "V1QueryFlag");
  return Object.entries(shape).map(([key, schema]) => {
    const flag = kebab(key);
    if (RESERVED_FLAGS.has(flag)) {
      throw new Error(`${route}: query key \`${key}\` would shadow the reserved flag --${flag}`);
    }
    const optin = inputOptin(schema);
    const type = flagKindOf(renderer.render(schema).text);
    return {
      key,
      flag,
      required: optin !== "optional" && optin !== "defaulted",
      type
    };
  });
}

function routeModel(domain: DomainPlan, method: MethodPlan, operation: string): V1RouteModel {
  const d = method.descriptor;
  if (!d.path.startsWith(PUBLIC_V1)) {
    throw new Error(`${d.name}: path ${d.path} is not under ${PUBLIC_V1}`);
  }
  const model: Omit<V1RouteModel, "example"> = {
    route: d.name,
    domainFile: domain.domain.file,
    domainProperty: domain.propertyName,
    operation,
    methodName: method.methodName,
    httpMethod: d.method,
    path: d.path.slice(PUBLIC_V1.length),
    pathParams: method.pathParams.map((p) => p.name),
    query:
      method.params && d.Params
        ? { optional: method.params.optional, flags: queryFlags(d.name, d.Params) }
        : null,
    body: method.body ? { optional: method.body.optional } : null,
    upload: method.multipart,
    call: method.call.kind,
    longRunning: d.longRunning !== undefined
  };
  return { ...model, example: exampleOf(model, method) };
}

/** Every route, grouped by domain in the SDK plan's own order. */
export function buildRouteModels(plan: V1Plan): { domain: DomainPlan; routes: V1RouteModel[] }[] {
  return plan.domains.map((domain) => {
    const names = operationNames(
      domain.domain.file,
      domain.methods.map((m) => m.descriptor.name)
    );
    return {
      domain,
      routes: domain.methods.map((method) => {
        const operation = names.get(method.descriptor.name);
        if (operation === undefined)
          throw new Error(`${method.descriptor.name}: no operation name`);
        return routeModel(domain, method, operation);
      })
    };
  });
}
