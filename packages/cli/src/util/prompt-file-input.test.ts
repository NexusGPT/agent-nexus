import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Readable } from "node:stream";

import { afterAll, afterEach, describe, expect, it } from "vitest";

import { CategorizedCliError, EXIT_CODES } from "../exit-codes";
import {
  claimsToBeAPromptFile,
  PROMPT_FILE_EXTENSIONS,
  resolvePromptInput
} from "./prompt-file-input";

/**
 * A `--prompt` VALUE THAT CLAIMS TO BE A FILE IS READ OR REFUSED (NEX-4453).
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * WHAT EACH ARM PINS, AND WHAT WOULD MAKE IT FAIL
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * `resolveInputValue` in `./stdin.ts` has FOUR routes and two of them reach the
 * same `return value`:
 *
 *   1. `value === "-"`                     → read standard input
 *   2. exists AND is a file                → read it, TRIMMED
 *   3. `existsSync` false, or not a file   → return the argument verbatim
 *   4. the read THREW                      → return the argument verbatim
 *
 * Route 3 is the customer's case: a path that did not resolve became a
 * 94,660-character production system prompt's replacement. `resolvePromptInput`
 * intercepts routes 3 and 4 for a value that CLAIMS to be a prompt file, and
 * leaves every other value to the shared resolver untouched.
 *
 * ── THE TWO HALVES, AND WHY NEITHER IS ENOUGH ALONE ─────────────────────────
 *
 * The REFUSING arms pin the fix. The PASS-THROUGH arms pin what the fix must
 * not break — `--input`'s documented inline-JSON contract and nine text-first
 * flags that promise TEXT — and they are the arms a widened gate reds. A suite
 * carrying only the first half is satisfied by a helper that refuses every
 * non-file value, which is a worse defect than the one being fixed.
 *
 * ⚠️ NO ARM HERE MOCKS `node:fs`. Every condition is produced by a real path on
 * a real disk: a name nobody created is ENOENT, and a DIRECTORY is EISDIR. A
 * `chmod 000` fixture would be the third, and it is deliberately absent — it is
 * environment-dependent (EACCES for a non-root local run, readable in a root CI
 * container), so an arm on it would pin opposite behaviour in the two places it
 * runs. The EISDIR arm covers "the path resolves and the read fails" without
 * that, which is the whole class route 4 is about.
 */

const dir = mkdtempSync(path.join(tmpdir(), "nex-4453-prompt-gate-"));

afterAll(() => {
  rmSync(dir, { recursive: true, force: true });
});

/** Put `text` at `<tmp>/<name>` and hand back its absolute path. */
function fixture(name: string, text: string): string {
  const file = path.join(dir, name);
  writeFileSync(file, text);
  return file;
}

/** A path under the fixture dir that nothing created. */
const absent = (name: string): string => path.join(dir, name);

