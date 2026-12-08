import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { MIN_V8_NEEDLE, v8QuotedNeedle } from "../util/v8-quoted-needle.testkit";
import { ok, refusal, run, startStub, type Stub, TEST_API_KEY } from "./vault/api-stub.testkit";

/**
 * `nexus vault set` NEVER PRINTS THE SECRET. Not on success, not on a refusal,
 * not when the body cannot be parsed, not under `--json`, not while retrying.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * WHY THIS IS A DRIVEN TEST AND NOT A READING OF THE ACTION
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * The API returns metadata only, so "the CLI prints the response" reads as
 * safe. It is not the whole surface. A CLI can leak a value the server never
 * sends back, from its own side: a refusal for unparseable JSON that quoted the
 * document, or forwarded V8's own parse message, would print the key an
 * operator just mistyped a brace around. `util/json-parse-failure.ts` is what
 * keeps the shared `--body` resolver from doing either.
 *
 * So every case below runs the real root program against a loopback server and
 * searches EVERYTHING it wrote (`console.log`, `console.error`, and both
 * `process.std*` streams) for NEEDLE — the part of the secret V8's parse
 * message quotes, which is shorter than the secret. The CONTROLS at the foot
 * prove the needle is long enough to mean something and that the capture sees
 * it when the command does print it.
 *
 * ── THIS CLI HAS NO VERBOSE FLAG ────────────────────────────────────────────
 *
 * There is no global `--verbose`, `--debug` or trace switch, and no environment
 * variable that logs a request. The diagnostics that do exist write to stderr:
 * the retry notice (verb-free: status, wait and attempt) and the response
 * contract warning (about the RESPONSE). The retry case below drives the first
 * with the secret in flight; the hostile-response case drives the second.
 */

/** Assembled, never spelled. A partial quote misses it whole, so arms search for NEEDLE. */
const SECRET = ["rw", "live", "9f3b7c21d4", "must", "never", "be", "printed"].join("_");
const BODY = { secrets: { apiKey: SECRET }, label: "production" };
/**
 * What every "leaked" arm searches for: the head of SECRET that V8's own parse
 * error quotes when the secret is the bare body (the "a bare key" row below).
 * V8 quotes a truncated window, so a forwarded `err.message` carries this and
 * never the full SECRET — a full-SECRET search passes over that leak. Derived
 * from V8 at run time; see `util/v8-quoted-needle.testkit.ts`.
 */
const NEEDLE = v8QuotedNeedle(SECRET, SECRET);

const STORED = {
  provider: "runway",
  category: "custom",
  source: "byok",
  label: "production",
  createdAt: "2026-12-03T10:00:00.000Z",
  updatedAt: "2026-12-03T10:00:00.000Z"
};

const { readStdin } = vi.hoisted(() => ({ readStdin: vi.fn<() => Promise<string>>() }));
vi.mock("../util/stdin", () => ({ readStdin }));

let stub: Stub;
let dir: string;
let goodFile: string;
let brokenFile: string;

beforeAll(async () => {
  stub = await startStub();
  dir = mkdtempSync(join(tmpdir(), "nexus-vault-test-"));
  goodFile = join(dir, "runway-key.json");
  brokenFile = join(dir, "broken-key.json");
  writeFileSync(goodFile, JSON.stringify(BODY));
  // A real mistake: the closing brace is missing.
  writeFileSync(brokenFile, `{"secrets":{"apiKey":"${SECRET}"}`);
});

afterAll(async () => {
  await stub.close();
  rmSync(dir, { recursive: true, force: true });
});

beforeEach(() => {
  stub.seen.length = 0;
  stub.answers.length = 0;
  readStdin.mockReset();
});

const MODES = [
  ["human", []],
  ["--json", ["--json"]]
] as const;

