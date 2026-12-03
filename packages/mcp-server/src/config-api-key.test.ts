import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";

/**
 * THE API KEY'S PRECEDENCE HAD NO ARM AT ALL.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * WHY THIS FILE EXISTS
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * `resolveApiKey` is published from this package's entry point and is the one
 * thing standing between a tool call and an unauthenticated request. Every
 * sibling precedence in this package is pinned — the host by
 * `base-url-selection.test.ts` and by a cross-package gate, the organization by
 * `config.test.ts` and by a second cross-package gate — and this one was pinned
 * by nothing: `proxy.test.ts` MOCKS it, and the only other mention of it in the
 * suite is a sentence in a comment. A mocked subject and a subject named in
 * prose are both compatible with the function being wrong.
 *
 * So the two levels are asserted here, in opposite directions, plus the refusal.
 * One arm per `it`: a failing assertion throws and aborts the rest of its own
 * block, so two arms in one `it` means the mutant scores whichever is written
 * first and the other never runs.
 *
 * ⚠️ THE HOME DIRECTORY IS SET BEFORE THE MODULE IS IMPORTED. `config-store.ts`
 * resolves `~/.nexus-mcp/config.json` ONCE, at load, so a static import would
 * bind this suite to whatever profiles the machine running it happens to have.
 */

type ApiKeyModule = typeof import("./config-api-key");

let mod: ApiKeyModule;
let configFile: string;

/** The stored key, so a test asserting the ENV wins has something to beat. */
const STORED = "nxs_stored_key";

beforeAll(async () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "nexus-mcp-apikey-"));
  process.env.HOME = home;
  process.env.USERPROFILE = home;
  configFile = path.join(home, ".nexus-mcp", "config.json");
  mod = await import("./config-api-key");
});

beforeEach(() => {
  fs.mkdirSync(path.dirname(configFile), { recursive: true });
  fs.writeFileSync(
    configFile,
    JSON.stringify({ activeProfile: "p", profiles: { p: { apiKey: STORED } } }, null, 2)
  );
  delete process.env.NEXUS_API_KEY;
  delete process.env.NEXUS_PROFILE;
});

afterEach(() => {
  delete process.env.NEXUS_API_KEY;
});

describe("which API key the bridge sends", () => {
  it("reads the stored profile when the environment selects nothing", () => {
    expect(mod.resolveApiKey()).toBe(STORED);
  });

  it("is overridden per shell by NEXUS_API_KEY, which does not touch the file", () => {
    // The direction that matters: the env var is the per-shell selector and
    // outranks the machine-global store. Asserted against a DIFFERENT value
    // from the stored one, so a resolver that ignored the variable entirely
    // cannot satisfy this by returning the file's key.
    process.env.NEXUS_API_KEY = "nxs_env_key";

    expect(mod.resolveApiKey()).toBe("nxs_env_key");
  });

  it("leaves the stored key alone when the env var answered", () => {
    // Paired with the arm above, so "the env var won" cannot be satisfied by a
    // resolver that won by WRITING over the file.
    process.env.NEXUS_API_KEY = "nxs_env_key";
    mod.resolveApiKey();

    expect(JSON.parse(fs.readFileSync(configFile, "utf-8")).profiles.p.apiKey).toBe(STORED);
  });

  it("refuses rather than sending nothing when neither level answers", () => {
    // A resolver returning `undefined` here would send a request with no
    // credential and get a server-side error nobody can trace to a config file.
    fs.writeFileSync(configFile, JSON.stringify({ activeProfile: "p", profiles: { p: {} } }));

    expect(() => mod.resolveApiKey()).toThrow(/No API key found/);
  });

  it("names both remedies in the refusal, because the two surfaces differ", () => {
    // `nexus mcp serve` is the preferred route and `nexus-mcp login` is this
    // package's own; an operator who is handed only one of the two cannot tell
    // which binary they are being asked to run.
    fs.writeFileSync(configFile, JSON.stringify({ activeProfile: "p", profiles: { p: {} } }));

    expect(() => mod.resolveApiKey()).toThrow(/nexus mcp serve/);
  });

  it("names this package's own login in the refusal too", () => {
    fs.writeFileSync(configFile, JSON.stringify({ activeProfile: "p", profiles: { p: {} } }));

    expect(() => mod.resolveApiKey()).toThrow(/nexus-mcp login/);
  });
});
