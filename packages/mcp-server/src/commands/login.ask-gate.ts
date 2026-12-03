import { askWouldHang } from "../confirm.stream";
import { PROMPTED_FOR } from "./login.key-prompt";

/**
 * Refuse the login when somebody is waiting and NO stream can show them the
 * question. Returns whether it refused, so the caller returns on `true`.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * 🚨 CALL THIS BEFORE THE FIRST SIDE EFFECT, NEVER AT THE ASK. THE ORDER IS THE
 *    FIX, AND A SPLIT THAT MOVES IT IS THE REGRESSION NO TYPE CHECKER SEES.
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * `nexus-mcp login > out.log` from a keyboard blocked on a question sitting in
 * the log file. One redirect was enough: the readline interface's `output` was
 * `stdout`, so `rl.question()` wrote the question into out.log while stdin
 * stayed a terminal — nothing in the run doubted there was an operator to ask.
 * The terminal showed nothing and the process waited for a keystroke nobody had
 * been shown.
 *
 * A refusal that arrives AFTER a browser window has opened is a side effect plus
 * an error rather than a refusal, and `confirm.stream.ts`'s {@link askWouldHang}
 * header records that the cure was to HOIST THE CALL rather than to change the
 * condition. `login.ts` therefore calls this above `announceSettingsPage()`,
 * and three arms in `login-prompts-are-never-invisible.test.ts` hold that order
 * rather than leaving it to a reader: `opens no browser when it is about to
 * refuse`, `asks no question when nobody could read it`, and `says nothing about
 * the settings page when it refuses`.
 *
 * ── ROUTE FIRST, THEN GATE ──────────────────────────────────────────────────
 *
 * With the interface on `promptStream()`, stdout ALONE redirected puts the
 * question on the terminal and the login SUCCEEDS — the right outcome, since the
 * operator is right there and can answer. The gate bites only where no stream
 * can carry a question at all.
 *
 * 🔴 A GATE WITHOUT THE ROUTING turns that working ask into a refusal, and it
 * looks like a fix in any test that only asks "does it refuse".
 *
 * ── AND IT IS NOT `canAsk()` ALONE ──────────────────────────────────────────
 *
 * `canAsk()` demands a terminal on STDIN too, and a pipe there WORKS here today:
 * measured, `printf 'nxs_…\n' | nexus-mcp login` resolves the question off the
 * pipe and saves the key. Nothing hangs in that run, because no question has to
 * be read by anybody. A bare `!canAsk()` gate would refuse every one of those
 * runs. So the gate is {@link askWouldHang} — `canAsk()`'s QUESTION half, asked
 * only when stdin is a terminal and a person is therefore waiting for something
 * to appear. It lives beside `canAsk` in the MIRRORED `confirm.stream.ts`, which
 * is what keeps this binary's gate and the CLI's two the same condition rather
 * than three that agree today.
 */
export function refuseUnanswerableAsk(): boolean {
  if (!askWouldHang()) return false;

  console.error(
    `Cannot ask "${PROMPTED_FOR}" — stdout and stderr are both ` +
      "redirected, so there is nowhere to show the question."
  );
  console.error(
    "Set NEXUS_API_KEY instead: it is read ahead of the config file, so no login is needed."
  );
  process.exitCode = 1;
  return true;
}