describe("resolvePromptInput — a value that does NOT claim to be a file is untouched", () => {
  const realStdin = Object.getOwnPropertyDescriptor(process, "stdin");

  afterEach(() => {
    if (realStdin) Object.defineProperty(process, "stdin", realStdin);
  });

  it("`-` still reads standard input", async () => {
    // FAILS IF: the early return for a non-claiming value is removed, so `-`
    // falls into the file read and is refused as a path that does not exist.
    // 🔴 A BUFFER, NOT A STRING. `readStdin` pushes each chunk into a
    // `Buffer[]` and ends on `Buffer.concat`, which THROWS
    // `ERR_INVALID_ARG_TYPE: The "list[0]" argument must be an instance of
    // Buffer or Uint8Array` on a string chunk. The throw escapes the promise,
    // so the arm does not fail — it TIMES OUT at 120s with the real error
    // surfacing separately as an unhandled rejection, which reads as a hang in
    // the code rather than a defect in the fixture. `help-truth/isolated-process.ts` feeds
    // its own stdin as `Readable.from([Buffer.from(stdin, "utf-8")])` for this
    // reason; that is the proven idiom in this package.
    Object.defineProperty(process, "stdin", {
      configurable: true,
      value: Readable.from([Buffer.from("You are a helpful assistant.", "utf-8")])
    });

    await expect(resolvePromptInput("-")).resolves.toBe("You are a helpful assistant.");
  });

  it("`-` reads an ENCODED stdin too, instead of hanging on it", async () => {
    // FAILS IF: `readStdin`'s normalisation is removed. Then `Buffer.concat`
    // raises ERR_INVALID_ARG_TYPE on the first string chunk, inside the `end`
    // listener — so the promise never settles and this arm TIMES OUT rather
    // than failing, with the real cause arriving separately as an unhandled
    // rejection. That is the shape, not a guess: it is exactly how the arm
    // above failed in CI before the fixture was corrected.
    //
    // 🔴 NOT AN UNREACHABLE INPUT. `commands/mcp/serve.command.ts` passes
    // `input: process.stdin` to `runStdioBridge`, which calls
    // `input.setEncoding("utf8")`, and that is process-global. What stops the
    // two meeting today is only that the bridge never returns — an ordering,
    // not a guarantee.
    const encoded = Readable.from(["You are ", "helpful."]) as Readable & {
      isTTY?: boolean;
    };
    encoded.setEncoding("utf-8");
    Object.defineProperty(process, "stdin", { configurable: true, value: encoded });

    await expect(resolvePromptInput("-")).resolves.toBe("You are helpful.");
  });

  it("ordinary prompt TEXT comes back verbatim", async () => {
    // FAILS IF: the gate is widened from "claims to be a file" to "is not a
    // readable file". This is the exact value `agent-update-prompt-publish.test.ts`
    // puts on the wire four times, so that file's four `--prompt` arms are this
    // arm's siblings one layer out.
    await expect(resolvePromptInput("You are helpful")).resolves.toBe("You are helpful");
  });

  it("a MISSING path with no claimed extension still comes back verbatim", async () => {
    // FAILS IF: the refusal is moved into `resolveInputValue`, or the extension
    // test is dropped. This is the arm that protects `resolveInputJson`'s
    // documented contract — "Anything else → parses the literal value as inline
    // JSON" — and the nine `<text-or-->` / `<text-or->` flags that promise text.
    const missing = absent("no-such-prompt");

    await expect(resolvePromptInput(missing)).resolves.toBe(missing);
  });

  it("an existing file with no claimed extension is still READ, not returned as a path", async () => {
    // FAILS IF: the early return stops delegating and returns the value instead
    // of the shared resolver's result — route 2 would then be lost for every
    // name outside the extension set.
    const file = fixture("prompt-without-an-extension", "plain");

    await expect(resolvePromptInput(file)).resolves.toBe("plain");
  });
});

describe("resolvePromptInput — a claimed prompt file that cannot be read is REFUSED", () => {
  it("🔴 the reported value — a .md path that does not exist (NEX-4453)", async () => {
    // THE CUSTOMER'S CASE. Before the gate this resolved to the path itself and
    // was published as the agent's system prompt on every deployment.
    // FAILS IF: the throw is removed, or the claimed branch falls through to
    // `resolveInputValue` — either way this resolves to the string instead of
    // rejecting.
    const missing = "C:/path/that/does/not/exist.md";

    // The needle is the VALUE, not a retyping of it. An earlier version of this
    // arm matched /does not exist\.md/ — the path's words with SPACES, where the
    // path has SLASHES — so it failed against a message that was correct:
    // `Could not read the prompt file "C:/path/that/does/not/exist.md": ENOENT…`.
    await expect(resolvePromptInput(missing)).rejects.toThrow(missing);
  });

  it("the refusal carries the INVALID-INPUT code and exit category, not the generic one", async () => {
    // FAILS IF: the throw is spelled `new Error(...)` — `body.resolve.ts`'s own
    // spelling — instead of `invalidInput(...)`. `handleError`'s last branch
    // stamps a plain Error `CLI_UNKNOWN` and exits `failed`, so a script cannot
    // tell a bad path from a crash. Its own `it`, because a failing assertion
    // aborts the rest of its block and these three are one property each.
    const refused = resolvePromptInput(absent("gone.md"));

    await expect(refused).rejects.toBeInstanceOf(CategorizedCliError);
    await expect(refused).rejects.toHaveProperty("code", "CLI_INVALID_ARGUMENTS");
    await expect(refused).rejects.toHaveProperty("exitCode", EXIT_CODES["invalid-input"]);
  });

  it("the refusal NAMES the path and carries a hint", async () => {
    // FAILS IF: the message drops the interpolated value, or the hint argument
    // is dropped. A refusal that does not say WHICH path failed is a refusal an
    // operator cannot act on, and `upload-file.ts` names the same two halves as
    // the reason its own hint is a constant.
    const missing = absent("typo-in-this-name.md");
    const refused = resolvePromptInput(missing);

    await expect(refused).rejects.toHaveProperty("message", expect.stringContaining(missing));
    await expect(refused).rejects.toHaveProperty("hint", expect.any(String));
  });

  it(".txt is in the set too, so the same typo one character away is refused", async () => {
    // FAILS IF: `.txt` is removed from PROMPT_FILE_EXTENSIONS. This is the arm
    // that makes each MEMBER of the set load-bearing rather than the set merely
    // non-empty — without it, dropping `.txt` keeps every other arm green.
    await expect(resolvePromptInput(absent("prompt.txt"))).rejects.toThrow(/prompt\.txt/);
  });

  it("the extension test is case-INSENSITIVE, so .MD is refused too", async () => {
    // FAILS IF: the `.toLowerCase()` is dropped. macOS and Windows filesystems
    // are case-insensitive, so `PROMPT.MD` names the same file as `prompt.md`
    // and a case-sensitive gate reopens the defect to anyone holding shift.
    await expect(resolvePromptInput(absent("PROMPT.MD"))).rejects.toThrow(/PROMPT\.MD/);
  });

  it("a DIRECTORY named like a prompt file is refused, not returned verbatim", async () => {
    // Route 4 rather than route 3: the path EXISTS and the read raises EISDIR.
    // FAILS IF: the guard is an `existsSync`/`isFile()` pre-check that falls
    // through instead of a try/catch around the read, or if the catch re-raises
    // nothing. `upload-file.ts` records the same case costing a raw errno with
    // no hint, which is why the catch wraps rather than propagates.
    const asDirectory = path.join(dir, "a-directory.md");
    mkdirSync(asDirectory, { recursive: true });

    await expect(resolvePromptInput(asDirectory)).rejects.toThrow(/a-directory\.md/);
  });
});

