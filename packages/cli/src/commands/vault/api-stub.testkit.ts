import http from "node:http";
import type { AddressInfo } from "node:net";

import { vi } from "vitest";

import { buildRootProgram } from "../../index";
import { setJsonMode } from "../../output";
import { resetResolvedBodies } from "../../util/body";

/**
 * A LOOPBACK STUB OF THE API, AND A RUNNER THAT DRIVES THE REAL ROOT PROGRAM AT
 * IT. Shared by the two specs for the live video avatar and vault commands.
 *
 * The seam is the SOCKET, not `createClient`: a mocked client proves a command
 * called a method with some arguments, and proves nothing about the verb, the
 * path, the headers or the bytes that leave the process, which is the claim
 * under test. `body-scalar-reaches-the-action.test.ts` established the shape.
 *
 * Every stream a command can write to is captured, because "it is not on
 * stdout" is not the same claim as "it was not printed": the printers use
 * `console.log`, failures use `console.error`, and the retry notice and the
 * `--json` error path write to `process.stderr` directly.
 */

/** One request as the stub received it. */
export interface SeenRequest {
  method: string;
  url: string;
  apiKey: string | undefined;
  contentType: string | undefined;
  body: string;
}

/** What the stub answers one request with. */
export interface StubAnswer {
  status: number;
  /** Sent as the response body, JSON-encoded. */
  json: unknown;
  headers?: Record<string, string>;
}

export interface Stub {
  baseUrl: string;
  seen: SeenRequest[];
  /** Answers are consumed in order; the last one repeats. */
  answers: StubAnswer[];
  close: () => Promise<void>;
}

export const ok = (data: unknown, status = 200): StubAnswer => ({
  status,
  json: { success: true, data }
});

export const refusal = (
  status: number,
  code: string,
  message: string,
  details?: unknown
): StubAnswer => ({
  status,
  json: { success: false, error: { code, message, ...(details === undefined ? {} : { details }) } }
});

export async function startStub(): Promise<Stub> {
  const seen: SeenRequest[] = [];
  const answers: StubAnswer[] = [];
  const server = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer) => chunks.push(chunk));
    req.on("end", () => {
      seen.push({
        method: req.method ?? "",
        url: req.url ?? "",
        apiKey: req.headers["api-key"] as string | undefined,
        contentType: req.headers["content-type"],
        body: Buffer.concat(chunks).toString("utf8")
      });
      const answer = (answers.length > 1 ? answers.shift() : answers[0]) ?? ok({});
      res.writeHead(answer.status, { "content-type": "application/json", ...answer.headers });
      res.end(JSON.stringify(answer.json));
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  return {
    baseUrl: `http://127.0.0.1:${String(port)}`,
    seen,
    answers,
    close: () => new Promise<void>((resolve) => server.close(() => resolve()))
  };
}

/** Everything one invocation wrote, and how it exited. */
export interface Outcome {
  stdout: string;
  stderr: string;
  /** stdout and stderr together: the haystack for "was it printed anywhere". */
  all: string;
  exitCode: number;
}

/** The API key every run sends. Assembled so no credential-shaped literal sits in source. */
export const TEST_API_KEY = ["nxs", "u", "avatarvaultwire"].join("_");

/**
 * Run one command line through the real root program against the stub.
 *
 * Global state is reset on the way out — JSON mode, the exit code and the
 * `--body` memo — because all three outlive a command in a test process and a
 * leak between cases would make one case pass on another's state.
 */
export async function run(stub: Stub, argv: readonly string[]): Promise<Outcome> {
  const out: string[] = [];
  const err: string[] = [];
  const text = (args: unknown[]): string => args.map((arg) => String(arg)).join(" ") + "\n";
  const spies = [
    vi.spyOn(console, "log").mockImplementation((...args) => void out.push(text(args))),
    vi.spyOn(console, "info").mockImplementation((...args) => void out.push(text(args))),
    vi.spyOn(console, "error").mockImplementation((...args) => void err.push(text(args))),
    vi.spyOn(console, "warn").mockImplementation((...args) => void err.push(text(args))),
    vi
      .spyOn(process.stdout, "write")
      .mockImplementation((chunk) => (out.push(String(chunk)), true)),
    vi.spyOn(process.stderr, "write").mockImplementation((chunk) => (err.push(String(chunk)), true))
  ];
  const exitCodeWas = process.exitCode;
  process.exitCode = undefined;
  try {
    await buildRootProgram().parseAsync(
      ["--base-url", stub.baseUrl, "--api-key", TEST_API_KEY, ...argv],
      { from: "user" }
    );
    const exitCode = typeof process.exitCode === "number" ? process.exitCode : 0;
    const stdout = out.join("");
    const stderr = err.join("");
    return { stdout, stderr, all: stdout + stderr, exitCode };
  } finally {
    for (const spy of spies) spy.mockRestore();
    process.exitCode = exitCodeWas;
    setJsonMode(false);
    resetResolvedBodies();
  }
}
