import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { ok, refusal, run, startStub, type Stub, TEST_API_KEY } from "./vault/api-stub.testkit";

/**
 * THE LIVE VIDEO AVATAR AND VAULT COMMANDS, END TO END AGAINST A LOOPBACK API.
 *
 * Each command is run through the real root program and judged on three things
 * a mocked client cannot show: the request a server actually receives (verb,
 * path, credential header, body), the exit code, and what is printed in both
 * output modes. `vault set` has its own spec beside this one, because its
 * property is an absence (`vault-never-prints-a-secret.test.ts`).
 *
 * No case here reaches Runway, LiveKit or a Nexus API: every byte goes to a
 * server this file starts on 127.0.0.1.
 *
 * ── THE EXIT CODES ARE THE TAXONOMY'S, NOT THIS FILE'S ──────────────────────
 *
 * 403 is 3, 404 is 4, 400 and 409 are 5, a 5xx is 6, and a status the table
 * does not name (the avatar list's 424) is the generic 1. They are asserted
 * because a script branches on them, and they are deliberately absent from the
 * commands' own `--help`, which may only say "non-zero".
 */

const DEPLOYMENT_ID = "11111111-1111-4111-8111-111111111111";
const SESSION_ID = "22222222-2222-4222-8222-222222222222";

const SESSION = {
  token: "relay-token-value",
  sessionId: SESSION_ID,
  expiresInSeconds: 60,
  websocketPath: "/voice-relay-web",
  avatar: {
    provider: "runway",
    serverUrl: "wss://example.livekit.cloud",
    token: "room-token-value",
    roomName: "avatar-room",
    avatarIdentity: "avatar-agent",
    audioSampleRate: 16000,
    maxDurationSeconds: 300
  }
};

let stub: Stub;

beforeAll(async () => {
  stub = await startStub();
});

afterAll(async () => {
  await stub.close();
});

beforeEach(() => {
  stub.seen.length = 0;
  stub.answers.length = 0;
});

/** The one request a case expects, with the header every request must carry. */
const request = (method: string, url: string) => [
  { method, url, apiKey: TEST_API_KEY, contentType: undefined, body: "" }
];

describe("deployment avatar-session", () => {
  const argv = ["deployment", "avatar-session", DEPLOYMENT_ID];
  const path = `/api/public/v1/deployments/${DEPLOYMENT_ID}/avatar-session`;

  it("POSTs with no body, and --json is the route's response untouched", async () => {
    stub.answers.push(ok(SESSION, 201));

    const result = await run(stub, ["--json", ...argv]);

    expect(stub.seen).toEqual(request("POST", path));
    expect({ exitCode: result.exitCode, document: JSON.parse(result.stdout) }).toEqual({
      exitCode: 0,
      document: SESSION
    });
  });

  it("prints both credentials and the exact command that ends the session", async () => {
    stub.answers.push(ok(SESSION, 201));

    const result = await run(stub, argv);

    expect(result.exitCode).toBe(0);
    for (const expected of [
      "relay-token-value",
      "room-token-value",
      "wss://example.livekit.cloud",
      "avatar-agent",
      "billed by the second",
      `nexus deployment avatar-session-end ${DEPLOYMENT_ID} ${SESSION_ID}`
    ]) {
      expect(result.stdout).toContain(expected);
    }
  });

  it.each([
    [400, "VALIDATION_ERROR", 5],
    [403, "FORBIDDEN", 3],
    [404, "NOT_FOUND", 4],
    [409, "HTTP_409", 5],
    [503, "HTTP_503", 6],
    [502, "HTTP_502", 6]
  ])("a %i %s exits %i, names the code, and is sent ONCE", async (status, code, exitCode) => {
    // ONCE is the half that costs money if it regresses: a mint replayed after
    // a 502 could start a second billed session behind a first that did start.
    stub.answers.push(refusal(status, code, "refused by the stub"));

    const result = await run(stub, ["--json", ...argv]);

    expect({ sent: stub.seen.length, exitCode: result.exitCode }).toEqual({ sent: 1, exitCode });
    expect(result.all).toContain(code);
  });
});

describe("deployment avatar-session-end", () => {
  const argv = ["deployment", "avatar-session-end", DEPLOYMENT_ID, SESSION_ID];

  it("POSTs to .../avatar-session/:sessionId/end with no body", async () => {
    stub.answers.push(ok({ sessionId: SESSION_ID, ended: true }));

    const result = await run(stub, ["--json", ...argv]);

    expect(stub.seen).toEqual(
      request(
        "POST",
        `/api/public/v1/deployments/${DEPLOYMENT_ID}/avatar-session/${SESSION_ID}/end`
      )
    );
    expect({ exitCode: result.exitCode, document: JSON.parse(result.stdout) }).toEqual({
      exitCode: 0,
      document: { success: true, message: "Avatar session ended.", sessionId: SESSION_ID }
    });
  });

  it("refuses a missing session id before anything is sent", async () => {
    const result = await run(stub, ["deployment", "avatar-session-end", DEPLOYMENT_ID]).catch(
      (thrown: unknown) => thrown
    );

    // Commander refuses the invocation; whichever way it surfaces, no request
    // left the process.
    expect(result).toBeDefined();
    expect(stub.seen).toEqual([]);
  });
});

