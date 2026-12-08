import { describe, expect, it } from "vitest";

import { resolveInputJson } from "./body.input-json";
import { BodyJsonParseError, resetResolvedBodies, resolveBody } from "./body.resolve";
import { EMPTY_JSON_DOCUMENT, jsonParseFailure } from "./json-parse-failure";
import { parseInputFlag } from "./test-body";
import { MIN_V8_NEEDLE, v8QuotedNeedle } from "./v8-quoted-needle.testkit";

/**
 * A JSON flag's parse failure names WHERE it failed and never WHAT it held.
 *
 * Every arm plants a sentinel in a malformed document and asserts the message
 * does not carry it. Two malformations, because V8 words them differently and
 * only one of its spellings quotes the input: a missing brace reports a line and
 * column, and a bare word reports `Unexpected token 'S', "<the input>" is not
 * valid JSON`. The second is the one a pass-through of `err.message` would leak.
 *
 * The arms search for {@link NEEDLE}, never the full sentinel: V8 quotes a
 * truncated window, so a forwarded `err.message` carries the sentinel's head and
 * not the whole of it, and a full-sentinel absence passes over that leak.
 */
const SENTINEL = "SENTINEL-bot-token-7f3a";
const MISSING_BRACE = `{"credentials":{"botToken":"${SENTINEL}"}`;
const BARE_WORD = `{"credentials":{"botToken":${SENTINEL}}}`;
/** What V8's own message quotes of the sentinel — see `v8-quoted-needle.testkit.ts`. */
const NEEDLE = v8QuotedNeedle(SENTINEL, BARE_WORD);

/** What `JSON.parse` throws for `text`, so the helper is fed the real error. */
function parseError(text: string): unknown {
  try {
    JSON.parse(text);
  } catch (err) {
    return err;
  }
  throw new Error(`fixture parsed: ${text}`);
}

describe("jsonParseFailure", () => {
  it.each([
    ["missing brace", MISSING_BRACE],
    ["bare word", BARE_WORD]
  ])("never carries the document's content — %s", (_label, text) => {
    // Mutation that reds this: interpolate `text`, a slice of it, or
    // `error.message` into the returned sentence. The last one carries only
    // V8's window — NEEDLE, never the full sentinel — so the needle is what
    // makes this arm red on it.
    const message = jsonParseFailure("--body", text, parseError(text));
    expect(message).not.toContain(NEEDLE);
    expect(message).toContain("Invalid JSON in --body");
  });

  it("CONTROL: V8's own message for the bare word quotes enough of it to be a needle", () => {
    // Without this, every absence below could pass because V8 quotes nothing.
    // V8 quotes a truncated window, never the whole sentinel, so this asserts
    // the derived NEEDLE is long enough to identify it rather than asserting
    // the full sentinel. Reds if V8 stops quoting the bad token, or quotes
    // fewer than MIN_V8_NEEDLE of its characters.
    expect(NEEDLE.length).toBeGreaterThanOrEqual(MIN_V8_NEEDLE);
  });

  it("CONTROL: the needle is in V8's own message and is a prefix of the sentinel", () => {
    // Mutation that reds this: derive the needle from anything but V8's message
    // for BARE_WORD (a spelled prefix, the full sentinel).
    const err = parseError(BARE_WORD);
    expect(err instanceof Error ? err.message : "").toContain(NEEDLE);
    expect(SENTINEL.startsWith(NEEDLE)).toBe(true);
  });

  it("reports the line and column V8 found, and the size", () => {
    // Mutation that reds this: drop the position read-out.
    const message = jsonParseFailure("--body", MISSING_BRACE, parseError(MISSING_BRACE));
    expect(message).toMatch(/at line 1 column \d+/);
    expect(message).toContain(`${MISSING_BRACE.length} characters`);
  });

  it("names an empty document as empty", () => {
    expect(jsonParseFailure("--body", "  ", parseError("  "))).toBe(
      `Invalid JSON in --body: ${EMPTY_JSON_DOCUMENT}`
    );
  });
});

describe("every JSON resolver goes through it", () => {
  it("--body: resolveBody's refusal carries no sentinel", async () => {
    // Mutation that reds this: restore the 120-character quote in body.resolve.ts,
    // or throw V8's `err.message` from it — that one carries only NEEDLE.
    resetResolvedBodies();
    const err = await resolveBody(BARE_WORD).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(BodyJsonParseError);
    expect(String((err as Error).message)).not.toContain(NEEDLE);
  });

  it("--input/--data: resolveInputJson's refusal carries no sentinel", async () => {
    // Mutation that reds this: restore the quote in body.input-json.ts, or
    // forward V8's `err.message` from it — that one carries only NEEDLE.
    const err = await resolveInputJson(BARE_WORD, "--data").catch((e: unknown) => e);
    expect(err).toBeInstanceOf(Error);
    expect((err as Error).message).toContain("Invalid JSON in --data");
    expect((err as Error).message).not.toContain(NEEDLE);
  });

  it("workflow test --input: parseInputFlag's refusal carries no sentinel", () => {
    // Mutation that reds this: restore the quote in test-body.ts, or forward
    // V8's `err.message` from it — that one carries only NEEDLE.
    expect(() => parseInputFlag(BARE_WORD)).toThrow(/Invalid JSON in --input/);
    expect(() => parseInputFlag(BARE_WORD)).not.toThrow(NEEDLE);
  });
});
