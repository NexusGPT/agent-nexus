import { spawn } from "node:child_process";

/**
 * ONE AWAITED CHILD PROCESS, BOTH STREAMS KEPT AND THE EXIT STATUS READ — for any spec under
 * `packages/cli/test` that runs a real program.
 *
 * Awaited, never `execFileSync`/`spawnSync`: a synchronous spawn holds the vitest worker's event
 * loop for the child's whole life, and the worker answers vitest's RPC on that loop, so a long one
 * ends the run `Timeout calling "onTaskUpdate"` with every test passed and no file named.
 * `sync-child-process.ledger.test.ts` refuses a new synchronous spawn on the test side.
 *
 * It never rejects on a non-zero exit: the status IS the answer a caller asserts on. It rejects
 * only when the program could not be started at all (`ENOENT`), which is no status.
 */
export interface ChildRun {
  readonly status: number;
  readonly stdout: string;
  readonly stderr: string;
}

export function runChild(
  command: string,
  args: readonly string[],
  options: { readonly cwd: string; readonly env?: NodeJS.ProcessEnv }
): Promise<ChildRun> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: options.cwd,
      env: options.env ?? process.env,
      stdio: ["ignore", "pipe", "pipe"]
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk: Buffer) => (stdout += chunk.toString()));
    child.stderr.on("data", (chunk: Buffer) => (stderr += chunk.toString()));
    child.on("error", reject);
    // A signal-killed child has no code; -1 keeps it distinct from every real exit.
    child.on("close", (code) => resolve({ status: code ?? -1, stdout, stderr }));
  });
}
