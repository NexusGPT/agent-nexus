import { loadConfig, resolveBaseUrl, saveConfig } from "../config";
import { refuseUnanswerableAsk } from "./login.ask-gate";
import { refuseMalformedKey } from "./login.key-format";
import { readApiKey, refuseInputEnded } from "./login.read-key";
import { announceSettingsPage } from "./login.settings-page";
import { verifyKeyWithApi } from "./login.verify-key";

/**
 * Interactive login flow:
 *   1. Opens the API keys settings page in the browser
 *   2. Prompts for the API key
 *   3. Validates it against the API
 *   4. Saves to ~/.nexus-mcp/config.json
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * 🚨 THIS FUNCTION IS THE ORDER, AND THE ORDER IS WHAT TWO EARLIER FIXES BOUGHT.
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * Every step below is one module, so what is left here is the SEQUENCE — and the
 * sequence is the load-bearing part rather than a by-product of splitting the
 * file up. `nexus-mcp login > out.log` blocked on a question written into the log
 * file, and `nexus-mcp login < /dev/null` hung forever; the cures were a gate
 * ABOVE the side effects and a race against input ending, and both are
 * positional. Nothing in the type system holds either one.
 *
 * Where each half's reasoning lives, because it belongs beside the code it
 * constrains rather than in one header nobody reads twice:
 *
 *   - `login.ask-gate.ts`      — why the gate is `askWouldHang()` and not
 *                                `!canAsk()`, and why it is called FIRST.
 *   - `login.settings-page.ts` — why the whole dialogue moves to the prompt
 *                                stream and not only the question.
 *   - `login.read-key.ts`      — why `question()` never settles at EOF, why the
 *                                `close` race is the escape, and why this is not
 *                                the CLI prompter's line queue.
 *   - `confirm.stream.ts`      — the predicates, mirrored byte for byte with
 *                                `@agent-nexus/cli`.
 *
 * `login-prompts-are-never-invisible.test.ts` carries the arms, the mutants that
 * red for each half, and the deadline that names a hang instead of hanging.
 */
export async function loginCommand(args: string[]): Promise<void> {
  const envValue = requestedEnv(args);

  // Pre-set dev base URL if requested
  const config = loadConfig();
  if (envValue) config.baseUrl = envValue === "dev" ? "http://localhost:3001" : undefined;
  const baseUrl = config.baseUrl ?? resolveBaseUrl();

  // The gate sits HERE — above every side effect below, not at the ask — because
  // a login that is about to refuse must not open a browser window and print a
  // preamble first. Moving this call below `announceSettingsPage()` restores the
  // defect that `login.ask-gate.ts`'s header is about.
  if (refuseUnanswerableAsk()) return;

  // Step 1: Point the operator at the settings page
  announceSettingsPage();

  // Step 2: Prompt for the key, raced against input ending without an answer
  const answer = await readApiKey();
  if (answer === null) {
    refuseInputEnded();
    return;
  }

  const apiKey = answer.trim();
  if (refuseMalformedKey(apiKey)) return;

  // Step 3: Validate the key with a lightweight API call
  if (!(await verifyKeyWithApi(baseUrl, apiKey))) return;

  // Step 4: Save. This line is the command's RESULT, so it stays on stdout —
  // it is what a `>` redirect exists to capture.
  config.apiKey = apiKey;
  saveConfig(config);
  console.log("Logged in successfully. Config saved to ~/.nexus-mcp/config.json");
}

/** The `--env <value>` the caller asked for, if any. */
function requestedEnv(args: string[]): string | undefined {
  const envIndex = args.indexOf("--env");
  return envIndex !== -1 ? args[envIndex + 1] : undefined;
}
