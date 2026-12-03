import type { JSONRPCMessage } from "@modelcontextprotocol/sdk/types.js";

import { resolveBaseUrl } from "./config";
import { computeReply, type ExchangeContext } from "./proxy.compute-reply";
import { createInflightRequests } from "./proxy.inflight";
import { requestId } from "./proxy.jsonrpc";
import type { ProxyOptions, SendFn } from "./proxy.options";
import { resolveConfiguredTimeoutMs } from "./proxy.timeout";

/**
 * Build the function that forwards a single JSON-RPC message to the Nexus Public
 * API MCP endpoint and relays the reply through `send`.
 *
 * There is deliberately no tool logic here. The advertised tools, their input
 * schemas, scope filtering, validation and dispatch all live server-side and are
 * derived from the route contracts — this is only a transport bridge, so it can
 * never drift from the API the way a hand-written client mirror does.
 *
 * Kept separate from the stdio wiring in `./proxy` so it can be exercised
 * against a real HTTP server without hijacking the process's stdio.
 */
export function createMcpForwarder(
  options?: ProxyOptions
): (message: JSONRPCMessage, send: SendFn) => Promise<void> {
  const baseUrl = (options?.baseUrl ?? resolveBaseUrl()).replace(/\/+$/, "");
  const ctx: ExchangeContext = {
    endpoint: `${baseUrl}/api/public/v1/mcp`,
    options,
    configuredTimeoutMs: resolveConfiguredTimeoutMs(),
    inflight: createInflightRequests()
  };

  return async function forward(message: JSONRPCMessage, send: SendFn): Promise<void> {
    if (
      requestId(message) === undefined &&
      (message as { method?: string }).method === "notifications/cancelled"
    ) {
      ctx.inflight.cancel(message);
      return;
    }
    const reply = await computeReply(message, ctx);
    if (reply) await send(reply);
  };
}
