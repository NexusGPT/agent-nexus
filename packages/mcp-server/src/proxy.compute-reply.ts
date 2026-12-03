import type { JSONRPCMessage } from "@modelcontextprotocol/sdk/types.js";

import { resolveRequestHeaders } from "./proxy.headers";
import { httpErrorMessage } from "./proxy.http-error";
import type { InflightRequests } from "./proxy.inflight";
import { errorReply, isJsonRpc, requestId, safeJson } from "./proxy.jsonrpc";
import type { ProxyOptions } from "./proxy.options";
import { requestTimeoutMs } from "./proxy.timeout";

/** What one exchange needs that is fixed for the life of the forwarder. */
export interface ExchangeContext {
  /** The absolute MCP endpoint, already stripped of a trailing slash. */
  readonly endpoint: string;
  readonly options?: ProxyOptions;
  /** `NEXUS_MCP_REQUEST_TIMEOUT_MS`, when the operator stated one. */
  readonly configuredTimeoutMs?: number;
  readonly inflight: InflightRequests;
}

/**
 * Compute the reply for one message (or null for a notification / no-reply),
 * deliberately WITHOUT sending. Keeping the fetch/error mapping separate from
 * the single send() means a send failure (broken stdout, client disconnect)
 * can never cascade into a second reply for the same id.
 */
export async function computeReply(
  message: JSONRPCMessage,
  ctx: ExchangeContext
): Promise<JSONRPCMessage | null> {
  const id = requestId(message);

  // Resolved per message so a `nexus-mcp login` or `nexus auth use-org`
  // mid-session takes effect without a restart, and a missing key is reported
  // on the request instead of crashing the bridge.
  let headers: Record<string, string>;
  try {
    headers = resolveRequestHeaders(ctx.options);
  } catch (error) {
    return errorReply(id, -32001, error instanceof Error ? error.message : String(error));
  }

  const entry = ctx.inflight.open(id);
  const timeoutMs = requestTimeoutMs(message, ctx.configuredTimeoutMs);
  const timer = setTimeout(() => entry.controller.abort(), timeoutMs);
  try {
    const response = await fetch(ctx.endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(message),
      signal: entry.controller.signal
    });

    // Notification: the endpoint returns an empty body and the client expects
    // no reply.
    if (id === undefined) return null;

    const text = await response.text();
    const payload = safeJson(text);
    if (response.ok && isJsonRpc(payload)) return payload;
    // A non-2xx or non-JSON-RPC body (a 403 from the api-key guard, a 5xx) must
    // not reach the client as a malformed message — surface the status as a
    // JSON-RPC error instead.
    return errorReply(id, -32002, httpErrorMessage(response.status, text));
  } catch (error) {
    // A cancelled request is dropped silently — the client asked us to stop and
    // a late reply can break its transport.
    if (entry.cancelled) return null;
    const timedOut = entry.controller.signal.aborted;
    return errorReply(
      id,
      timedOut ? -32003 : -32603,
      timedOut
        ? `Nexus API request timed out after ${timeoutMs}ms`
        : `nexus-mcp proxy error: ${error instanceof Error ? error.message : String(error)}`
    );
  } finally {
    clearTimeout(timer);
    ctx.inflight.close(id);
  }
}
