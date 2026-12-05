import { syncBuiltinESMExports } from "node:module";
import { Readable } from "node:stream";

/**
 * Give one driven command a stdin that is ALREADY AT END OF INPUT, and hand
 * back the call that puts the real one back.
 *
 * Shared by both gates that drive real commands in-process — the one-document
 * gate (`commands/json-one-document/capture.ts`) and the destructive-confirmation
 * gate (`destructive-confirmation.drive-one.ts`) — so neither hands a command
 * the test worker's own stdin. Install it with the rest of the driver's capture
 * and undo it in the same restore: `driven-run-budget.ts` drains a late run
 * INSIDE the capture, and a stdin put back before that drain is the open pipe
 * this file exists to remove.
 *
 * It replaces the stream and nothing else about the terminal: the fresh stream
 * carries no `isTTY`, so `canAsk()` still reads "no terminal" exactly as it does
 * for a scripted caller.
 *
 * 🔴 AN OPEN PIPE THAT NEVER CLOSES IS THE HARNESS'S DEFECT, NOT THE COMMAND'S.
 * A test worker holds stdin as a pipe its parent never closes, so a command that
 * correctly reads piped input to EOF — `auth login`'s prompter, the `eval conv
 * new` authoring loop, any `--body -` — waited for ever, and the gate filed it
 * as `undrivable`. Measured: both timed out twice inside a vitest worker under
 * `cq run`, while a census driven with an EOF'd stdin never saw `auth login` at
 * all. Nobody runs the CLI like that: a caller pipes and closes, or types at a
 * terminal. EOF is the scripted world this scan stands in for.
 *
 * A FRESH stream per run, because an ended stream that has already emitted
 * `end` never emits it again — a second reader attached to it waits for ever,
 * which is the very hang this exists to remove.
 *
 * `syncBuiltinESMExports` is load-bearing. `login.prompter.ts` reads
 * `import { stdin } from "node:process"`, a named binding Node snapshots when
 * the builtin is first imported; redefining `process.stdin` alone leaves that
 * binding on the real pipe. Measured on node 24.9.0: the binding was swapped
 * after the sync and not before it.
 */
export function closeStdin(): () => void {
  const real = Object.getOwnPropertyDescriptor(process, "stdin");
  const closed = new Readable({
    read() {
      this.push(null);
    }
  });
  Object.defineProperty(process, "stdin", { value: closed, configurable: true, writable: true });
  syncBuiltinESMExports();

  return (): void => {
    if (real !== undefined) Object.defineProperty(process, "stdin", real);
    syncBuiltinESMExports();
  };
}
