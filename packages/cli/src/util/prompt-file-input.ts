import fs from "node:fs";

import { invalidInput } from "../errors";
import { resolveInputValue } from "./stdin";

/**
 * A `--prompt` VALUE THAT CLAIMS TO BE A FILE IS READ OR REFUSED — NEVER SENT AS
 * ITSELF.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * 🚨 THE DEFECT: A PATH THAT DID NOT RESOLVE BECAME THE SYSTEM PROMPT.
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * `resolveInputValue` in `./stdin.ts` detects a file by TRYING it: `existsSync`
 * false short-circuits the `&&`, nothing throws, and control reaches
 * `return value`. So `agent update <id> --prompt C:/path/that/does/not/exist.md`
 * sent the PATH as the prompt. The route answered 200, the CLI exited 0 and the
 * run reported `success: true` with `promptPublished: true` — a 94,660-character
 * production prompt replaced by a 30-character path, live on every deployment of
 * the agent, with nothing anywhere saying a file had not been read.
 *
 * ⚠️ THE `catch` IN `resolveInputValue` CARRIES A COMMENT AND IT IS ABOUT THE
 * OTHER ROUTE. It reasons about an unreadable file, a permission error and a
 * directory race — a documented decision about `statSync` RAISING. `existsSync`
 * returning false never enters that `catch`, so the missing-path case was
 * undocumented, and reading that comment as covering it is the mistake this
 * module exists to foreclose.
 *
 * ── WHY THE GATE IS NOT IN `resolveInputValue` ───────────────────────────────
 *
 * That helper serves 14 call sites, and the fall-through is the PUBLISHED
 * CONTRACT of most of them. `resolveInputJson` ("Anything else → parses the
 * literal value as inline JSON") is built on it, and nine flags declare
 * `<text-or-->` / `<text-or->` and promise TEXT with file-reading as a bonus.
 * Refusing in the shared helper would break all of those to fix four.
 *
 * So the gate sits at the four `--prompt <file-or-->` sites, which are the only
 * ones whose placeholder promises a path, and `resolveInputValue` is unchanged.
 *
 * ── WHY AN EXTENSION, AND WHY NOT A PATH-SHAPE HEURISTIC ─────────────────────
 *
 * `body.resolve.ts` already ships this pattern for `--body`: it gates
 * file-detection on `raw.endsWith(".json")` and throws when a claimed file
 * cannot be read, rather than falling through to a literal. This is that
 * pattern, with the extensions a PROMPT is written in.
 *
 * A separator test — "it contains a `/`, so it is a path" — was considered and
 * refused. `Answer yes/no` is a legitimate one-line prompt, and the
 * false-positive population of real prompts containing a slash is unmeasured.
 * The extension test is the WHOLE gate, which is what keeps this one parameter
 * instead of two.
 *
 * The set is deliberately short, and each member earns its place:
 *
 *   - `.md`   The reported value's extension (NEX-4453), and the one every
 *             `--prompt` example in this package's own help uses
 *             (`prompt.md`, `task-prompt.md`). Markdown is the format the
 *             prompt editor round-trips, so it is what a prompt file IS here.
 *   - `.txt`  The only other extension plain prose is written with. Omitting it
 *             would leave the identical defect reachable by a one-character
 *             change to the command the customer actually ran, which is a hole
 *             a reader finds before a second incident does.
 *
 * NOT `.json` / `.yaml` / `.yml`: those are `--body`'s, a prompt is not a
 * document in either, and widening the set widens the false-positive population
 * for no case anybody has reported.
 *
 * ── WHAT A CLAIMED FILE THAT CANNOT BE READ DOES ─────────────────────────────
 *
 * It is REFUSED, for every reason the read can fail — absent, a directory, or
 * permission-denied. That is `body.resolve.ts`'s answer and it is kept: a
 * claimed file is a claim about the operator's INTENT, and once the value is
 * read as a path there is no reading of it as text that is not a guess.
 *
 * One `try`/`catch` over the read covers all three, so the errno names which
 * one happened — `ENOENT` and `EISDIR` are different remedies. `upload-file.ts`
 * guards with `existsSync`/`isFile()` instead and its docblock says why: a raw
 * errno with exit 1 and NO HINT is a message about a syscall on a mistake the
 * caller made about a path. The hint below is what answers that, and keeping one
 * throw site is what stops the two messages drifting apart.
 */

/** The extensions that make a `--prompt` value a CLAIM to be a file. */
export const PROMPT_FILE_EXTENSIONS = [".md", ".txt"] as const;

/**
 * The hint every refusal here carries.
 *
 * Named rather than spelled at the throw site for the reason
 * `upload-file.ts`'s `UPLOAD_PATH_HINT` is: a hint present at one site and
 * absent at another is invisible — the second simply prints `"hint": null` and
 * reads as a refusal that had nothing to add.
 */
const PROMPT_FILE_HINT =
  'Pass a path that exists, relative to the current directory or absolute; pipe the text with "-"; ' +
  "or, to send this value AS the prompt, give it a name that is not a prompt-file path.";

/**
 * Does this `--prompt` value claim to be a file?
 *
 * Case-INSENSITIVE, because macOS and Windows filesystems are: `PROMPT.MD` names
 * the same file as `prompt.md`, so a gate that only knows the lowercase spelling
 * would let the uppercase one fall through to a literal — the original defect,
 * reachable by holding shift.
 */
export function claimsToBeAPromptFile(value: string): boolean {
  const lower = value.toLowerCase();
  return PROMPT_FILE_EXTENSIONS.some((extension) => lower.endsWith(extension));
}

/**
 * Resolve a `--prompt <file-or-->` value: stdin, a file, literal text — or a
 * REFUSAL when the value claims to be a file and the file cannot be read.
 *
 * Every value that does not claim to be a file is handed to
 * {@link resolveInputValue} untouched, so `-`, an existing file with any other
 * name, and ordinary prompt text all behave exactly as they did.
 *
 * @throws {CategorizedCliError} `invalid-input` — the thrown form of `refuse`,
 *   so `handleError` prints the same `{message, hint, code}` document every
 *   other failure prints and exits with the invalid-input code rather than the
 *   generic one. The caller's own input being wrong is what `invalidInput`
 *   means, and `upload-file.ts` refuses a bad upload path the same way.
 */
export async function resolvePromptInput(value: string): Promise<string> {
  if (!claimsToBeAPromptFile(value)) return resolveInputValue(value);

  try {
    return fs.readFileSync(value, "utf-8").trim();
  } catch (err) {
    throw invalidInput(
      `Could not read the prompt file "${value}": ${err instanceof Error ? err.message : String(err)}`,
      PROMPT_FILE_HINT
    );
  }
}
