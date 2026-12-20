/**
 * One `nexus v1 <domain> <operation>` leaf, as the generated tables declare it.
 *
 * The tables under `./generated/` are written by `scripts/generate-v1-commands.ts`
 * from the same plan that writes the SDK's `client.v1`, one entry per Public API
 * v1 route. An entry is DATA — the request's shape — and `send-v1-route.ts` is the
 * one piece of code that turns any entry plus a command line into a request.
 * `scripts/v1-commands/route-model.ts` says why the request goes through the raw
 * HTTP client rather than the typed method, and what ties the two together.
 */

/** How a query key is typed on the command line. */
export type V1FlagKind =
  | { readonly kind: "string" }
  | { readonly kind: "number" }
  | { readonly kind: "boolean" }
  | { readonly kind: "date" }
  | { readonly kind: "choice"; readonly choices: readonly string[] }
  | { readonly kind: "list"; readonly of: "string" | "number" }
  | { readonly kind: "json" };

export interface V1QueryFlag {
  readonly key: string;
  readonly flag: string;
  readonly required: boolean;
  readonly type: V1FlagKind;
}

export interface V1RouteCommand {
  /** The contract descriptor — the `ZPublicApiV1` key. */
  readonly route: string;
  /** Contract file stem, the command group. */
  readonly domain: string;
  readonly operation: string;
  /** The `client.v1` resource this route is mounted on, checked against `V1Api` at the entry. */
  readonly sdkResource: string;
  /** The `client.v1.<sdkResource>` method for this route, checked against `V1Api` at the entry. */
  readonly sdkMethod: string;
  readonly method: string;
  /** Path relative to `/api/public/v1`, with `:name` parameters. */
  readonly path: string;
  readonly pathParams: readonly string[];
  /** `null` when the route takes no query; `flags: null` when its keys are not a flat object. */
  readonly query: {
    readonly required: boolean;
    readonly flags: readonly V1QueryFlag[] | null;
  } | null;
  readonly body: { readonly required: boolean } | null;
  readonly upload: { readonly multiple: boolean; readonly field: string } | null;
  /**
   * `raw` answers an undecoded body; `page` carries paging meta; `none` is a route that
   * declares it writes no body (204); the rest are JSON.
   */
  readonly result: "json" | "page" | "raw" | "none" | "unknown";
  /** Present when the route runs a model or waits on a third party before it answers. */
  readonly longRunning?: true;
  /** One runnable invocation, every positional and required input sampled from the contract. */
  readonly example: string;
}
