import { spawn } from "node:child_process";

import { getCurrentTest } from "vitest/suite";

/**
 * A child process for a test, WITHOUT holding the worker's event loop.
 *
 * `execFileSync` and `spawnSync` block the thread for the child's whole life. A
 * vitest worker answers its RPC (`onTaskUpdate` and the rest) on that thread, so a
 * child that outlives the RPC timeout fails the run with an unhandled error no
 * assertion explains — the stall `test/event-loop-stall-guard.setup.ts` refuses.
 * These two run the child through `spawn` and await it.
 *
 * They return and throw the SYNCHRONOUS shapes: `spawnAsync` resolves what
 * `spawnSync` returns, and `execFileAsync` resolves stdout or rejects with
 * `status`, `signal`, `stdout` and `stderr` on the error, as `execFileSync` throws.
 *
 * Started inside a test, the child is bound to that test's own `signal`, which
 * vitest aborts when the test's timeout fires — so the test's budget is the
 * child's budget, and there is no second number to keep below it. Outside a test
 * (a `beforeAll`, module scope) there is no signal; an explicit one wins.
 */

export interface ChildOptions {
  readonly cwd?: string;
  readonly env?: NodeJS.ProcessEnv;
  /** Kill the child when this aborts. Defaults to the current test's own signal. */
  readonly signal?: AbortSignal;
  /** Stream the child's stdout and stderr to this process's; the result then carries neither. */
  readonly inheritOutput?: boolean;
}

/** What `spawnSync` returns with `encoding: "utf8"`. */
export interface ChildResult {
  readonly status: number | null;
  readonly signal: NodeJS.Signals | null;
  readonly stdout: string;
  readonly stderr: string;
  /** Set when the child could not be started at all (ENOENT, EACCES). */
  readonly error?: Error;
}

/** What `execFileSync` throws: the result's fields on an Error. */
export type ChildFailure = Error & Omit<ChildResult, "error">;

/** Run a child to completion and resolve its result. Never rejects on a non-zero exit. */
export function spawnAsync(
  command: string,
  args: readonly string[],
  options: ChildOptions = {}
): Promise<ChildResult> {
  const output = options.inheritOutput === true ? "inherit" : "pipe";
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd: options.cwd,
      env: options.env,
      signal: options.signal ?? getCurrentTest()?.context.signal,
      stdio: ["ignore", output, output]
    });
    let stdout = "";
    let stderr = "";
    child.stdout?.setEncoding("utf8").on("data", (chunk: string) => (stdout += chunk));
    child.stderr?.setEncoding("utf8").on("data", (chunk: string) => (stderr += chunk));
    let failed: Error | undefined;
    // An abort is not a failed start: `spawn` reports it as an `AbortError` and
    // kills the child, whose `close` then carries the real signal.
    child.on("error", (error) => {
      if (error.name !== "AbortError") failed = error;
    });
    // `close`, not `exit`: `exit` can fire before the pipes have flushed.
    child.on("close", (status, signal) =>
      resolve(
        failed === undefined
          ? { status, signal, stdout, stderr }
          : { status: null, signal: null, stdout, stderr, error: failed }
      )
    );
  });
}

/** Resolve the child's stdout; reject as `execFileSync` throws on a non-zero exit or a failed start. */
export async function execFileAsync(
  command: string,
  args: readonly string[],
  options: ChildOptions = {}
): Promise<string> {
  const result = await spawnAsync(command, args, options);
  if (result.error === undefined && result.status === 0) return result.stdout;
  const reason =
    result.error?.message ??
    (result.signal === null ? `exited ${String(result.status)}` : `killed by ${result.signal}`);
  const failure: ChildFailure = Object.assign(
    new Error(`Command failed: ${command} ${args.join(" ")}: ${reason}\n${result.stderr}`),
    { status: result.status, signal: result.signal, stdout: result.stdout, stderr: result.stderr }
  );
  throw failure;
}
