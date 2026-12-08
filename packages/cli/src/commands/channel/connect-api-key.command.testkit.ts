import { Command } from "commander";
import { type Mock, vi } from "vitest";

import { setJsonMode } from "../../output";
import { registerChannelConnectApiKeyCommand } from "./connect-api-key.command";

/**
 * The harness every `nexus channel connect-api-key` spec drives the real leaf
 * through. Each spec still declares its own `vi.mock("../../client", …)` over a
 * hoisted `request` — `vi.mock` is hoisted per test FILE, so it cannot live here
 * — and hands that `request` to {@link sentRequest}.
 */
export interface ConnectApiKeyRun {
  exitCode: typeof process.exitCode;
  stdout: string;
  stderr: string;
}

/** Run the real leaf; report the exit code, stdout, and everything sent to stderr. */
export async function runConnectApiKey(argv: string[]): Promise<ConnectApiKeyRun> {
  const program = new Command();
  program.name("nexus").exitOverride().option("--json", "Output as JSON");
  registerChannelConnectApiKeyCommand(program.command("channel"), program);
  setJsonMode(true);
  const out: string[] = [];
  const log = vi.spyOn(console, "log").mockImplementation((...a: unknown[]) => {
    out.push(a.map(String).join(" "));
  });
  const err: string[] = [];
  const error = vi.spyOn(console, "error").mockImplementation((...a: unknown[]) => {
    err.push(a.map(String).join(" "));
  });
  const write = vi.spyOn(process.stderr, "write").mockImplementation((chunk: unknown) => {
    err.push(String(chunk));
    return true;
  });
  try {
    await program.parseAsync(["node", "nexus", "channel", "connect-api-key", ...argv]);
    return { exitCode: process.exitCode, stdout: out.join("\n"), stderr: err.join("\n") };
  } finally {
    log.mockRestore();
    error.mockRestore();
    write.mockRestore();
  }
}

/** The one request the command made through `request`, or null when it sent nothing. */
export function sentRequest(request: Mock): { method: string; path: string; body: unknown } | null {
  if (request.mock.calls.length === 0) return null;
  const [method, path, options] = request.mock.calls[0] as [string, string, { body?: unknown }];
  return { method, path, body: options?.body };
}
