import { ConversationsResource } from "@agent-nexus/sdk";
import { Command } from "commander";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setJsonMode } from "../../output";

/**
 * `nexus conversation recording <call-sid>` asks the CALLS route for the call it
 * was given, and hands back the presigned URL with its expiry.
 *
 * The real `ConversationsResource` runs over a fake transport, so the path
 * asserted is the one the SDK actually built from the argument.
 */
const { request } = vi.hoisted(() => ({ request: vi.fn() }));

vi.mock("../../client", () => ({
  createClient: () => ({ conversations: new ConversationsResource({ request } as never) })
}));

import { registerConversationRecordingCommand } from "./recording.command";

const CALL_SID = "CA0123456789abcdef0123456789abcdef";
const DOWNLOAD = {
  url: "https://recordings.example.test/voice-calls/org/CA0123.wav?X-Amz-Signature=planted",
  expiresAt: "2026-12-08T10:05:00.000Z"
};

async function run(): Promise<string> {
  const program = new Command();
  program.name("nexus").exitOverride().option("--json", "Output as JSON");
  registerConversationRecordingCommand(program.command("conversation"), program);
  setJsonMode(true);
  const out: string[] = [];
  const log = vi.spyOn(console, "log").mockImplementation((...a: unknown[]) => {
    out.push(a.map(String).join(" "));
  });
  try {
    await program.parseAsync(["node", "nexus", "conversation", "recording", CALL_SID]);
    return out.join("\n");
  } finally {
    log.mockRestore();
  }
}

beforeEach(() => {
  request.mockReset();
  request.mockResolvedValue(DOWNLOAD);
});

afterEach(() => {
  setJsonMode(false);
  process.exitCode = undefined;
});

describe("nexus conversation recording", () => {
  it("GETs the recording route of the call it was given", async () => {
    // Mutation that reds this: call any other route, or pass a conversation id.
    await run();
    expect(request).toHaveBeenCalledTimes(1);
    expect(request.mock.calls[0]?.slice(0, 2)).toEqual(["GET", `/calls/${CALL_SID}/recording`]);
  });

  it("prints {url, expiresAt} as one JSON document under --json", async () => {
    // Mutation that reds this: drop either field from the printed record.
    const stdout = await run();
    expect(JSON.parse(stdout)).toEqual(DOWNLOAD);
  });

  it("exits 0 on success", async () => {
    await run();
    expect(process.exitCode).toBeUndefined();
  });
});
