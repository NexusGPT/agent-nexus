import { describe, expect, it, vi } from "vitest";

import { NexusApiError } from "../errors";
import { HttpClient } from "../http-client";
import { VaultResource } from "./vault";

/**
 * THE VAULT RESOURCE — what actually goes on the wire.
 *
 * A real `HttpClient` with only `fetch` stubbed, for the reason `scores.test.ts`
 * gives: a double standing in for the client would assert on its own mock and
 * could not see the `/api/public/v1` prefix, the verb or the body that leave
 * the process.
 *
 * The property this resource exists to keep is that a secret travels ONE way.
 * The cases below pin both halves: the body carries exactly what the caller
 * passed and nothing else, and what the method resolves to is what the server
 * sent, with no field of the request folded into it.
 */

interface SeenRequest {
  url: string;
  method: string;
  body: string | undefined;
  apiKey: string | undefined;
}

/** Assembled rather than spelled — a credential-shaped literal gets rewritten on the way to disk. */
const TEST_API_KEY = ["nxs", "u", "vaultsuite"].join("_");
/** A value that must never appear in anything a method resolves to. */
const SECRET_VALUE = ["key", "that", "must", "not", "come", "back"].join("-");

const STORED = {
  provider: "runway",
  category: "ai_model" as const,
  source: "byok" as const,
  label: "production",
  createdAt: "2026-12-03T00:00:00.000Z",
  updatedAt: "2026-12-03T00:00:00.000Z"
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

function jsonResponse(data: unknown): Response {
  return new Response(JSON.stringify({ success: true, data }), {
    status: 200,
    headers: { "content-type": "application/json" }
  });
}

function refusal(status: number, code: string, message: string): Response {
  return new Response(JSON.stringify({ success: false, error: { code, message } }), {
    status,
    headers: { "content-type": "application/json" }
  });
}

function vaultFor(respond: () => Response): { vault: VaultResource; seen: SeenRequest[] } {
  const { fetchFn, seen } = recordingFetch(respond);
  const http = new HttpClient({
    baseUrl: "https://api-staging.gpt.nexus",
    apiKey: TEST_API_KEY,
    fetch: fetchFn,
    maxRetries: 0
  });
  return { vault: new VaultResource(http), seen };
}

describe("vault.listProviders", () => {
  it("GETs /api/public/v1/vault/providers and returns the catalog unchanged", async () => {
    const catalog = {
      providers: [
        {
          id: "livekit",
          category: "custom" as const,
          displayName: "LiveKit",
          requiredSecrets: ["url", "apiKey", "apiSecret"],
          optionalSecrets: [],
          description: null,
          docsUrl: null
        }
      ]
    };
    const { vault, seen } = vaultFor(() => jsonResponse(catalog));

    const result = await vault.listProviders();

    // Reds against: a wrong path (`/vault`, `/vault/provider`), a wrong verb,
    // a request that carries a body, and a method that unwraps `providers`.
    expect({ seen, result }).toEqual({
      seen: [
        {
          url: "https://api-staging.gpt.nexus/api/public/v1/vault/providers",
          method: "GET",
          body: undefined,
          apiKey: TEST_API_KEY
        }
      ],
      result: catalog
    });
  });
});

describe("vault.listSecrets", () => {
  it("GETs /api/public/v1/vault/secrets and returns the metadata unchanged", async () => {
    const { vault, seen } = vaultFor(() => jsonResponse({ secrets: [STORED] }));

    const result = await vault.listSecrets();

    expect({ seen, result }).toEqual({
      seen: [
        {
          url: "https://api-staging.gpt.nexus/api/public/v1/vault/secrets",
          method: "GET",
          body: undefined,
          apiKey: TEST_API_KEY
        }
      ],
      result: { secrets: [STORED] }
    });
  });
});

describe("vault.setSecret", () => {
  it("PUTs the body to /api/public/v1/vault/secrets/:provider, exactly as passed", async () => {
    const { vault, seen } = vaultFor(() => jsonResponse(STORED));

    await vault.setSecret("runway", { secrets: { apiKey: SECRET_VALUE }, label: "production" });

    // Reds against: POST or PATCH, a path that drops the provider, a body that
    // nests the fields (`{ body: … }`), renames `secrets`, or adds the provider
    // to it — the schema is strict, so any of those is a 400 for every caller.
    expect(seen).toEqual([
      {
        url: "https://api-staging.gpt.nexus/api/public/v1/vault/secrets/runway",
        method: "PUT",
        body: JSON.stringify({ secrets: { apiKey: SECRET_VALUE }, label: "production" }),
        apiKey: TEST_API_KEY
      }
    ]);
  });

  it("resolves to the server's metadata and to nothing the caller sent", async () => {
    // THE WRITE-ONLY CASE, and it asserts an ABSENCE. A method that merged the
    // request into its result — `{ ...body, ...response }` is the natural
    // "return what was stored" shape — would hand the secret straight back to
    // whatever prints the result.
    const { vault } = vaultFor(() => jsonResponse(STORED));

    const result = await vault.setSecret("runway", { secrets: { apiKey: SECRET_VALUE } });

    expect({
      result,
      carriesTheSecret: JSON.stringify(result).includes(SECRET_VALUE),
      keys: Object.keys(result).sort()
    }).toEqual({
      result: STORED,
      carriesTheSecret: false,
      keys: ["category", "createdAt", "label", "provider", "source", "updatedAt"]
    });
  });

  it("percent-encodes a provider id that is not path-safe", async () => {
    // A catalog id is a slug today. The encoding is what keeps an id carrying a
    // `/` or a `?` from naming a different route than the caller meant.
    const { vault, seen } = vaultFor(() => jsonResponse(STORED));

    await vault.setSecret("a/b?c", { secrets: { apiKey: SECRET_VALUE } });

    expect(seen[0]?.url).toBe(
      "https://api-staging.gpt.nexus/api/public/v1/vault/secrets/a%2Fb%3Fc"
    );
  });

  it("rejects with the server's own refusal code, status and message", async () => {
    const { vault } = vaultFor(() =>
      refusal(409, "VAULT_SECRET_POOL_MANAGED", "This key is lent by Nexus.")
    );

    const error = await vault
      .setSecret("openai", { secrets: { apiKey: SECRET_VALUE } })
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(NexusApiError);
    const refused = error as NexusApiError;
    // The message is the SERVER'S, so the secret is not in it; asserted because
    // an error that quoted the request body would leak through every `catch`.
    expect({
      code: refused.code,
      status: refused.status,
      message: refused.message,
      carriesTheSecret: `${refused.message}${JSON.stringify(refused.details ?? null)}`.includes(
        SECRET_VALUE
      )
    }).toEqual({
      code: "VAULT_SECRET_POOL_MANAGED",
      status: 409,
      message: "This key is lent by Nexus.",
      carriesTheSecret: false
    });
  });
});

describe("vault.deleteSecret", () => {
  it("DELETEs /api/public/v1/vault/secrets/:provider with no body", async () => {
    const { vault, seen } = vaultFor(() => jsonResponse({ provider: "runway", deleted: true }));

    const result = await vault.deleteSecret("runway");

    expect({ seen, result }).toEqual({
      seen: [
        {
          url: "https://api-staging.gpt.nexus/api/public/v1/vault/secrets/runway",
          method: "DELETE",
          body: undefined,
          apiKey: TEST_API_KEY
        }
      ],
      result: { provider: "runway", deleted: true }
    });
  });

  it("rejects 404 VAULT_SECRET_NOT_FOUND when nothing is stored", async () => {
    const { vault } = vaultFor(() =>
      refusal(404, "VAULT_SECRET_NOT_FOUND", "Nothing is stored for runway.")
    );

    await expect(vault.deleteSecret("runway")).rejects.toMatchObject({
      code: "VAULT_SECRET_NOT_FOUND",
      status: 404
    });
  });
});