describe("avatar list", () => {
  const listed = {
    avatars: [
      { type: "custom", id: "avatar-1", name: "Support", imageUrl: null, status: "READY" },
      {
        type: "custom",
        id: "avatar-2",
        name: "Sales",
        imageUrl: "https://x/y.png",
        status: "PROCESSING"
      }
    ]
  };

  it("GETs /avatars/runway and prints id, name and status", async () => {
    stub.answers.push(ok(listed));

    const result = await run(stub, ["avatar", "list"]);

    expect(stub.seen).toEqual(request("GET", "/api/public/v1/avatars/runway"));
    expect(result.exitCode).toBe(0);
    for (const expected of ["avatar-1", "Support", "READY", "avatar-2", "PROCESSING"]) {
      expect(result.stdout).toContain(expected);
    }
  });

  it("--json is the route's response untouched", async () => {
    stub.answers.push(ok(listed));

    const result = await run(stub, ["--json", "avatar", "list"]);

    expect(JSON.parse(result.stdout)).toEqual(listed);
  });

  it("a 424 exits 1 and the message names the missing keys", async () => {
    stub.answers.push(
      refusal(
        424,
        "AVATAR_PROVIDER_NOT_CONFIGURED",
        "The organization has no usable runway and livekit key.",
        { missing: ["runway", "livekit"] }
      )
    );

    const result = await run(stub, ["--json", "avatar", "list"]);

    expect(result.exitCode).toBe(1);
    for (const expected of ["AVATAR_PROVIDER_NOT_CONFIGURED", "runway and livekit"]) {
      expect(result.all).toContain(expected);
    }
  });
});

describe("vault providers and vault list", () => {
  it("vault providers GETs /vault/providers and prints each provider's field names", async () => {
    const catalog = {
      providers: [
        {
          id: "livekit",
          category: "custom",
          displayName: "LiveKit",
          requiredSecrets: ["url", "apiKey", "apiSecret"],
          optionalSecrets: [],
          description: null,
          docsUrl: null
        }
      ]
    };
    stub.answers.push(ok(catalog), ok(catalog));

    const human = await run(stub, ["vault", "providers"]);
    const json = await run(stub, ["--json", "vault", "providers"]);

    expect(stub.seen[0]).toEqual(request("GET", "/api/public/v1/vault/providers")[0]);
    expect(human.stdout).toContain("url, apiKey, apiSecret");
    expect({ exitCode: json.exitCode, document: JSON.parse(json.stdout) }).toEqual({
      exitCode: 0,
      document: catalog
    });
  });

  it("vault list GETs /vault/secrets, and says so when nothing is stored", async () => {
    stub.answers.push(ok({ secrets: [] }));

    const result = await run(stub, ["vault", "list"]);

    expect(stub.seen).toEqual(request("GET", "/api/public/v1/vault/secrets"));
    expect({
      exitCode: result.exitCode,
      saysEmpty: result.stdout.includes("No provider keys")
    }).toEqual({ exitCode: 0, saysEmpty: true });
  });

  it("a 403 for a key without vault:read exits 3", async () => {
    stub.answers.push(refusal(403, "FORBIDDEN", "Missing scope vault:read."));

    const result = await run(stub, ["--json", "vault", "list"]);

    expect(result.exitCode).toBe(3);
    expect(result.all).toContain("vault:read");
  });
});

describe("vault delete", () => {
  it("with --yes, DELETEs /vault/secrets/:provider with no body", async () => {
    stub.answers.push(ok({ provider: "runway", deleted: true }));

    const result = await run(stub, ["--json", "vault", "delete", "runway", "--yes"]);

    expect(stub.seen).toEqual(request("DELETE", "/api/public/v1/vault/secrets/runway"));
    expect({ exitCode: result.exitCode, document: JSON.parse(result.stdout) }).toEqual({
      exitCode: 0,
      document: { success: true, message: "Vault secret deleted.", provider: "runway" }
    });
  });

  it("WITHOUT --yes and without a terminal, refuses and sends nothing", async () => {
    // A test process has no TTY on stdin, which is the CI case this guards.
    const result = await run(stub, ["--json", "vault", "delete", "runway"]);

    expect({ sent: stub.seen.length, exitCode: result.exitCode }).toEqual({ sent: 0, exitCode: 5 });
    expect(result.all).toContain("--yes");
  });

  it.each([
    [400, "VAULT_PROVIDER_NOT_CONFIGURABLE", 5],
    [404, "VAULT_SECRET_NOT_FOUND", 4],
    [409, "VAULT_SECRET_POOL_MANAGED", 5]
  ])("a %i %s exits %i and names the code", async (status, code, exitCode) => {
    stub.answers.push(refusal(status, code, "refused by the stub"));

    const result = await run(stub, ["--json", "vault", "delete", "runway", "--yes"]);

    expect(result.exitCode).toBe(exitCode);
    expect(result.all).toContain(code);
  });
});
