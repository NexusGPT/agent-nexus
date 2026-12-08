import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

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
 * sends back, from its own side, and this one had a path that did: the shared
 * `--body` resolver reports unparseable JSON by QUOTING THE DOCUMENT, up to 120
 * characters of it. That is good help for a deployment patch and, for this
 * command, prints the key an operator just mistyped a brace around.
 *
 * So every case below runs the real root program against a loopback server and
 * searches EVERYTHING it wrote (`console.log`, `console.error`, and both
 * `process.std*` streams) for the secret. The CONTROL at the foot proves the
 * search can find one: the same malformed body through a command that uses the
 * shared resolver unguarded DOES print it.
 *
 * ── THIS CLI HAS NO VERBOSE FLAG ────────────────────────────────────────────
 *
 * There is no global `--verbose`, `--debug` or trace switch, and no environment
 * variable that logs a request. The diagnostics that do exist write to stderr:
 * the retry notice (verb-free: status, wait and attempt) and the response
 * contract warning (about the RESPONSE). The retry case below drives the first
 * with the secret in flight; the hostile-response case drives the second.
 */

/** Assembled, never spelled: long enough that a partial quote would still match. */
const SECRET = ["rw", "live", "9f3b7c21d4", "must", "never", "be", "printed"].join("_");
const BODY = { secrets: { apiKey: SECRET }, label: "production" };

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
      expect({ exitCode: result.exitCode, leaked: result.all.includes(SECRET) }).toEqual({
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

    expect({
      exitCode: result.exitCode,
      namesTheCode: result.all.includes(code),
      leaked: result.all.includes(SECRET)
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

    expect({
      sent: stub.seen.length,
      exitCode: result.exitCode,
      leaked: result.all.includes(SECRET),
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
      leaked: result.all.includes(SECRET)
    }).toEqual({ attempts: 2, announcedTheRetry: true, exitCode: 0, leaked: false });
  });

  it("prints only the six metadata fields even if the response carried more", async () => {
    // A server regression is not this CLI's to cause, and it is this CLI's to
    // contain: the printers print every key they are handed.
    stub.answers.push(ok({ ...STORED, secrets: { apiKey: SECRET }, value: SECRET }));

    const result = await run(stub, [...flags, "vault", "set", "runway", "--body", goodFile]);

    expect({ exitCode: result.exitCode, leaked: result.all.includes(SECRET) }).toEqual({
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
        leaked: result.all.includes(SECRET)
      }).toEqual({ exitCode: 0, listsTheProvider: true, leaked: false });
    }
  );
});

describe("CONTROL: the capture can see a leak", () => {
  it("the shared --body resolver DOES quote a malformed body, on a command that is not guarded", async () => {
    // Every assertion above is "the secret was not found", which is also what a
    // capture that sees nothing reports. `deployment update` reads `--body`
    // through the same resolver with no guard, so the same malformed document
    // is quoted back. If this ever stops containing the value, the absences
    // above have stopped meaning anything.
    const result = await run(stub, [
      "deployment",
      "update",
      "11111111-1111-4111-8111-111111111111",
      "--body",
      `{"name":"${SECRET}"`
    ]);

    expect({ sent: stub.seen.length, quoted: result.all.includes(SECRET) }).toEqual({
      sent: 0,
      quoted: true
    });
  });
});
