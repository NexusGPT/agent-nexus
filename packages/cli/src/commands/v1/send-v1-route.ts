import { type HttpClient, LONG_RUNNING_TIMEOUT_MS, type RequestOptions } from "@agent-nexus/sdk";

import { invalidInput } from "../../errors";
import { buildUploadForm } from "../../util/multipart";
import type { V1RouteCommand } from "./route-command";

/**
 * Turn one generated route entry plus what the command line supplied into the
 * request `client.v1.<sdkResource>.<sdkMethod>` would send, and send it.
 *
 * The three encodings mirror the SDK's generated methods
 * (`sdk/scripts/v1-codegen/render-resources.ts` and `sdk/src/v1/runtime.ts`):
 * path parameters through `encodeURIComponent`, query values flattened the way
 * `toQuery` flattens them, and an upload as multipart under the field the
 * contract names, with the `--body` keys as text parts beside the file. A raw
 * route answers an undecoded `Response` exactly as the SDK's `openStream` does, and a
 * route that runs a model waits as long as the SDK's method does. `--timeout` still wins:
 * the client lays its own deadline over a request's.
 */

type QueryValue = NonNullable<RequestOptions["query"]>[string];

export interface V1RouteRequest {
  /** Positional path parameters, keyed by the contract's `:name`. */
  readonly path: Readonly<Record<string, string>>;
  /** Query keys, already converted to their flag kind. */
  readonly query: Readonly<Record<string, unknown>>;
  /** `--body`, resolved from JSON, a file or stdin; `undefined` when absent. */
  readonly body: unknown;
  /** `--file` paths, unread. */
  readonly files: readonly string[];
  /** Sent INSTEAD of the API key, on the routes a chat visitor calls. */
  readonly chatSessionToken?: string;
}

export type V1RouteResult =
  | { readonly kind: "raw"; readonly response: Response }
  | { readonly kind: "json"; readonly data: unknown; readonly meta: unknown };

/** The route's path with each `:name` filled and encoded, as the SDK's methods build it. */
export function routePath(entry: V1RouteCommand, values: Readonly<Record<string, string>>): string {
  return entry.path.replace(/:([A-Za-z0-9_]+)/g, (_, name: string) => {
    const value = values[name];
    if (value === undefined) throw invalidInput(`<${name}> is required`);
    return encodeURIComponent(value);
  });
}

function queryValue(value: unknown): QueryValue {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return value;
  }
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) {
    if (value.every((v): v is number => typeof v === "number")) return value;
    return value.map((v) => (typeof v === "string" ? v : JSON.stringify(v)));
  }
  return JSON.stringify(value);
}

/** Query values flattened to what the URL can carry — the SDK's `toQuery`, for one route. */
export function routeQuery(
  query: Readonly<Record<string, unknown>>
): NonNullable<RequestOptions["query"]> | undefined {
  const out: NonNullable<RequestOptions["query"]> = {};
  for (const [key, value] of Object.entries(query)) {
    const converted = queryValue(value);
    if (converted !== undefined) out[key] = converted;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function routeBody(entry: V1RouteCommand, request: V1RouteRequest): unknown {
  if (entry.upload === null) return request.body;
  if (request.files.length === 0) throw invalidInput("--file is required for this route");
  if (!entry.upload.multiple && request.files.length > 1) {
    throw invalidInput("this route takes exactly one --file");
  }
  return buildUploadForm(entry.upload.field, request.files, request.body);
}

export async function sendV1Route(
  http: Pick<HttpClient, "requestWithMeta" | "openStream">,
  entry: V1RouteCommand,
  request: V1RouteRequest
): Promise<V1RouteResult> {
  const path = routePath(entry, request.path);
  const options: RequestOptions = {
    body: routeBody(entry, request),
    query: routeQuery(request.query),
    chatSessionToken: request.chatSessionToken,
    ...(entry.longRunning && { timeoutMs: LONG_RUNNING_TIMEOUT_MS })
  };
  if (entry.result === "raw") {
    return { kind: "raw", response: await http.openStream(entry.method, path, options) };
  }
  const { data, meta } = await http.requestWithMeta<unknown>(entry.method, path, options);
  return { kind: "json", data, meta };
}