describe("resolvePromptInput — a claimed prompt file that DOES resolve is read", () => {
  it("returns the file's contents, not its path", async () => {
    // FAILS IF: the claimed branch returns `value`, or refuses unconditionally.
    // Without this arm every refusing arm above is satisfied by a helper that
    // refuses every claimed extension, working file or not.
    const file = fixture("real-prompt.md", "You are a meticulous release engineer.");

    await expect(resolvePromptInput(file)).resolves.toBe("You are a meticulous release engineer.");
  });

  it("TRIMS the contents, so a trailing newline never reaches the wire", async () => {
    // FAILS IF: the `.trim()` is dropped. `resolveInputValue`'s route 2 trims,
    // so without it the gate would change what a WORKING invocation sends.
    const file = fixture("padded.md", "\n\n  You are helpful.  \n\n");

    await expect(resolvePromptInput(file)).resolves.toBe("You are helpful.");
  });

  it("reads a large prompt WHOLE — the control the missing-path arms are measured against", async () => {
    // The customer's real prompt was 94,660 characters and arrived as a
    // 30-character path. This arm is what makes that collapse attributable to
    // the missing file rather than to a broken fixture directory: same helper,
    // same extension, same directory, five orders of magnitude apart.
    // FAILS IF: the read is truncated or the branch stops reading at all.
    const body = `START\n${"y".repeat(94_000)}\nEND`;
    const file = fixture("large-prompt.md", body);

    await expect(resolvePromptInput(file)).resolves.toBe(body);
    await expect(resolvePromptInput(file)).resolves.toHaveLength(body.length);
  });
});

describe("claimsToBeAPromptFile — the one parameter the whole gate turns on", () => {
  it("is exactly the declared extension set, case-insensitively", () => {
    // FAILS IF: the predicate stops reading PROMPT_FILE_EXTENSIONS and
    // hardcodes a spelling, or starts matching on something other than the
    // suffix. The loop is over the exported constant, so a member added without
    // a sibling arm above is still covered here.
    for (const extension of PROMPT_FILE_EXTENSIONS) {
      expect(claimsToBeAPromptFile(`a/path${extension}`)).toBe(true);
      expect(claimsToBeAPromptFile(`a/path${extension.toUpperCase()}`)).toBe(true);
    }
  });

  it("CONTROL — the predicate can answer NO, and says no to the shapes a prompt really takes", () => {
    // Without this, every arm above is satisfied by `() => true`, which is the
    // widened gate the pass-through block exists to refuse.
    // 🔴 `Answer yes/no` and `Summarize this:` are the reason there is no
    // path-separator and no punctuation heuristic here: both are legitimate
    // one-line prompts, and the false-positive population of real prompts
    // containing a `/` or a `:` is unmeasured.
    for (const value of [
      "-",
      "You are helpful",
      "Answer yes/no",
      "Summarize this:",
      "./prompt",
      "prompt.json",
      "prompt.md.bak",
      ""
    ]) {
      expect(claimsToBeAPromptFile(value)).toBe(false);
    }
  });
});
