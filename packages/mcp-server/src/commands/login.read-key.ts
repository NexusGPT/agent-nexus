import { stdin } from "node:process";
import readline from "node:readline/promises";

import { promptStream } from "../confirm.stream";
import { KEY_PROMPT, PROMPTED_FOR } from "./login.key-prompt";

/**
 * Ask for the API key and return the line, or `null` when input ENDED before the
 * question was answered.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * 🚨 `nexus-mcp login < /dev/null` HUNG FOREVER. THE GATE IN `login.ask-gate.ts`
 *    IS CORRECT AND CANNOT SEE IT: STDIN IS NOT A TERMINAL, SO IT DOES NOT FIRE
 *    — AND IT MUST NOT, BECAUSE A PIPE ON STDIN IS A SUPPORTED RUN.
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * `readline/promises`' `question()` NEVER SETTLES when input ends. Measured on
 * node v24.9.0 against a 1,500 ms bound: with stdin at EOF it neither resolves
 * nor rejects — and it stays pending through an explicit `rl.close()` too, so
 * closing the interface is not the escape either. The control resolves off a
 * pipe carrying a line, so the probe can tell the two apart. Reading node's own
 * `question()` says why: without an `options.signal` nothing but an answer calls
 * back, and `kQuestionReject` is stored and never reached by a close.
 *
 * What the interface DOES emit on input end is `close`. So the ask and the end
 * of input are RACED rather than sequenced, and the race is what turns a hang
 * into a refusal. The `close` listener is attached BEFORE the question is
 * written, so an EOF already sitting on stdin cannot close the interface in the
 * gap between the two.
 *
 * 🔴 THE REFUSAL IS CONDITIONED ON INPUT ENDING *BEFORE* AN ANSWER, NEVER ON
 * STDIN NOT BEING A TERMINAL. `printf 'nxs_…\n' | nexus-mcp login` saves the key
 * today, and a fix that refused every non-TTY stdin would have replaced the hang
 * with a refusal of a shipped mode — which passes every arm that only asks "does
 * it refuse", exactly like a gate without the routing.
 *
 * ── WHY NOT THE CLI'S PROMPTER, WHICH SOLVED THIS FIRST ─────────────────────
 *
 * `packages/cli/src/commands/auth/login.prompter.ts` carries a line QUEUE and a
 * waiter list on the callback `node:readline` (NEX-1879 defect 3). It needs
 * them because it asks FIVE questions with a validation fetch between two of
 * them: readline keeps draining the pipe across that `await`, so a line can
 * arrive while no `question()` is attached and be lost. This command asks ONE
 * question, with nothing awaited before it — there is no gap for a line to
 * arrive into, so there is nothing to queue. The only property of that machinery
 * this site needs is the input-closed path, and `null` is deliberately the same
 * spelling it drains its waiters with.
 *
 * ⚠️ THE INTERFACE IS CLOSED AS SOON AS THE ANSWER IS IN HAND, which is one
 * instant earlier than before this file existed: the old `finally` sat around
 * the validation fetch and the save as well, because those happened to be inside
 * the same `try`, not because anything needed stdin held open across them. One
 * question is this interface's whole job, and a pending `fetch` keeps the event
 * loop alive on its own. Every path still closes — the `finally` is
 * unconditional.
 *
 * `login-prompts-are-never-invisible.test.ts` carries the arms, the mutants that
 * red for each half, and the deadline that names a hang instead of hanging.
 */
export async function readApiKey(): Promise<string | null> {
  const rl = readline.createInterface({ input: stdin, output: promptStream() });

  try {
    const inputEnded = new Promise<null>((resolve) => {
      rl.once("close", () => resolve(null));
    });
    return await Promise.race<string | null>([rl.question(KEY_PROMPT), inputEnded]);
  } finally {
    rl.close();
  }
}

/**
 * Refuse the run {@link readApiKey} answered with `null`.
 *
 * The remedy names the two ways to supply a key without a question at all, since
 * the operator who hit this has already demonstrated there is nobody to answer
 * one.
 */
export function refuseInputEnded(): void {
  console.error(`No key entered: input ended before "${PROMPTED_FOR}" was answered.`);
  console.error(
    "Pipe one in instead:  printf 'nxs_...\\n' | nexus-mcp login — or set NEXUS_API_KEY, " +
      "which is read ahead of the config file, so no login is needed."
  );
  process.exitCode = 1;
}