describe.each(MODES)("vault set in %s mode", (_mode, flags) => {
  it.each([
    ["a .json file", () => goodFile],
    ["inline JSON", () => JSON.stringify(BODY)],
    ["stdin", () => "-"]
  ])(
    "stores from %s: the body reaches the wire whole, and only metadata is printed",
    async (_form, body) => {
      readStdin.mockResolvedValue(JSON.stringify(BODY));
      stub.answers.push(ok(STORED));

      const result = await run(stub, [...flags, "vault", "set", "runway", "--body", body()]);

      // The wire: verb, path, credential header, content type and the exact body.
      expect(stub.seen).toEqual([
        {
          method: "PUT",
          url: "/api/public/v1/vault/secrets/runway",
          apiKey: TEST_API_KEY,
          contentType: "application/json",
          body: JSON.stringify(BODY)
        }
      ]);
      // Mutation that reds `leaked`: print the request body, or the stored
      // response unfiltered — either carries SECRET, and so NEEDLE.
      expect({ exitCode: result.exitCode, leaked: result.all.includes(NEEDLE) }).toEqual({
        exitCode: 0,
        leaked: false
      });
      // Positive control for the output: the metadata IS printed, so "no secret"
      // is not satisfied by printing nothing.
      expect(result.stdout).toContain("runway");
      expect(result.stdout).toContain("byok");
    }
  );

  it.each([
    [400, "VALIDATION_ERROR", "secrets: must be an object whose values are all strings"],
    [400, "VAULT_PROVIDER_NOT_CONFIGURABLE", "Provider is not configurable."],
    [400, "VAULT_MISSING_REQUIRED_FIELD", "runway needs apiKey."],
    [400, "VAULT_UNKNOWN_SECRET_FIELD", "runway takes apiKey only."],
    [400, "VAULT_INVALID_SECRET_FIELD", "livekit url must start with wss://"],
    [409, "VAULT_SECRET_POOL_MANAGED", "This key is lent by Nexus."]
  ])("a %i %s exits 5 with the code, and without the secret", async (status, code, message) => {
    stub.answers.push(refusal(status, code, message));

    const result = await run(stub, [...flags, "vault", "set", "runway", "--body", goodFile]);

    // Mutation that reds `leaked`: echo the request body into the refusal.
    expect({
      exitCode: result.exitCode,
      namesTheCode: result.all.includes(code),
      leaked: result.all.includes(NEEDLE)
    }).toEqual({ exitCode: 5, namesTheCode: true, leaked: false });
  });

  it.each([
    ["a file with a missing brace", () => brokenFile],
    ["inline JSON with a missing brace", () => `{"secrets":{"apiKey":"${SECRET}"}`],
    ["a bare key that is not JSON at all", () => SECRET],
    ["a JSON string instead of an object", () => JSON.stringify(SECRET)],
    ["an object with no secrets", () => JSON.stringify({ apiKey: SECRET })],
    ["secrets that is not an object", () => JSON.stringify({ secrets: SECRET })]
  ])("refuses %s locally: nothing is sent and nothing is quoted", async (_form, body) => {
    const result = await run(stub, [...flags, "vault", "set", "runway", "--body", body()]);

    // Mutation that reds `leaked`: forward V8's `err.message` from
    // `jsonParseFailure` — the bare-key row then prints NEEDLE, and never the
    // full SECRET, which is why the arm searches for the needle.
    expect({
      sent: stub.seen.length,
      exitCode: result.exitCode,
      leaked: result.all.includes(NEEDLE),
      saysWhy: result.all.includes("not shown")
    }).toEqual({ sent: 0, exitCode: 5, leaked: false, saysWhy: true });
  });

  it("does not print the secret while a 429 is being retried", async () => {
    // The one diagnostic that fires with the secret in flight: the retry notice
    // on stderr. `Retry-After: 0` keeps the wait out of the test.
    stub.answers.push(
      { ...refusal(429, "RATE_LIMITED", "Slow down."), headers: { "retry-after": "0" } },
      ok(STORED)
    );

    const result = await run(stub, [...flags, "vault", "set", "runway", "--body", goodFile]);

    expect({
      attempts: stub.seen.length,
      announcedTheRetry: result.stderr.includes("Retrying"),
      exitCode: result.exitCode,
      // Mutation that reds this: put the request body in the retry notice.
      leaked: result.all.includes(NEEDLE)
    }).toEqual({ attempts: 2, announcedTheRetry: true, exitCode: 0, leaked: false });
  });

  it("prints only the six metadata fields even if the response carried more", async () => {
    // A server regression is not this CLI's to cause, and it is this CLI's to
    // contain: the printers print every key they are handed.
    stub.answers.push(ok({ ...STORED, secrets: { apiKey: SECRET }, value: SECRET }));

    const result = await run(stub, [...flags, "vault", "set", "runway", "--body", goodFile]);

    // Mutation that reds this: print `stored` instead of `printableVaultMetadata(stored)`.
    expect({ exitCode: result.exitCode, leaked: result.all.includes(NEEDLE) }).toEqual({
      exitCode: 0,
      leaked: false
    });
  });
});

describe("vault list", () => {
  it.each(MODES)(
    "prints only metadata in %s mode, whatever the response carried",
    async (_mode, flags) => {
      stub.answers.push(ok({ secrets: [{ ...STORED, secrets: { apiKey: SECRET } }] }));

      const result = await run(stub, [...flags, "vault", "list"]);

      expect({
        exitCode: result.exitCode,
        listsTheProvider: result.stdout.includes("runway"),
        // Mutation that reds this: print each listed row unfiltered.
        leaked: result.all.includes(NEEDLE)
      }).toEqual({ exitCode: 0, listsTheProvider: true, leaked: false });
    }
  );
});

describe("CONTROL: the capture can see a leak", () => {
  it("V8 quotes enough of SECRET for NEEDLE to identify it", () => {
    // Every "leaked" arm searches for NEEDLE. Reds if V8 stops quoting the bad
    // token, or quotes fewer than MIN_V8_NEEDLE of its characters — at which
    // point every absence above would be asserting nothing.
    expect(NEEDLE.length).toBeGreaterThanOrEqual(MIN_V8_NEEDLE);
  });

  it("NEEDLE printed by the command reaches the capture the arms search", async () => {
    // Every assertion above is "NEEDLE was not found", which is also what a
    // capture that sees nothing reports. The shared --body resolver no longer
    // quotes a malformed document, so this drives the one place `vault set`
    // legitimately prints server text — the stored label — with SECRET in it.
    // Mutation that reds this: drop stdout from the testkit's `all`, or stop
    // capturing `console.log`.
    stub.answers.push(ok({ ...STORED, label: SECRET }));

    const result = await run(stub, ["--json", "vault", "set", "runway", "--body", goodFile]);

    expect({ exitCode: result.exitCode, seen: result.all.includes(NEEDLE) }).toEqual({
      exitCode: 0,
      seen: true
    });
  });
});
