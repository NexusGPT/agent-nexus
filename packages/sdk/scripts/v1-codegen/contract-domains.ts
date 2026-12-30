import "@nexusgpt/config/lib/public-api-v1-reads-source.cjs";

import { V1_CONTRACT_DOMAINS, ZPublicApiV1 } from "@nexusgpt/types/public-api-v1";

import type { ZodLike } from "./zod-to-ts";

/**
 * The v1 contract, read as DOMAINS, because a domain is what becomes one generated
 * resource class. `V1_CONTRACT_DOMAINS` is the contract package's own grouping; this
 * reads it through the package's published entry and never through its files, so the
 * generator runs in any repository that installs the package.
 *
 * The grouping is not trusted to be complete: {@link loadV1Domains} REFUSES unless the
 * union of the domains is exactly `ZPublicApiV1`'s key set, in both directions, so a
 * generated client can never silently disagree with the contract the server validates
 * against.
 */
/** One descriptor, as far as the generator reads one. */
export interface V1DescriptorView {
  name: string;
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  PathVars?: ZodLike;
  Params?: ZodLike;
  Body?: ZodLike;
  Response?: ZodLike;
  rawResponse?: { contentTypes: readonly string[] };
  noResponse?: { because: string };
  multipart?: { field: string; multiple: boolean };
  longRunning?: { because: string };
  /** What the route does with an `Idempotency-Key`; absent, it remembers none. */
  idempotencyKey?: "replayed" | "own";
}

/** One contract file. */
export interface V1Domain {
  /** File stem — `analytics-reports`. */
  file: string;
  /** The exported object's name — `ZAnalyticsReports`. */
  exportName: string;
  descriptors: V1DescriptorView[];
}

const METHODS = new Set(["GET", "POST", "PUT", "PATCH", "DELETE"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isSchema(value: unknown): value is ZodLike {
  if (!isRecord(value) || !isRecord(value._zod)) return false;
  const def = value._zod.def;
  return isRecord(def) && typeof def.type === "string";
}

function isMethod(value: string): value is V1DescriptorView["method"] {
  return METHODS.has(value);
}

function asSchema(value: unknown, where: string): ZodLike | undefined {
  if (value === undefined) return undefined;
  if (isSchema(value)) return value;
  throw new Error(`${where} is present and is not a Zod schema`);
}

function toDescriptor(name: string, raw: unknown): V1DescriptorView | null {
  if (!isRecord(raw)) return null;
  const { method, path: routePath } = raw;
  if (typeof method !== "string" || typeof routePath !== "string") return null;
  if (!isMethod(method)) throw new Error(`${name}: unknown HTTP method ${method}`);
  const view: V1DescriptorView = {
    name,
    method,
    path: routePath,
    PathVars: asSchema(raw.PathVars, `${name}.PathVars`),
    Params: asSchema(raw.Params, `${name}.Params`),
    Body: asSchema(raw.Body, `${name}.Body`),
    Response: asSchema(raw.Response, `${name}.Response`)
  };
  const { rawResponse, noResponse, multipart, longRunning, idempotencyKey } = raw;
  if (isRecord(rawResponse) && Array.isArray(rawResponse.contentTypes)) {
    view.rawResponse = { contentTypes: rawResponse.contentTypes.map(String) };
  }
  if (isRecord(noResponse) && typeof noResponse.because === "string") {
    view.noResponse = { because: noResponse.because };
  }
  if (isRecord(multipart) && typeof multipart.field === "string") {
    view.multipart = { field: multipart.field, multiple: multipart.multiple === true };
  }
  if (longRunning !== undefined) {
    if (!isRecord(longRunning) || typeof longRunning.because !== "string") {
      throw new Error(`${name}.longRunning is present and says no reason`);
    }
    view.longRunning = { because: longRunning.because };
  }
  if (idempotencyKey !== undefined) {
    if (idempotencyKey !== "replayed" && idempotencyKey !== "own") {
      throw new Error(`${name}.idempotencyKey is present and is no meaning this generator knows`);
    }
    view.idempotencyKey = idempotencyKey;
  }
  return view;
}

/** Every domain, in file-name order, each descriptor in declaration order. */
export async function loadV1Domains(): Promise<V1Domain[]> {
  const domains = Object.entries(V1_CONTRACT_DOMAINS).map(([file, parts]): V1Domain => {
    const exports = Object.entries(parts);
    if (exports.length !== 1) {
      throw new Error(`${file}: expected exactly one descriptor object, found ${exports.length}`);
    }
    const [exportName, value] = exports[0];
    const descriptors = Object.entries(value)
      .map(([name, raw]) => toDescriptor(name, raw))
      .filter((d): d is V1DescriptorView => d !== null);
    return { file, exportName, descriptors };
  });
  if (domains.length === 0) throw new Error("the contract package declares no domain");
  // By file name, extension included: `analytics-reports.ts` sorts before `analytics.ts`. The
  // generated client is in this order, and another one would rewrite it for nothing.
  domains.sort((a, b) => (`${a.file}.ts` < `${b.file}.ts` ? -1 : 1));

  assertCovers(domains);
  return domains;
}

/** The domains are exactly the contract — no route missing, none extra, none twice. */
function assertCovers(domains: V1Domain[]): void {
  const fromDomains = domains.flatMap((d) => d.descriptors.map((x) => x.name));
  const twice = fromDomains.filter((n, i) => fromDomains.indexOf(n) !== i);
  const contract = new Set(
    Object.entries(ZPublicApiV1 as Record<string, unknown>)
      .filter(([, d]) => isRecord(d) && typeof d.path === "string")
      .map(([name]) => name)
  );
  const seen = new Set(fromDomains);
  const missing = [...contract].filter((n) => !seen.has(n));
  const extra = fromDomains.filter((n) => !contract.has(n));
  if (twice.length || missing.length || extra.length) {
    throw new Error(
      "the contract files do not partition ZPublicApiV1 — " +
        `declared twice: [${twice.join(", ")}], ` +
        `in ZPublicApiV1 but no file: [${missing.join(", ")}], ` +
        `in a file but not in ZPublicApiV1: [${extra.join(", ")}]`
    );
  }
}
