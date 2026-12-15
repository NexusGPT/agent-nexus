import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { ZPublicApiV1 } from "../../../types/src/api/public/v1/contract";
import type { ZodLike } from "./zod-to-ts";

/**
 * The v1 contract, read as DOMAINS — one per file under
 * `packages/types/src/api/public/v1/contract/` — because a domain is what becomes
 * one generated resource class.
 *
 * `ZPublicApiV1` is the flat spread of those files and loses the grouping, and the
 * domain objects are not exported from any entry, so they are read off the
 * directory. The directory is not trusted to be complete: {@link loadV1Domains}
 * REFUSES unless the union of the domains is exactly `ZPublicApiV1`'s key set, in
 * both directions — a stray file, a domain left out of the spread, or a renamed
 * export would otherwise give a generated client that silently disagrees with the
 * contract the server validates against.
 *
 * The import is RELATIVE into `packages/types/src`, for the same reason
 * `../response-contract.project.ts`'s is: this file lives in `scripts/`, which the
 * published build never reads.
 */

const CONTRACT_DIR = path.resolve(__dirname, "../../../types/src/api/public/v1/contract");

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
  const { rawResponse, noResponse, multipart, longRunning } = raw;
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
  return view;
}

/** Every domain file, in file-name order, each descriptor in declaration order. */
export async function loadV1Domains(): Promise<V1Domain[]> {
  const files = fs
    .readdirSync(CONTRACT_DIR)
    .filter((f) => f.endsWith(".ts") && f !== "index.ts" && !f.endsWith(".test.ts"))
    .sort();
  if (files.length === 0) throw new Error(`no contract files under ${CONTRACT_DIR}`);

  const domains: V1Domain[] = [];
  for (const file of files) {
    const mod: Record<string, unknown> = await import(
      pathToFileURL(path.join(CONTRACT_DIR, file)).href
    );
    const exports: [string, Record<string, unknown>][] = [];
    for (const [key, value] of Object.entries(mod)) {
      if (key.startsWith("Z") && isRecord(value)) exports.push([key, value]);
    }
    if (exports.length !== 1) {
      throw new Error(
        `${file}: expected exactly one Z-prefixed descriptor object, found ` +
          `${exports.length} (${exports.map(([k]) => k).join(", ")})`
      );
    }
    const [exportName, value] = exports[0];
    const descriptors = Object.entries(value)
      .map(([name, raw]) => toDescriptor(name, raw))
      .filter((d): d is V1DescriptorView => d !== null);
    domains.push({ file: file.replace(/\.ts$/, ""), exportName, descriptors });
  }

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
