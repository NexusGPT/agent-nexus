import { describe, expect, it } from "vitest";

import { NexusConnectionError } from "./errors";
import { HttpClient } from "./http-client";
import { matchesWrite } from "./idempotent-writes";
import { IDEMPOTENT_WRITES } from "./v1/idempotent-writes.generated";

/**
 * When a POST or PATCH is sent again. The property under all of it: every attempt of one call
 * carries one key, and a write is never repeated to a server that did not say it remembers it.
 */

/** One scripted answer to the write. An `Error` is a dropped connection. */
type Step = { status: number; marked?: string; retryAfter?: string } | Error;

/** What `GET /me` answers: the routes it lists, `none` for an older server, or a failure. */
type Server = readonly string[] | "older" | "unreachable";

interface Sent {
  readonly method: string;
  readonly path: string;
  readonly key: string | null;
}

const PREFIX = "https://api.nexusgpt.io/api/public/v1";

function harness(steps: readonly Step[], server: Server = IDEMPOTENT_WRITES) {
  const writes: Sent[] = [];
  const asked: Sent[] = [];
  const waits: number[] = [];

  const fetchFn: typeof globalThis.fetch = async (input, init) => {
    const path = String(input).slice(PREFIX.length);
    const sent = {
      method: init?.method ?? "GET",
      path,
      key: new Headers(init?.headers).get("idempotency-key")
    };
    if (path === "/me") {
      asked.push(sent);
      if (server === "unreachable") throw new TypeError("fetch failed");
      const data = server === "older" ? { orgId: "org" } : { idempotentWrites: server };
      return Response.json({ success: true, data });
    }
    const step = steps[Math.min(writes.length, steps.length - 1)];
    writes.push(sent);
    if (step instanceof Error) throw step;
    const headers = new Headers();
    if (step.marked !== undefined) headers.set("x-nexus-idempotency", step.marked);
    if (step.retryAfter !== undefined) headers.set("Retry-After", step.retryAfter);
    return Response.json(
      step.status < 400
        ? { success: true, data: { ok: true } }
        : { success: false, error: { code: "X", message: "x" } },
      { status: step.status, headers }
    );
  };

  const client = (options: { maxRetries?: number } = {}) =>
    new HttpClient({
      baseUrl: "https://api.nexusgpt.io",
      apiKey: "nxs_test",
      fetch: fetchFn,
      random: () => 0,
      sleep: async (ms) => void waits.push(ms),
      ...options
    });
  return { client, writes, asked, waits };
}

const BODY = { body: { name: "x" } };
const DROPPED = new TypeError("fetch failed");
const OK: Step = { status: 200 };

