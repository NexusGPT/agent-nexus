import { ApiKeyConnectionsResource } from "@agent-nexus/sdk";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { EXIT_CODES } from "../../exit-codes";
import { setJsonMode } from "../../output";
import { resetResolvedBodies } from "../../util/body";
import { MIN_V8_NEEDLE, v8QuotedNeedle } from "../../util/v8-quoted-needle.testkit";

/**
 * What `nexus channel connect-api-key` puts ON THE WIRE, what it refuses before
 * anything is sent, and that the token it was handed never reaches stdout.
 *
 * The real `ApiKeyConnectionsResource` runs over a fake transport, so each case
 * reads the request the SDK built — the method, the path and the body — rather
 * than asserting on a mocked resource method.
 */
const { request } = vi.hoisted(() => ({ request: vi.fn() }));

vi.mock("../../client", () => ({
  createClient: () => ({ apiKeyConnections: new ApiKeyConnectionsResource({ request } as never) })
}));

import { runConnectApiKey as run, sentRequest } from "./connect-api-key.command.testkit";

const SENTINEL = "SENTINEL-bot-token-9c2e";
const TOKEN = "123456:planted-bot-token-value";
const PARENT = "7b1e0c1e-4a52-4d39-9d2c-6f3a2b9f0a11";
const CREATED = {
  id: "0f4c3b2a-1111-4222-8333-944455556666",
  service: "TELEGRAM",
  name: "Support bot",
  description: null,
  status: "CONNECTED",
  apiKeyConnectionId: null,
  oauthConnectionId: null,
  createdAt: "2026-12-08T10:00:00.000Z"
};

const sent = () => sentRequest(request);

beforeEach(() => {
  request.mockReset();
  request.mockResolvedValue(CREATED);
});

afterEach(() => {
  setJsonMode(false);
  process.exitCode = undefined;
});

describe("nexus channel connect-api-key", () => {
  it("posts the service and every --credential pair to /api-key-connections", async () => {
    // Mutation that reds this: drop `credentials` from the merged body, or send
    // the pairs under any other key.
    await run([
      "--service",
      "SLACK_BOT",
      "--credential",
      `botToken=${TOKEN}`,
      "--credential",
      "signingSecret=s3"
    ]);
    expect(sent()).toEqual({
      method: "POST",
      path: "/api-key-connections",
      body: { service: "SLACK_BOT", credentials: { botToken: TOKEN, signingSecret: "s3" } }
    });
  });

  it("keeps a credential VALUE byte for byte — `=` and spaces inside it included", async () => {
    // Mutation that reds this: split the pair on every `=`, or trim the value.
    await run(["--service", "TELEGRAM", "--credential", "botToken= a=b "]);
    expect(sent()?.body).toEqual({ service: "TELEGRAM", credentials: { botToken: " a=b " } });
  });

  it("merges --credential over --body's own credentials, key by key", async () => {
    // Mutation that reds this: replace the body's credentials instead of merging.
    await run([
      "--service",
      "TWILIO",
      "--body",
      '{"credentials":{"accountSid":"AC1","authToken":"old"}}',
      "--credential",
      "authToken=new"
    ]);
    expect(sent()?.body).toEqual({
      service: "TWILIO",
      credentials: { accountSid: "AC1", authToken: "new" }
    });
  });

  it("maps --parent-connection-id to apiKeyConnectionId and sends {} credentials for a child", async () => {
    // Mutation that reds this: send the flag under its own camelCase name, or
    // refuse a child that carries no credentials of its own.
    await run(["--service", "FB_MESSENGER_PAGE", "--parent-connection-id", PARENT]);
    expect(sent()?.body).toEqual({
      service: "FB_MESSENGER_PAGE",
      credentials: {},
      apiKeyConnectionId: PARENT
    });
  });

  it("refuses with NO credentials and no parent, and sends nothing", async () => {
    const { exitCode } = await run(["--service", "TELEGRAM"]);
    expect(exitCode).toBe(EXIT_CODES["invalid-input"]);
    expect(sent()).toBeNull();
  });

  it("refuses a pair with no key, and sends nothing", async () => {
    const { exitCode } = await run(["--service", "TELEGRAM", "--credential", `=${TOKEN}`]);
    expect(exitCode).toBe(EXIT_CODES["invalid-input"]);
    expect(sent()).toBeNull();
  });

  it("CONTROL: the harness sees a request when the input is valid", async () => {
    // Without this, the two refusal arms above pass on a leaf that never sends.
    await run(["--service", "TELEGRAM", "--credential", `botToken=${TOKEN}`]);
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("never prints the token, on success or on the malformed-pair refusal", async () => {
    // Mutation that reds this: echo the offending pair in the refusal message.
    const ok = await run(["--service", "TELEGRAM", "--credential", `botToken=${TOKEN}`]);
    const refused = await run(["--service", "TELEGRAM", "--credential", `=${TOKEN}`]);
    expect(ok.stdout).toContain(CREATED.id);
    expect(ok.stdout).not.toContain(TOKEN);
    expect(refused.stdout.length).toBeGreaterThan(0);
    expect(refused.stdout).not.toContain(TOKEN);
  });

  it("never prints the token when --body is malformed JSON, on either stream", async () => {
    // Mutation that reds this: make `jsonParseFailure` (util/json-parse-failure.ts)
    // interpolate the document or V8's own message — the bare token below is the
    // malformation V8 quotes back as `Unexpected token 'S', ..."botToken":SENTINEL-b"...`.
    // V8 quotes only that truncated window, so the arms search for its derived
    // NEEDLE: a full-sentinel absence passes over the V8-message mutation.
    resetResolvedBodies();
    const malformed = `{"credentials":{"botToken":${SENTINEL}}}`;
    const needle = v8QuotedNeedle(SENTINEL, malformed);
    // CONTROL: V8 quotes enough of the token to identify it, or the two
    // absences below mean nothing. Reds if V8 stops quoting the bad token.
    expect(needle.length).toBeGreaterThanOrEqual(MIN_V8_NEEDLE);
    const { exitCode, stdout, stderr } = await run(["--service", "TELEGRAM", "--body", malformed]);
    expect(exitCode).not.toBeUndefined();
    expect(`${stdout}\n${stderr}`).toContain("Invalid JSON in --body");
    expect(stdout).not.toContain(needle);
    expect(stderr).not.toContain(needle);
    expect(sent()).toBeNull();
  });
});
