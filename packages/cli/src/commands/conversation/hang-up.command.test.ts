import { Command } from "commander";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setJsonMode } from "../../output";

/**
 * `nexus conversation hang-up <call-sid>` ends the call it was given and reports what
 * confirmed it, and a hang-up nothing confirmed is never reported as one.
 */
const { callHangUp } = vi.hoisted(() => ({ callHangUp: vi.fn() }));

vi.mock("../../client", () => ({
  createClient: () => ({ v1: { calls: { callHangUp } } })
}));

import { registerConversationHangUpCommand } from "./hang-up.command";

const CALL_SID = "CA0123456789abcdef0123456789abcdef";
const HUNG_UP = {
  callSid: CALL_SID,
  channel: "phone",
  relay: "acknowledged",
  phoneLeg: "completed"
};

async function run(): Promise<string> {
  const program = new Command();
  program.name("nexus").exitOverride().option("--json", "Output as JSON");
  registerConversationHangUpCommand(program.command("conversation"), program);
  setJsonMode(true);
  const out: string[] = [];
  const log = vi.spyOn(console, "log").mockImplementation((...a: unknown[]) => {
    out.push(a.map(String).join(" "));
  });
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  try {
    await program.parseAsync(["node", "nexus", "conversation", "hang-up", CALL_SID]);
    return out.join("\n");
  } finally {
    log.mockRestore();
    error.mockRestore();
  }
}

beforeEach(() => {
  callHangUp.mockReset();
  callHangUp.mockResolvedValue(HUNG_UP);
});

afterEach(() => {
  setJsonMode(false);
  process.exitCode = undefined;
});

describe("nexus conversation hang-up", () => {
  it("hangs up the call it was given", async () => {
    // Mutation that reds this: pass anything but the argument.
    await run();
    expect(callHangUp.mock.calls).toEqual([[CALL_SID]]);
  });

  it("prints what confirmed it as one JSON document under --json", async () => {
    // Mutation that reds this: print a bare success, or drop `relay`.
    expect(JSON.parse(await run())).toEqual(HUNG_UP);
  });

  it("exits non-zero when the hang-up was refused", async () => {
    // Mutation that reds this: swallow the rejection — a script would read exit 0 as a call
    // that ended.
    callHangUp.mockRejectedValue(new Error("the call may still be running"));
    await run();
    expect(process.exitCode).toBeGreaterThan(0);
  });
});
