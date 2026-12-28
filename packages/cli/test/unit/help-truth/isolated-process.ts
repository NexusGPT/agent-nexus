import { Readable } from "node:stream";

import { isJsonMode, setJsonMode } from "../../../src/output";
import { resetResolvedBodies } from "../../../src/util/body";

/**
 * Run one parse with its own stdin, a muted terminal, and the CLI's process-global
 * state put back afterwards.
 *
 * ── STDIN IS SUPPLIED, NOT INHERITED ─────────────────────────────────────────
 *
 * Replacing the actions stops the CLI's own `-` readers, but NOT the one above
 * them: `applyBodySatisfiesRequired` resolves `--body` in a pre-action hook, so a
 * `--body -` example on a command with required flags reads standard input while
 * commander is still deciding whether to run at all. Inheriting the runner's
 * stdin there is a hang — an fd that never emits `end` leaves that promise
 * unsettled with the process still held open by the test runner — and a gate
 * that hangs is a gate somebody switches off.
 *
 * So every parse gets its own stdin: the document the example states it pipes
 * in, or an empty one that has ALREADY ENDED. Nothing here reads the caller's
 * terminal, and the verdict for an example that states its document is the
 * verdict a reader would get.
 *
 * The `--body` memo is cleared for the same reason. It is keyed on the raw flag
 * value, and the raw value for every piped body in the package is the identical
 * `"-"` — so without the reset the first document read answers for all of them.
 *
 * ── JSON MODE IS PROCESS-GLOBAL AND STICKY ───────────────────────────────────
 *
 * The wrapped `parse`/`parseAsync` call `setJsonMode(true)` whenever the argv
 * asks for `--json`, and `setJsonMode` writes a module-level flag in
 * `src/output.ts` — not per-program state. Left alone, the FIRST example carrying
 * `--json` arms it for the rest of the scan, with two consequences:
 *
 *   1. Every later `helpOf()` renders through the JSON contract's `outputHelp`
 *      wrapper, which emits `{"help":{…,"text":""}}` to stdout. The text is EMPTY
 *      because `helpOf` installs its own `writeOut` to capture the render, so the
 *      contract's `helpCapture` never sees a byte. Nothing reads those documents,
 *      and vitest ships every one of them to the main process over the same birpc
 *      channel it reports results on.
 *   2. Worse, every later parse runs with JSON mode armed by an unrelated example,
 *      so a rule verdict that depends on the mode is decided by example ORDER.
 *
 * `json-contract-is-total.test.ts` restores it in its own `finally` for exactly
 * this reason. Saving and restoring rather than forcing `false` keeps a caller that
 * deliberately armed the mode working.
 */
export async function inIsolatedProcess<T>(stdin: string, run: () => Promise<T>): Promise<T> {
  // The root's `preAction` hook resolves a profile and prints a context banner
  // straight to stdout, past commander's own output hooks. Muting is about the
  // TEST OUTPUT and never about the verdict: that hook already swallows a missing
  // profile in its own try/catch, and nothing here reads what it printed.
  const stdout = process.stdout.write.bind(process.stdout);
  const stderr = process.stderr.write.bind(process.stderr);
  process.stdout.write = (() => true) as never;
  process.stderr.write = (() => true) as never;
  const realStdin = Object.getOwnPropertyDescriptor(process, "stdin");
  Object.defineProperty(process, "stdin", {
    value: Readable.from([Buffer.from(stdin, "utf-8")]),
    configurable: true
  });
  const realJsonMode = isJsonMode();
  resetResolvedBodies();
  try {
    return await run();
  } finally {
    process.stdout.write = stdout as never;
    process.stderr.write = stderr as never;
    // The descriptor is an own accessor on `process` in every supported node, so
    // the else-branch is unreachable today. Deleting rather than leaving the
    // stub installed is the only cleanup that cannot outlive this call: a stub
    // that survives is read by every later parse AND by the runner itself.
    if (realStdin) Object.defineProperty(process, "stdin", realStdin);
    else delete (process as unknown as { stdin?: unknown }).stdin;
    setJsonMode(realJsonMode);
    resetResolvedBodies();
  }
}