describe("a write the server remembers", () => {
  it.each([
    ["a proxy's 502", { status: 502 }],
    ["a proxy's 503", { status: 503 }],
    ["a proxy's 504", { status: 504 }],
    ["a dropped connection", DROPPED],
    ["a key the API could not record", { status: 503, marked: "unavailable" }],
    ["the rate limiter", { status: 429 }]
  ] as const)("is sent again after %s, under one key", async (_, failure) => {
    const h = harness([failure, OK]);
    await expect(h.client().request("POST", "/agents", BODY)).resolves.toEqual({ ok: true });

    expect(h.writes).toHaveLength(2);
    expect(h.writes[0].key).toMatch(/^[0-9a-f-]{36}$/);
    expect(h.writes[1].key).toBe(h.writes[0].key);
  });

  it.each(["stored", "replayed", "not-kept", "not-recorded"])(
    "is not sent again after a 502 the application answered itself (%s)",
    async (marked) => {
      const h = harness([{ status: 502, marked }, OK]);
      await expect(h.client().request("POST", "/agents", BODY)).rejects.toMatchObject({
        status: 502
      });
      expect(h.writes).toHaveLength(1);
    }
  );

  it("is not sent again after a 429 the application answered itself", async () => {
    const h = harness([{ status: 429, marked: "stored" }, OK]);
    await expect(h.client().request("POST", "/agents", BODY)).rejects.toMatchObject({
      status: 429
    });
    expect(h.writes).toHaveLength(1);
  });

  it("waits out the first attempt while it still runs, past the attempt limit", async () => {
    const running: Step = { status: 409, marked: "in-flight", retryAfter: "5" };
    const h = harness([{ status: 502 }, running, running, running, running, OK]);
    await expect(h.client().request("POST", "/agents", BODY)).resolves.toEqual({ ok: true });
    expect(h.waits.filter((ms) => ms === 5_000)).toHaveLength(4);
  });

  it("stops waiting when the total wait is spent, whatever wait the server states", async () => {
    const h = harness([{ status: 409, marked: "in-flight", retryAfter: "0" }]);
    await expect(h.client().request("POST", "/agents", BODY)).rejects.toMatchObject({
      status: 409
    });
    expect(h.waits).toHaveLength(60);
  });

  it("gets a key of its own for each call", async () => {
    const h = harness([OK]);
    const http = h.client();
    await http.request("POST", "/agents", BODY);
    await http.request("POST", "/agents", BODY);
    expect(new Set(h.writes.map((sent) => sent.key)).size).toBe(2);
  });

  it("keeps the caller's own key, however the header is spelled", async () => {
    const h = harness([{ status: 502 }, OK]);
    const headers = { "idempotency-KEY": "order-4711" };
    await h.client().request("POST", "/agents", { ...BODY, headers });
    expect(h.writes.map((sent) => sent.key)).toEqual(["order-4711", "order-4711"]);
  });

  it("is sent once with retries off", async () => {
    const h = harness([{ status: 502 }, OK]);
    const http = h.client({ maxRetries: 0 });
    await expect(http.request("POST", "/agents", BODY)).rejects.toMatchObject({ status: 502 });
    expect({ writes: h.writes.length, asked: h.asked.length }).toEqual({ writes: 1, asked: 0 });
  });
});

describe("whether the server remembers the write", () => {
  it.each<{ why: string; server: Server }>([
    { why: "older than the mechanism", server: "older" },
    { why: "not answering", server: "unreachable" },
    { why: "listing other routes", server: ["POST /workflows"] }
  ])("is no on a server $why, and the write is not repeated", async ({ server }) => {
    const h = harness([DROPPED, OK], server);
    await expect(h.client().request("POST", "/agents", BODY)).rejects.toBeInstanceOf(
      NexusConnectionError
    );
    expect(h.writes).toHaveLength(1);
  });

  it("is asked only after a write went unanswered, once per client, and without the key", async () => {
    const h = harness([OK, { status: 502 }, OK, { status: 502 }, OK]);
    const http = h.client();
    await http.request("POST", "/agents", BODY);
    expect(h.asked).toEqual([]);
    await http.request("POST", "/agents", BODY);
    await http.request("POST", "/agents", BODY);
    expect(h.asked).toEqual([{ method: "GET", path: "/me", key: null }]);
  });
});

describe("a write nobody remembers", () => {
  it.each([
    ["a route of no kept answer", "/tools/t/execute"],
    ["a stream", "/emulator/d/sessions/s/messages/stream"]
  ])("carries no key and is not repeated: %s", async (_, path) => {
    const h = harness([{ status: 502 }, OK]);
    await expect(h.client().request("POST", path, BODY)).rejects.toMatchObject({ status: 502 });
    expect(h.writes).toEqual([{ method: "POST", path, key: null }]);
    expect(h.asked).toEqual([]);
  });
});

describe("matchesWrite", () => {
  const routes = ["POST /agents", "PATCH /agents/:agentId", "POST /agents/:agentId/duplicate"];

  it.each([
    ["POST", "/agents", true],
    ["patch", "/agents/a1", true],
    ["POST", "/agents/a1/duplicate", true],
    ["PATCH", "/agents", false],
    ["PATCH", "/agents/", false],
    ["POST", "/agents/a1", false],
    ["POST", "/agents/a1/duplicate/more", false]
  ])("%s %s is %s", (method, path, expected) => {
    expect(matchesWrite(routes, method, path)).toBe(expected);
  });
});
