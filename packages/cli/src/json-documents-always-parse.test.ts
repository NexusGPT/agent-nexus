import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ResolvedProfile } from "./config";
import { printContextBanner, printRecord, printSuccess, printWarning, setJsonMode } from "./output";

/**
 * EVERY `--json` DOCUMENT THIS CLI WRITES PARSES, WHATEVER BYTES ITS VALUES CARRY.
 *
 * The platform's node-type guides tell callers to pipe `nexus … --json` into `jq`, and the
 * values on that pipe are hostile: a `customScript` node carries multi-line source, a web
 * search result carries raw page text. The promise the guides repeat belongs to this package,
 * so it is run here against the real emitter. What the guides SAY about it is checked where
 * the guides are written.
 *
 * The values are every character JSON must escape rather than a copy of one node type's
 * default, so no platform value can introduce a hazard these cases have not driven.
 */

/** Every character with an escaping rule of its own, plus the ones strict parsers refuse raw. */
const HAZARDS: readonly (readonly [name: string, character: string])[] = [
  ...Array.from(
    { length: 0x20 },
    (_unused, code) =>
      [`U+${code.toString(16).padStart(4, "0")}`, String.fromCharCode(code)] as const
  ),
  ["a double quote", '"'],
  ["a backslash", "\\"],
  ["U+2028", "\u2028"],
  ["U+2029", "\u2029"],
  ["a lone surrogate", "\ud800"]
];

/**
 * Scraped page text and a multi-line source stub, the two values callers pipe most.
 * A CRLF, a tab, a quote, a bell and a trailing backslash ride in the first.
 */
const SCRAPED_CONTENT =
  'Home \\ Anthropic\r\n\tClaude "Opus" — see C:\\Users\\docs\\notes\u0007\nnext line\\';
const SOURCE_STUB = "function func() {\n    //Your JavaScript Code Here\n}";

/**
 * Every RAW control byte in an emitted document, named, except the newlines the
 * pretty-printer inserts itself.
 *
 * A codepoint walk rather than a regex: `no-control-regex` is an ESLint ERROR in
 * this package, and a lint waiver on the one assertion that reads the bytes would
 * be the wrong thing to make an exception for.
 */
function rawControlBytes(text: string): string[] {
  const found = new Set<string>();
  for (const character of text) {
    const code = character.codePointAt(0) ?? 0;
    if (code < 0x20 && code !== 0x0a) found.add(`U+${code.toString(16).padStart(4, "0")}`);
  }
  return [...found];
}

interface Channels {
  readonly stdout: string[];
  readonly stderr: string[];
}

let channels: Channels;

