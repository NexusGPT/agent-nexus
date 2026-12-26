import { PROXY_STATUSES, TOO_MANY_REQUESTS } from "./retry-policy";
import { IDEMPOTENT_WRITES } from "./v1/idempotent-writes.generated";

/**
 * When a POST or PATCH may be sent again.
 *
 * A 502 after a write does not say whether the write happened. On a route that remembers an
 * `Idempotency-Key` the question does not matter: the client names the write once, sends that
 * name with every attempt, and the server gives a repeat the first answer instead of writing
 * twice. Two things have to be true first, and each is asked of whoever knows it:
 *
 *  - the CONTRACT remembers keys on this route, which decides whether a key is sent at all
 *    ({@link IDEMPOTENT_WRITES}, generated from it);
 *  - the SERVER being called does, which decides whether the write is sent again. It lists its
 *    own routes on `GET /me`; one that lists none is never sent a write twice.
 */

export const IDEMPOTENCY_KEY_HEADER = "Idempotency-Key";

/** Header names carry no case, and a caller may have typed any. */
export const isKeyHeader = (name: string): boolean =>
  name.toLowerCase() === IDEMPOTENCY_KEY_HEADER.toLowerCase();

/** Where the server says what became of the key. Only the application sets it, never a proxy. */
export const IDEMPOTENCY_STATUS_HEADER = "x-nexus-idempotency";

/** A request as this client builds one: its headers are always a plain record. */
export type SentInit = Omit<RequestInit, "headers"> & { headers: Record<string, string> };

/** A write carrying its idempotency key. `init` is what every attempt of it sends. */
export interface KeyedWrite {
  readonly method: string;
  readonly path: string;
  readonly init: SentInit;
}

/** Whether `routes`, each `"<METHOD> /agents/:agentId"`, holds this method and path. */
export function matchesWrite(routes: readonly string[], method: string, path: string): boolean {
  const asked = `${method.toUpperCase()} ${path}`.split("/");
  return routes.some((route) => {
    const parts = route.split("/");
    return (
      parts.length === asked.length &&
      parts.every((part, i) => (part.startsWith(":") ? asked[i] !== "" : part === asked[i]))
    );
  });
}

/**
 * A name nobody else has, or `undefined` where the platform cannot make one.
 *
 * Never inside a web page: a page's request with a header an older server does not allow is
 * refused whole by the browser, so there a caller sends a key of their own or none.
 */
function mintKey(): string | undefined {
  if ("document" in globalThis) return undefined;
  return globalThis.crypto?.randomUUID?.();
}

/**
 * This request with its idempotency key, or `undefined` where the route remembers none. A key
 * the caller put in the headers is theirs and stays.
 */
export function keyWrite(method: string, path: string, init: SentInit): KeyedWrite | undefined {
  if (!matchesWrite(IDEMPOTENT_WRITES, method, path)) return undefined;
  if (Object.keys(init.headers).some(isKeyHeader)) return { method, path, init };
  const key = mintKey();
  if (key === undefined) return undefined;
  const headers = { ...init.headers, [IDEMPOTENCY_KEY_HEADER]: key };
  return { method, path, init: { ...init, headers } };
}

/** The first attempt is still running on the server, or its answer is still being recorded. */
export const isStillRunning = (res: Response): boolean =>
  res.headers.get(IDEMPOTENCY_STATUS_HEADER) === "in-flight";

/**
 * A 429, 502, 503 or 504 that a repeat could still turn into an answer: one no handler wrote (a
 * proxy's, or the rate limiter's), or one saying the key could not be recorded, so nothing ran.
 * Any other marked failure is the application's own final answer, which a repeat would only be
 * given again.
 */
export function isUnrecordedFailure(res: Response): boolean {
  if (res.status !== TOO_MANY_REQUESTS && !PROXY_STATUSES.has(res.status)) return false;
  const status = res.headers.get(IDEMPOTENCY_STATUS_HEADER);
  return status === null || status === "unavailable";
}

/** The writes a `GET /me` body lists, or `undefined` when it lists none. */
export function readIdempotentWrites(body: unknown): readonly string[] | undefined {
  if (typeof body !== "object" || body === null || !("data" in body)) return undefined;
  const { data } = body;
  if (typeof data !== "object" || data === null || !("idempotentWrites" in data)) return undefined;
  const { idempotentWrites } = data;
  if (!Array.isArray(idempotentWrites)) return undefined;
  return idempotentWrites.filter((route): route is string => typeof route === "string");
}
