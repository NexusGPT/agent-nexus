// Every `!` below follows an explicit bounds or length check, or a regex match already
// tested for null. A widening `?? ""` would turn an impossible index into a SILENTLY
// EMPTY value, the exact false green this scanner exists to prevent.
/* eslint-disable @typescript-eslint/no-non-null-assertion -- see the note above */

import { ZPublicApiV1 } from "@nexusgpt/types/public-api-v1";

export interface ZodLike {
  safeParse(value: unknown): { success: boolean; error?: unknown };
}

export interface Descriptor {
  readonly name: string;
  readonly method: string;
  readonly path: string;
  readonly Body?: ZodLike;
  readonly Params?: ZodLike;
  readonly PathVars?: ZodLike;
}

/** The Public API v1 descriptors, keyed `METHOD <contract path>`. */
export function descriptorIndex(): Map<string, Descriptor> {
  const index = new Map<string, Descriptor>();
  for (const [name, value] of Object.entries(
    ZPublicApiV1 as Record<string, Omit<Descriptor, "name">>
  )) {
    if (typeof value?.method !== "string" || typeof value?.path !== "string") continue;
    index.set(`${value.method.toUpperCase()} ${value.path}`, { ...value, name });
  }
  if (index.size === 0) throw new Error("ZPublicApiV1 yielded no descriptors");
  return index;
}

/**
 * `HttpClient` sends to `${baseUrl}/api/public/v1${path}`, and the contract
 * declares `/public/v1/…`. One prefix separates the two, written once.
 */
const CONTRACT_PREFIX = "/public/v1";

/**
 * The descriptor for one SDK route, matched SEGMENT BY SEGMENT.
 *
 * The SDK writes `/folders/${folderId}` and the contract writes
 * `/public/v1/folders/:folderId`, so the two agree exactly once a `${…}` slot and
 * a `:var` are both read as "one variable segment". EXACT, deliberately: an
 * earlier prefix-tolerant version matched three commands onto a sibling route's
 * descriptor and judged their examples against the wrong schema.
 *
 * ⚠️ A SEGMENT CAN CARRY A TRAILING INTERPOLATION THAT IS NOT PART OF THE PATH.
 * A hand-written SDK path that appends its query inside the template — the shape
 * `` `/tools/${id}/initiate-client-credentials${query}` `` — has a last segment
 * reading `initiate-client-credentials${query}`: not a variable (it does not
 * START with `${`) and not equal to the contract's literal either, so an exact
 * comparison reports a command whose route plainly exists as having NO DESCRIPTOR.
 * {@link pathLiteral} takes the part before the first `${`, which is the real
 * segment. A segment that IS a slot is untouched, so `${id}${query}` still reads
 * as one variable and still matches a `:var`.
 */
export function descriptorFor(
  index: Map<string, Descriptor>,
  route: { method: string; path: string }
): Descriptor | undefined {
  const want = `${CONTRACT_PREFIX}${route.path}`.replace(/\/$/, "").split("/");
  for (const d of index.values()) {
    if (d.method !== route.method) continue;
    const got = d.path.replace(/\/$/, "").split("/");
    if (got.length !== want.length) continue;
    let ok = true;
    for (let i = 0; i < want.length && ok; i++) {
      const w = want[i]!;
      const g = got[i]!;
      const wVar = w.startsWith("${") || w.startsWith(":");
      const gVar = g.startsWith(":");
      ok = wVar || gVar ? wVar && gVar : pathLiteral(w) === g;
    }
    if (ok) return d;
  }
  return undefined;
}

/**
 * The literal part of a path segment, dropping a trailing `${…}` interpolation.
 *
 * Only reached for a segment that is NOT itself a slot, so this cannot turn a
 * variable into a literal — `descriptorFor` has already decided that above.
 */
function pathLiteral(segment: string): string {
  const at = segment.indexOf("${");
  return at === -1 ? segment : segment.slice(0, at);
}

/** The `:pathVar` names a descriptor path declares, in order. */
export function pathVarsOf(descriptor: Descriptor): string[] {
  return descriptor.path
    .split("/")
    .filter((s) => s.startsWith(":"))
    .map((s) => s.slice(1));
}
