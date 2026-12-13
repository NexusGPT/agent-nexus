import { V1Api } from "@agent-nexus/sdk";
import { Command } from "commander";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setJsonMode } from "../../output";

/**
 * `nexus conversation live-calls` asks the live-calls route and hands back every
 * row it answers.
 *
 * The real generated `V1Api` runs over a fake transport, so the path asserted is
 * the one the SDK actually built.
 */
const { request } = vi.hoisted(() => ({ request: vi.fn() }));

vi.mock("../../client", () => ({
  createClient: () => ({ v1: new V1Api({ request } as never) })
}));

import { registerConversationLiveCallsCommand } from "./live-calls.command";

const CALLS = [
  {
    callSid: "CA0123456789abcdef0123456789abcdef",
    conversationId: null,
    deploymentId: "0f9e8d7c-6b5a-4321-8765-43210fedcba9",
    channel: "phone",
    startedAt: "2026-12-12T10:04:31.000Z"
  }
];

async function run(): Promise<string> {
  const program = new Command();
  program.name("nexus").exitOverride().option("--json", "Output as JSON");
  registerConversationLiveCallsCommand(program.command("conversation"), program);
  setJsonMode(true);
  const out: string[] = [];
  const log = vi.spyOn(console, "log").mockImplementation((...a: unknown[]) => {
    out.push(a.map(String).join(" "));
  });
  try {
    await program.parseAsync(["node", "nexus", "conversation", "live-calls"]);
    return out.join("\n");
  } finally {
    log.mockRestore();
  }
}

beforeEach(() => {
  request.mockReset();
  request.mockResolvedValue(CALLS);
});

afterEach(() => {
  setJsonMode(false);
  process.exitCode = undefined;
});

describe("nexus conversation live-calls", () => {
  it("GETs the live-calls route", async () => {
    // Mutation that reds this: call any other client.v1 method.
    await run();
    expect(request).toHaveBeenCalledTimes(1);
    expect(request.mock.calls[0]?.slice(0, 2)).toEqual(["GET", "/calls/live"]);
  });

  it("prints every row and field as one JSON array under --json", async () => {
    // Mutation that reds this: wrap the rows, or drop a field from them.
    expect(JSON.parse(await run())).toEqual(CALLS);
  });

  it("exits non-zero when the route refuses", async () => {
    // Mutation that reds this: drop the catch's `process.exitCode` assignment.
    request.mockRejectedValue(new Error("refused"));
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await run().finally(() => err.mockRestore());
    expect(process.exitCode).not.toBeUndefined();
    expect(process.exitCode).not.toBe(0);
  });
});
