import { stdin } from "node:process";

import { promptLine } from "../confirm.stream";
import { openUrl } from "../open-url";

/** Where a Nexus API key is created or copied from. */
export const SETTINGS_URL = "https://app.nexusgpt.io/app/settings/api-keys";

/**
 * Point the operator at the settings page, by whatever means this run allows.
 *
 * Two routes, one job. At a terminal the page is OPENED and announced; with
 * stdin piped there is nobody sitting in front of a window, so the address is
 * printed instead of a browser being spawned into a session that may not have
 * one. `a piped run opens no browser, because nobody is at a terminal to see it`
 * is the arm that holds that branch.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * 🚨 EVERY LINE HERE IS DIALOGUE AND GOES TO THE PROMPT STREAM, NEVER
 *    `console.log` — AND THE WHOLE DIALOGUE MOVES, NOT JUST THE QUESTION.
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * 🔴 ROUTING ONLY THE QUESTION MAKES IT UNANSWERABLE INSTEAD OF INVISIBLE, which
 * is the same defect one step later. The preamble names the page the key is
 * copied from; left on stdout it goes into out.log while
 * `Paste your API key (nxs_...):` sits on the terminal with no address beside
 * it.
 *
 * `confirm.stream.ts`'s {@link promptLine} draws the line this file follows: a
 * RESULT goes to `console.log`, because a caller parses it and a `>` redirect
 * exists to capture it — a QUESTION, its PREAMBLE and its ACKNOWLEDGEMENT come
 * here, because a person reads them. So `Opening …` and `Create or copy …` are
 * on the prompt stream; `Logged in successfully…` is the command's RESULT and
 * stays on stdout, in `login.ts`.
 */
export function announceSettingsPage(): void {
  if (stdin.isTTY) {
    promptLine(`Opening ${SETTINGS_URL} ...`);
    promptLine("Create or copy an API key from the settings page.\n");
    openUrl(SETTINGS_URL);
  } else {
    promptLine(`Create or copy an API key at ${SETTINGS_URL}\n`);
  }
}
