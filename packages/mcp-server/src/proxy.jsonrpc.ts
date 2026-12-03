import type { JSONRPCMessage } from "@modelcontextprotocol/sdk/types.js";

// A message must be answered exactly when it carries an `id`; a notification has
// none and gets no reply. This mirrors the server's own request/notification
// rule, so the bridge stays faithful to it rather than reimplementing it.
export function requestId(message: JSONRPCMessage): string | number | null | undefined {
  return "id" in message ? (message as { id: string | number | null }).id : undefined;
}

export function isJsonRpc(value: unknown): value is JSONRPCMessage {
  return typeof value === "object" && value !== null && "jsonrpc" in value;
}

export function safeJson(text: string): unknown {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/**
 * The JSON-RPC error reply for a request, or `null` when there is no id to
 * answer — the request/notification rule above, applied to the reply side, so
 * no caller has to re-derive "a notification gets nothing" at each error branch.
 *
 * A JSON-RPC error echoes the request id verbatim. `id` is string | number over
 * stdio (the SDK rejects a null id at parse), but a direct caller may pass null,
 * which JSON-RPC permits on an error — assert the wider shape at this one
 * boundary.
 */
export function errorReply(
  id: string | number | null | undefined,
  code: number,
  text: string
): JSONRPCMessage | null {
  if (id === undefined) return null;
  return { jsonrpc: "2.0", id, error: { code, message: text } } as JSONRPCMessage;
}
