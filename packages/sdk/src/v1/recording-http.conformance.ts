/**
 * The recording transport the wire-parity arms send through: every request a resource
 * makes is captured as verb, URL, body, form field names and credential, so a hand-written
 * method and the generated one it delegates to can be compared request for request.
 */
import { HttpClient } from "../http-client";

export interface Sent {
  method: string;
  url: string;
  body: string | null;
  /** The multipart field names, in order, when the body is a form. */
  formKeys: string[] | null;
  /** Which credential the request carried — the org key, a chat-session token, or none. */
  credential: "api-key" | "chat-session" | "none";
}

function credentialOf(headers: Headers): Sent["credential"] {
  if (headers.has("x-chat-session-token")) return "chat-session";
  if (headers.has("api-key")) return "api-key";
  return "none";
}

export function recordingHttp(
  payload: unknown,
  meta?: unknown
): { http: HttpClient; sent: Sent[] } {
  const sent: Sent[] = [];
  const fetchImpl: typeof globalThis.fetch = async (input, init) => {
    const body = init?.body;
    sent.push({
      method: init?.method ?? "GET",
      url: String(input),
      body: typeof body === "string" ? body : null,
      formKeys: body instanceof FormData ? [...body.keys()] : null,
      credential: credentialOf(new Headers(init?.headers))
    });
    return new Response(JSON.stringify({ success: true, data: payload, meta }), {
      status: 200,
      headers: { "content-type": "application/json" }
    });
  };
  const http = new HttpClient({
    baseUrl: "https://example.invalid",
    apiKey: "k",
    fetch: fetchImpl,
    maxRetries: 0
  });
  return { http, sent };
}

/**
 * One JSON request as the recorder captures it. The arms below pin LITERAL requests rather
 * than only hand-against-generated: each hand-written resource now delegates to its
 * generated class, so equality alone would hold whatever either sent.
 */
export const sentAs = (method: string, url: string, body: string | null): Sent => ({
  method,
  url: `https://example.invalid/api/public/v1${url}`,
  body,
  formKeys: null,
  credential: "api-key"
});

/**
 * A body or params object nobody's type can see into. The arms that use it pin the verb and
 * the URL literally, and prove the object reaches the wire unchanged — `{"probe":1}` in the
 * body, `?probe=1` in the query — whatever the method's own type says it holds.
 */
export function probe<T>(): T {
  return JSON.parse('{"probe":1}');
}