beforeEach(() => {
  const stdout: string[] = [];
  const stderr: string[] = [];
  channels = { stdout, stderr };

  vi.spyOn(console, "log").mockImplementation((...args: unknown[]) => {
    stdout.push(args.join(" "));
  });
  vi.spyOn(process.stderr, "write").mockImplementation(((chunk: string | Uint8Array) => {
    stderr.push(typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf8"));
    return true;
  }) as typeof process.stderr.write);

  // `setJsonMode` is what starts a run — it clears the one-document flag. A file
  // running many commands in one process must call it per case or the SECOND
  // case's only document is diverted to stderr and reads as a command that
  // printed nothing.
  setJsonMode(true);
});

afterEach(() => {
  setJsonMode(false);
  vi.restoreAllMocks();
});

describe("every `--json` document is one `jq` can read", () => {
  /** Print through the real door and return the one document it wrote. */
  const emitted = (value: object): string => {
    // `printRecord` under `--json` is what every scripted read goes through, and it
    // short-circuits into the one `emitDocument` funnel every document shares.
    printRecord(value);

    expect(channels.stdout).toHaveLength(1);
    expect(channels.stderr).toEqual([]);
    const [text = ""] = channels.stdout;
    return text;
  };

  it.each(HAZARDS)("%s inside a value arrives escaped and parses back", (_name, character) => {
    // Red if: a printer writes a value's bytes without `JSON.stringify`.
    const value = { content: `before${character}after`, nested: [{ code: character }] };
    const text = emitted(value);

    expect(rawControlBytes(text)).toEqual([]);
    expect(JSON.parse(text)).toEqual(value);
  });

  it("holds for a whole node and a whole scraped result", () => {
    const value = {
      type: "customScript",
      data: { language: "js", code: SOURCE_STUB, inputs: [] },
      output: { items: [{ title: "Home \\ Anthropic", content: SCRAPED_CONTENT }] }
    };
    const text = emitted(value);

    // A parse passes over a harmless value too, so the hazards are named in the bytes.
    for (const escape of ["\\n", "\\\\", "\\r", "\\t", "\\u0007", '\\"']) {
      expect(text).toContain(escape);
    }
    expect(rawControlBytes(text)).toEqual([]);
    expect(JSON.parse(text)).toEqual(value);
  });
});

/** A resolved profile, fully typed — no cast, so a shape change breaks here. */
const PROFILE: ResolvedProfile = {
  name: "acme",
  source: "active",
  profile: { apiKey: "nxs_test", orgName: "Acme Corp" }
};

/**
 * Run `body` with `process.stderr.isTTY` forced TRUE, and put the descriptor back.
 *
 * `printContextBanner` has TWO guards and a test runner satisfies the second one
 * for free, which is exactly how a deleted first guard reads green.
 */
function asTTY(body: () => void): void {
  const original = Object.getOwnPropertyDescriptor(process.stderr, "isTTY");
  Object.defineProperty(process.stderr, "isTTY", { value: true, configurable: true });
  try {
    body();
  } finally {
    if (original) Object.defineProperty(process.stderr, "isTTY", original);
    else delete (process.stderr as { isTTY?: boolean }).isTTY;
  }
}

describe("the diagnostic channel never reaches stdout under `--json`", () => {
  /**
   * THE OTHER HALF OF WHAT THE GUIDES PROMISE. They tell a caller that the
   * document is clean and that MERGING THE STREAMS is what breaks the pipe. That
   * is two claims about this package, and both are run here.
   */
  it("a warning goes to stderr, and a second document is diverted there too", () => {
    printRecord({ id: "n-1", content: SCRAPED_CONTENT });
    printWarning("this deployment has no credential", "run `nexus credential list`");
    printSuccess("Node created.");

    // stdout still holds exactly the ONE document, and it still parses.
    expect(channels.stdout).toHaveLength(1);
    const [document = ""] = channels.stdout;
    expect(JSON.parse(document)).toEqual({ id: "n-1", content: SCRAPED_CONTENT });

    // The warning is PROSE on stderr — this is the byte that kills `2>&1 | jq`.
    expect(channels.stderr.join("")).toContain("this deployment has no credential");
    // The second document is diverted rather than concatenated onto stdout.
    expect(channels.stderr.join("")).toContain('"message": "Node created."');
  });

  it("the profile banner writes NOTHING under `--json` — not even to stderr", () => {
    // 🚨 THE CORRECTION INSIDE THE CORRECTION. Both guides said "warnings and the
    // profile banner go to STDERR", and the banner does not: `printContextBanner`
    // returns on `isJsonMode()` before it reaches the TTY check, so under `--json` it
    // is suppressed outright and cannot contaminate `2>&1` at all. Naming it as a
    // contaminant sends a reader looking for a line that is never written.
    //
    // 🚨 THE TTY FORCING IS WHAT MAKES THIS CASE MEAN ANYTHING. Under a test
    // runner `process.stderr.isTTY` is undefined, so the SECOND guard suppresses
    // the banner on its own and the assertion below passes whether or not the
    // `isJsonMode()` guard exists at all. Measured by mutation: with the guard
    // deleted this case still read green until the TTY was forced true. A fixture
    // that never reaches the line under test is not coverage.
    asTTY(() => {
      // CONTROL — outside JSON mode the same call DOES write, so the silence
      // below is the `isJsonMode()` guard and not the harness.
      setJsonMode(false);
      printContextBanner(PROFILE);
      expect(channels.stderr.join("")).toContain("acme");

      channels.stderr.length = 0;
      setJsonMode(true);
      printContextBanner(PROFILE);

      expect(channels.stderr).toEqual([]);
      expect(channels.stdout).toEqual([]);
    });
  });
});
