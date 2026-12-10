/**
 * Read all data from stdin (for piped input).
 * Returns a promise that resolves to the full input string.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * 🚨 `chunks: Buffer[]` IS A TYPE-LEVEL CLAIM WITH NOTHING ENFORCING IT, AND THE
 *    THROW IT ALLOWS ESCAPES THIS PROMISE — SO IT READS AS A HANG, NOT AN ERROR.
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * `setEncoding` on a readable makes `data` emit STRINGS, and `Buffer.concat`
 * raises `ERR_INVALID_ARG_TYPE: The "list[0]" argument must be an instance of
 * Buffer or Uint8Array` on the first of them. That raise happens inside the
 * `end` listener, so it does not reject — it leaves this promise UNSETTLED and
 * surfaces separately as an unhandled rejection. The caller waits forever, or
 * the event loop drains and the process exits 0 mid-flight having sent nothing:
 * the same symptom `./one-stdin-reader.ts` exists to prevent, by a second route.
 *
 * ── REACHABILITY, MEASURED RATHER THAN ASSUMED ──────────────────────────────
 *
 * `setEncoding` IS called on `process.stdin` in this package:
 * `commands/mcp/serve.command.ts` passes `input: process.stdin` to
 * `runStdioBridge`, which calls `input.setEncoding("utf8")` — and that setting
 * is process-global, not scoped to the bridge's own reads.
 *
 * What keeps it from being a live defect today is ORDERING and nothing else:
 * the bridge blocks until stdin ends and resolves no flag after it, so no
 * `readStdin` follows it in that process. 🔴 So this is a bound nothing
 * currently crosses — which is not the same as a dead branch, and the cure is
 * to make the surviving path correct rather than to rely on the ordering
 * holding through the next refactor.
 *
 * Normalising costs one allocation on a path that already copies, and it is
 * behaviour-preserving for every Buffer caller: `Buffer.from(<Buffer>)` of the
 * same bytes concatenates to the same result.
 */
export function readStdin(): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    process.stdin.on("data", (chunk: Buffer | string) =>
      chunks.push(typeof chunk === "string" ? Buffer.from(chunk, "utf-8") : chunk)
    );
    process.stdin.on("end", () => resolve(Buffer.concat(chunks).toString("utf-8").trim()));
    process.stdin.on("error", reject);
    // If stdin is a TTY and nothing is piped, resolve immediately with empty
    if (process.stdin.isTTY) {
      resolve("");
    }
  });
}

/**
 * Resolve a flag value that may be "-" (read from stdin) or a file path.
 * If the value is "-", reads from stdin.
 * If the value is a file path, reads the file.
 * Otherwise returns the value as-is.
 */
export async function resolveInputValue(value: string): Promise<string> {
  if (value === "-") {
    return readStdin();
  }

  // Check if it looks like a file path
  try {
    const fs = await import("node:fs");
    if (fs.existsSync(value) && fs.statSync(value).isFile()) {
      return fs.readFileSync(value, "utf-8").trim();
    }
  } catch {
    // The argument only LOOKS like a path — an unreadable file, a permission
    // error or a directory race means it is not one, so fall through and treat
    // the argument as a literal value. Reporting here would turn a valid
    // literal into an error.
  }

  return value;
}
