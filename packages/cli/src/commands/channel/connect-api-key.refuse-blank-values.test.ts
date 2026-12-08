import { ApiKeyConnectionsResource } from "@agent-nexus/sdk";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { EXIT_CODES } from "../../exit-codes";
import { setJsonMode } from "../../output";
import { resetResolvedBodies } from "../../util/body";

/**
 * `nexus channel connect-api-key` refuses a BLANK value — what an unset shell
 * variable expands to — instead of sending it. Driven through the real leaf over
 * a fake transport, so each arm reads whether a request was BUILT, not whether a
 * mocked resource method was called.
 */
const { request } = vi.hoisted(() => ({ request: vi.fn() }));

vi.mock("../../client", () => ({
  createClient: () => ({ apiKeyConnections: new ApiKeyConnectionsResource({ request } as never) })
}));

import { runConnectApiKey as run, sentRequest } from "./connect-api-key.command.testkit";

const TOKEN = "123456:planted-bot-token-value";
const sent = () => sentRequest(request);

beforeEach(() => {
  request.mockReset();
  request.mockResolvedValue({ id: "0f4c3b2a-1111-4222-8333-944455556666", service: "TELEGRAM" });
  resetResolvedBodies();
});

afterEach(() => {
  setJsonMode(false);
  process.exitCode = undefined;
});

describe("nexus channel connect-api-key — a blank value is refused, not sent", () => {
  it("refuses an empty --parent-connection-id instead of storing a top-level connection", async () => {
    // Mutation that reds this: delete the `parentConnectionId` row from
    // BLANK_REFUSED_FLAGS (connect-api-key.refuse-blank-values.ts). `""` then
    // counts as a parent, the missing-credentials refusal is skipped, and the
    // body goes out as `{ credentials: {}, apiKeyConnectionId: "" }` — exit 0.
    const { exitCode } = await run([
      "--service",
      "FB_MESSENGER_PAGE",
      "--parent-connection-id",
      ""
    ]);
    expect(exitCode).toBe(EXIT_CODES["invalid-input"]);
  });

  it("sends nothing on an empty --parent-connection-id", async () => {
    // Mutation that reds this: the same row deletion — the request is made.
    await run(["--service", "FB_MESSENGER_PAGE", "--parent-connection-id", ""]);
    expect(sent()).toBeNull();
  });

  it("refuses a WHITESPACE-ONLY --parent-connection-id, even beside credentials", async () => {
    // Mutation that reds this: test `value === ""` instead of `value.trim() === ""`
    // in `isBlank` — "  " is then sent as the parent id.
    await run([
      "--service",
      "TELEGRAM",
      "--credential",
      `botToken=${TOKEN}`,
      "--parent-connection-id",
      "  "
    ]);
    expect(sent()).toBeNull();
  });

  it("names the flag in the refusal", async () => {
    // Mutation that reds this: interpolate anything but `flag` into the message.
    const { stdout, stderr } = await run([
      "--service",
      "FB_MESSENGER_PAGE",
      "--parent-connection-id",
      ""
    ]);
    expect(`${stdout}\n${stderr}`).toContain("--parent-connection-id is empty");
  });

  it("names the unset-variable cause in the refusal", async () => {
    // Mutation that reds this: drop the shell-variable sentence from the message.
    const { stdout, stderr } = await run([
      "--service",
      "FB_MESSENGER_PAGE",
      "--parent-connection-id",
      ""
    ]);
    expect(`${stdout}\n${stderr}`).toContain("shell variable that expanded to nothing");
  });

  it("refuses an empty --name rather than writing it over --body's name", async () => {
    // Mutation that reds this: delete the `name` row from BLANK_REFUSED_FLAGS —
    // `mergeBodyWithFlags` then sends `name: ""` in place of "Support bot".
    await run([
      "--service",
      "TELEGRAM",
      "--body",
      `{"name":"Support bot","credentials":{"botToken":"${TOKEN}"}}`,
      "--name",
      ""
    ]);
    expect(sent()).toBeNull();
  });

  it("refuses an empty --description rather than writing it over --body's description", async () => {
    // Mutation that reds this: delete the `description` row from
    // BLANK_REFUSED_FLAGS — `description: ""` is sent over the body's value.
    await run([
      "--service",
      "TELEGRAM",
      "--body",
      `{"description":"prod bot","credentials":{"botToken":"${TOKEN}"}}`,
      "--description",
      ""
    ]);
    expect(sent()).toBeNull();
  });

  it("refuses an empty apiKeyConnectionId inside --body, which satisfies the parent check the same way", async () => {
    // Mutation that reds this: delete the `base?.apiKeyConnectionId` check in
    // refuseBlankConnectApiKeyValues — the body's `""` counts as a parent and
    // `{ apiKeyConnectionId: "", service: …, credentials: {} }` is sent.
    await run(["--service", "FB_MESSENGER_PAGE", "--body", '{"apiKeyConnectionId":""}']);
    expect(sent()).toBeNull();
  });

  it("CONTROL: a --name that carries text is still sent", async () => {
    // Without this, every arm above passes on a check that refuses EVERY string.
    // Mutation that reds this: make `isBlank` return true for any string.
    await run([
      "--service",
      "TELEGRAM",
      "--credential",
      `botToken=${TOKEN}`,
      "--name",
      "Support bot"
    ]);
    expect(sent()?.body).toEqual({
      service: "TELEGRAM",
      credentials: { botToken: TOKEN },
      name: "Support bot"
    });
  });

  it("a real --parent-connection-id beside a blank body apiKeyConnectionId is sent, carrying the flag's id", async () => {
    // The flag wins the merge (`mergeBodyWithFlags` writes every non-`undefined`
    // flag over the body field), so the body's blank never reaches the wire.
    // Mutation that reds this: drop the `opts.parentConnectionId === undefined`
    // conjunct from the body check in refuseBlankConnectApiKeyValues — this
    // valid child create is then refused and nothing is sent.
    const parent = "7b1e0c1e-4a52-4d39-9d2c-6f3a2b9f0a11";
    await run([
      "--service",
      "FB_MESSENGER_PAGE",
      "--parent-connection-id",
      parent,
      "--body",
      '{"apiKeyConnectionId":""}'
    ]);
    expect(sent()?.body).toEqual({
      apiKeyConnectionId: parent,
      service: "FB_MESSENGER_PAGE",
      credentials: {}
    });
  });

  it("CONTROL: a non-blank apiKeyConnectionId inside --body is still sent as the parent", async () => {
    // Without this, the --body arm above passes on a check that refuses any body parent.
    // Mutation that reds this: drop the `isBlank` call so any `apiKeyConnectionId` is refused.
    const parent = "7b1e0c1e-4a52-4d39-9d2c-6f3a2b9f0a11";
    await run(["--service", "FB_MESSENGER_PAGE", "--body", `{"apiKeyConnectionId":"${parent}"}`]);
    expect(sent()?.body).toEqual({
      apiKeyConnectionId: parent,
      service: "FB_MESSENGER_PAGE",
      credentials: {}
    });
  });
});
