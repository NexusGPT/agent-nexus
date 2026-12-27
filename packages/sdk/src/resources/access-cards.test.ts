import { describe, expect, it, vi } from "vitest";

import { HttpClient } from "../http-client";
import { IDEMPOTENCY_KEY_HEADER } from "../idempotent-writes";
import type { AccessCardRequest } from "../types/access-cards";
import { AccessCardsResource } from "./access-cards";

/**
 * ACCESS-CARD HOLD REQUESTS — what `listRequests`, `approveRequest` and `declineRequest` put on
 * the wire.
 *
 * The seam is `fetch`, driven through a real `HttpClient`, for the reason `mcp-servers.test.ts`
 * gives: the `/api/public/v1` prefix and the `Idempotency-Key` header are both added by the
 * CLIENT, so a double standing in for it could not see either. Each case names the change to the
 * resource that reds it.
 */

interface SeenRequest {
  url: string;
  method: string;
  body: string | undefined;
  idempotencyKey: string | undefined;
}

/** Assembled rather than spelled — a credential-shaped literal gets rewritten on the way to disk. */
const TEST_API_KEY = ["nxs", "u", "accesscardsuite"].join("_");

const CARD_ID = "11111111-1111-4111-8111-111111111111";
const REQUEST_ID = "22222222-2222-4222-8222-222222222222";

const PENDING: AccessCardRequest = {
  id: REQUEST_ID,
  accessCardId: CARD_ID,
  requestedByUserId: "user_requester",
  status: "PENDING",
  note: "need it for the CRM sync",
  reviewedByUserId: null,
  reviewedAt: null,
  createdAt: "2026-12-27T10:00:00.000Z"
};

function resourceFor(data: unknown): { cards: AccessCardsResource; seen: SeenRequest[] } {
  const seen: SeenRequest[] = [];
  const fetchFn = vi.fn(async (url: unknown, init: unknown) => {
    const request = (init ?? {}) as {
      method?: string;
      body?: unknown;
      headers?: Record<string, string>;
    };
    const headers = request.headers ?? {};
    const keyName = Object.keys(headers).find(
      (name) => name.toLowerCase() === IDEMPOTENCY_KEY_HEADER.toLowerCase()
    );
    seen.push({
      url: String(url),
      method: request.method ?? "GET",
      body: typeof request.body === "string" ? request.body : undefined,
      idempotencyKey: keyName === undefined ? undefined : headers[keyName]
    });
    return new Response(JSON.stringify({ success: true, data }), {
      status: 200,
      headers: { "content-type": "application/json" }
    });
  });
  const http = new HttpClient({
    baseUrl: "https://api-staging.gpt.nexus",
    apiKey: TEST_API_KEY,
    fetch: fetchFn as unknown as typeof globalThis.fetch
  });
  return { cards: new AccessCardsResource(http), seen };
}

describe("credentials.cards.listRequests", () => {
  it("GETs the card's /requests with no query when no status is given", async () => {
    const { cards, seen } = resourceFor({ requests: [PENDING] });

    const result = await cards.listRequests(CARD_ID);

    // Reds against: a path missing `/requests` (the card detail answers instead), the card id
    // sent as a query parameter, a verb other than GET, an invented query string, and a method
    // that unwraps `requests` instead of returning the envelope's data.
    expect({ seen, result }).toEqual({
      seen: [
        {
          url: `https://api-staging.gpt.nexus/api/public/v1/access-cards/${CARD_ID}/requests`,
          method: "GET",
          body: undefined,
          idempotencyKey: undefined
        }
      ],
      result: { requests: [PENDING] }
    });
  });

  it("sends the status filter as a query parameter", async () => {
    const { cards, seen } = resourceFor({ requests: [] });

    await cards.listRequests(CARD_ID, { status: "PENDING" });

    // Reds against a method that drops `params` instead of passing it through.
    expect(seen.map((request) => request.url)).toEqual([
      `https://api-staging.gpt.nexus/api/public/v1/access-cards/${CARD_ID}/requests?status=PENDING`
    ]);
  });
});

describe.each([
  ["approveRequest", "approve", "APPROVED"],
  ["declineRequest", "decline", "DECLINED"]
] as const)("credentials.cards.%s", (methodName, verb, status) => {
  it(`POSTs /requests/:requestId/${verb} with no body and an Idempotency-Key`, async () => {
    const reviewed: AccessCardRequest = {
      ...PENDING,
      status,
      reviewedByUserId: "user_owner",
      reviewedAt: "2026-12-27T10:05:00.000Z"
    };
    const { cards, seen } = resourceFor(reviewed);

    const result = await cards[methodName](CARD_ID, REQUEST_ID);

    // Reds against: approve and decline wired to each other's route (the URL names the verb),
    // the two ids swapped, a body sent to a route that declares none, and a key that is not
    // sent — which happens when the route is missing from the generated IDEMPOTENT_WRITES, so a
    // retried approval after a 502 could not be told apart from a second one.
    expect({ seen: seen.map(({ url, method, body }) => ({ url, method, body })), result }).toEqual({
      seen: [
        {
          url: `https://api-staging.gpt.nexus/api/public/v1/access-cards/${CARD_ID}/requests/${REQUEST_ID}/${verb}`,
          method: "POST",
          body: undefined
        }
      ],
      result: reviewed
    });
    expect(seen[0]?.idempotencyKey).toMatch(/^[0-9a-f-]{36}$/);
  });
});
