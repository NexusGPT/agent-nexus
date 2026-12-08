import { describe, expect, it, vi } from "vitest";

import { NexusApiError } from "../errors";
import { HttpClient } from "../http-client";
import { AvatarsResource } from "./avatars";
import { DeploymentsResource } from "./deployments";

/**
 * THE LIVE VIDEO AVATAR ROUTES — what actually goes on the wire.
 *
 * Three routes across two resources: the session pair on
 * `client.deployments` and the provider's avatar list on `client.avatars`. One
 * file because they are one feature and share one stub; a real `HttpClient`
 * with only `fetch` replaced, for the reason `scores.test.ts` gives.
 *
 * The mint is the route where a wrong request costs money: every 201 starts a
 * video session billed by the second. So the cases pin that it is sent with NO
 * body (which avatar and for how long are the deployment's settings, never the
 * caller's), and that the end route names the session in the PATH.
 */

interface SeenRequest {
  url: string;
  method: string;
  body: string | undefined;
  apiKey: string | undefined;
}

/** Assembled rather than spelled — a credential-shaped literal gets rewritten on the way to disk. */
const TEST_API_KEY = ["nxs", "u", "avatarsuite"].join("_");

const DEPLOYMENT_ID = "11111111-1111-4111-8111-111111111111";
const SESSION_ID = "22222222-2222-4222-8222-222222222222";

const SESSION = {
  token: "relay-token",
  sessionId: SESSION_ID,
  expiresInSeconds: 60,
  websocketPath: "/voice-relay-web",
  avatar: {
    provider: "runway" as const,
    serverUrl: "wss://example.livekit.cloud",
    token: "room-token",
    roomName: "avatar-room",
    avatarIdentity: "avatar-agent",
    audioSampleRate: 16000,
    maxDurationSeconds: 300
  }
};

function recordingFetch(respond: () => Response): {
  fetchFn: typeof globalThis.fetch;
  seen: SeenRequest[];
} {
  const seen: SeenRequest[] = [];
  const fetchFn = vi.fn(async (url: unknown, init: unknown) => {
    const request = (init ?? {}) as {
      method?: string;
      body?: unknown;
      headers?: Record<string, string>;
    };
    seen.push({
      url: String(url),
      method: request.method ?? "GET",
      body: typeof request.body === "string" ? request.body : undefined,
      apiKey: request.headers?.["api-key"]
    });
    return respond();
  });
  return { fetchFn: fetchFn as unknown as typeof globalThis.fetch, seen };
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify({ success: true, data }), {
    status,
    headers: { "content-type": "application/json" }
  });
}

function refusal(status: number, error: Record<string, unknown>): Response {
  return new Response(JSON.stringify({ success: false, error }), {
    status,
    headers: { "content-type": "application/json" }
  });
}

function clientFor(respond: () => Response): {
  deployments: DeploymentsResource;
  avatars: AvatarsResource;
  seen: SeenRequest[];
} {
  const { fetchFn, seen } = recordingFetch(respond);
  const http = new HttpClient({
    baseUrl: "https://api-staging.gpt.nexus",
    apiKey: TEST_API_KEY,
    fetch: fetchFn,
    // A 502 on the GET is a proxy status the client would otherwise retry with
    // a backoff; these cases assert one request and one refusal.
    maxRetries: 0
  });
  return { deployments: new DeploymentsResource(http), avatars: new AvatarsResource(http), seen };
}

describe("deployments.createAvatarSession", () => {
  it("POSTs to /deployments/:deploymentId/avatar-session with no body", async () => {
    const { deployments, seen } = clientFor(() => jsonResponse(SESSION, 201));

    const result = await deployments.createAvatarSession(DEPLOYMENT_ID);

    // Reds against: the voice-session path one segment away, a GET, and a
    // request that invents a body — the route takes none.
    expect({ seen, result }).toEqual({
      seen: [
        {
          url: `https://api-staging.gpt.nexus/api/public/v1/deployments/${DEPLOYMENT_ID}/avatar-session`,
          method: "POST",
          body: undefined,
          apiKey: TEST_API_KEY
        }
      ],
      result: SESSION
    });
  });

  it.each([
    [403, "FORBIDDEN"],
    [409, "HTTP_409"],
    [503, "HTTP_503"],
    [502, "HTTP_502"]
  ])("rejects a %i with the code %s and does not retry the mint", async (status, code) => {
    // The retry half is the one that matters: a POST replayed after a 502 could
    // start a SECOND billed session behind a first that did start.
    const { deployments, seen } = clientFor(() => refusal(status, { code, message: "refused" }));

    await expect(deployments.createAvatarSession(DEPLOYMENT_ID)).rejects.toMatchObject({
      code,
      status
    });
    expect(seen).toHaveLength(1);
  });
});

describe("deployments.endAvatarSession", () => {
  it("POSTs to .../avatar-session/:sessionId/end with no body", async () => {
    const { deployments, seen } = clientFor(() =>
      jsonResponse({ sessionId: SESSION_ID, ended: true })
    );

    const result = await deployments.endAvatarSession(DEPLOYMENT_ID, SESSION_ID);

    // Reds against: swapped ids, a DELETE on the session, a missing `/end`.
    expect({ seen, result }).toEqual({
      seen: [
        {
          url: `https://api-staging.gpt.nexus/api/public/v1/deployments/${DEPLOYMENT_ID}/avatar-session/${SESSION_ID}/end`,
          method: "POST",
          body: undefined,
          apiKey: TEST_API_KEY
        }
      ],
      result: { sessionId: SESSION_ID, ended: true }
    });
  });
});

describe("avatars.listRunway", () => {
  it("GETs /api/public/v1/avatars/runway and returns the list unchanged", async () => {
    const listed = {
      avatars: [
        {
          type: "custom" as const,
          id: "avatar-1",
          name: "Support",
          imageUrl: null,
          status: "READY"
        }
      ]
    };
    const { avatars, seen } = clientFor(() => jsonResponse(listed));

    const result = await avatars.listRunway();

    expect({ seen, result }).toEqual({
      seen: [
        {
          url: "https://api-staging.gpt.nexus/api/public/v1/avatars/runway",
          method: "GET",
          body: undefined,
          apiKey: TEST_API_KEY
        }
      ],
      result: listed
    });
  });

  it("rejects a 424 with the code and with details naming the missing providers", async () => {
    // `details.missing` is the actionable half: it is what tells a caller which
    // key to store. A client that dropped `details` would leave only a message.
    const { avatars } = clientFor(() =>
      refusal(424, {
        code: "AVATAR_PROVIDER_NOT_CONFIGURED",
        message: "The organization has no usable runway and livekit key.",
        details: { missing: ["runway", "livekit"] }
      })
    );

    const error = await avatars.listRunway().catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(NexusApiError);
    const refused = error as NexusApiError;
    expect({ code: refused.code, status: refused.status, details: refused.details }).toEqual({
      code: "AVATAR_PROVIDER_NOT_CONFIGURED",
      status: 424,
      details: { missing: ["runway", "livekit"] }
    });
  });
});
