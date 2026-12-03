import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * `whoami`'s API KEY line — and the ORG FALLBACK the same key decides.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * THE KEY LINE HAD NO ARM AT ALL, AND THE PRECEDENCE WAS WRITTEN TWICE
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * `whoamiCommand` resolved the credential once by TRUTHINESS to decide what to
 * mask, and again with `??` to decide the organization fallback. Two copies of
 * one precedence, inside the file whose own comments say twice that a value
 * derived independently of the thing it labels is how a status surface reports
 * one tenant while the bridge talks to another. `whoami.test.ts` pinned the org
 * line and the base-URL line against exactly that defect; the key line, which
 * feeds the org line's fallback, was the one surface with nothing on it.
 *
 * 🔴 THE TWO COPIES DISAGREED ON A REACHABLE INPUT, NOT A SYNTHETIC ONE.
 * `NEXUS_API_KEY=` in a shell, a `.env` line with nothing after the `=`, and a
 * CI secret that resolved empty all set the variable to `""`. `??` keeps `""`
 * where a truthiness test rejects it, so the two answers came off DIFFERENT
 * credentials out of one run: the `API Key:` line fell through and described
 * the config file's key, while the organization fallback judged `""` and
 * called a key nobody has org-scoped.
 *
 * ⚠️ THE LAST ARM IS THE ONLY ONE THAT SEPARATES THE TWO SPELLINGS. The first
 * three pass against the duplicated precedence too, because on every input
 * where the two copies agree there is nothing for them to catch.
 *
 * ⚠️ HOME IS SET BEFORE THE MODULE IS IMPORTED. `config-store.ts` resolves
 * `~/.nexus-mcp/config.json` once, from `os.homedir()`, at module load — and
 * importing `./config` loads that leaf at the same instant — so a static import
 * would bind this suite to whatever profiles the machine happens to have.
 */

type WhoamiModule = typeof import("./whoami");

let whoami: WhoamiModule;
let configFile: string;

/** An org-SCOPED key: it reaches exactly one organization by construction. */
const SCOPED_KEY = "nxs_k_scoped_example";
/** A cross-org key: it belongs to no organization, so a selection is required. */
const CROSS_ORG_KEY = "nxs_p_personal_example";
/** Long enough to be masked rather than blanked — `mask` blanks at 8 or fewer. */
const LONG_ENV_KEY = "nxs_k_env_example_long";

beforeAll(async () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "nexus-mcp-whoami-key-"));
  process.env.HOME = home;
  process.env.USERPROFILE = home;
  configFile = path.join(home, ".nexus-mcp", "config.json");
  fs.mkdirSync(path.dirname(configFile), { recursive: true });
  whoami = await import("./whoami");
});

beforeEach(() => {
  delete process.env.NEXUS_PROFILE;
  delete process.env.NEXUS_API_KEY;
  delete process.env.NEXUS_BASE_URL;
  delete process.env.NEXUS_ENV;
  delete process.env.NEXUS_ORGANIZATION_ID;
});

afterEach(() => {
  vi.restoreAllMocks();
  delete process.env.NEXUS_API_KEY;
  delete process.env.NEXUS_ORGANIZATION_ID;
});

function writeProfile(entry: Record<string, unknown>): void {
  fs.writeFileSync(
    configFile,
    JSON.stringify({ activeProfile: "a", profiles: { a: entry } }, null, 2)
  );
}

/** Run the command and return BOTH lines the one credential decides. */
async function keyAndOrgLines(): Promise<{ key: string; org: string }> {
  const printed: string[] = [];
  vi.spyOn(console, "log").mockImplementation((line: unknown) => {
    printed.push(String(line));
  });
  await whoami.whoamiCommand();

  // Anchored per line. A `toContain` over the whole block would let the org
  // line satisfy an assertion about the key line and the other way about —
  // which is the exact confusion the last arm below exists to separate.
  const key = printed.find((l) => l.includes("API Key:"));
  const org = printed.find((l) => l.includes("Org:"));
  expect(key, `no API Key: line in ${JSON.stringify(printed)}`).toBeDefined();
  expect(org, `no Org: line in ${JSON.stringify(printed)}`).toBeDefined();
  return { key: (key ?? "").trim(), org: (org ?? "").trim() };
}

describe("whoami's API key line", () => {
  it("prints the env key masked, and says the env var supplied it", async () => {
    writeProfile({ apiKey: SCOPED_KEY });
    process.env.NEXUS_API_KEY = LONG_ENV_KEY;

    const { key } = await keyAndOrgLines();

    expect(key).toContain("nxs_...long");
    expect(key).toContain("NEXUS_API_KEY env");
    // The masking is the whole point of the line: the value must not be on it.
    expect(key).not.toContain(LONG_ENV_KEY);
  });

  it("falls back to the config file, and attributes it there", async () => {
    writeProfile({ apiKey: SCOPED_KEY });

    const { key } = await keyAndOrgLines();

    expect(key).toContain("config file");
    expect(key).not.toContain("NEXUS_API_KEY env");
  });

  it("claims no source when there is no key, rather than attributing `(none)`", async () => {
    writeProfile({});

    const { key } = await keyAndOrgLines();

    // Both halves. A source printed beside `(none)` would name a selector that
    // supplied nothing — the same defect as the org line's, one field over.
    expect(key).toContain("(none)");
    expect(key).not.toContain("config file");
    expect(key).not.toContain("NEXUS_API_KEY env");
  });

  it("reads an EMPTY NEXUS_API_KEY as no key on BOTH lines, not one each", async () => {
    // THE DISCRIMINATING ARM. With the precedence written twice, the key line
    // fell through to the config file's CROSS-ORG key while the org fallback
    // kept `""` and judged it org-scoped — so one run printed a line about the
    // stored credential beside a line about a credential that does not exist.
    writeProfile({ apiKey: CROSS_ORG_KEY });
    process.env.NEXUS_API_KEY = "";

    const { key, org } = await keyAndOrgLines();

    // One credential decided both: the config file's cross-org key. The org
    // line's text is what the duplicated precedence got wrong.
    expect(key).toContain("config file");
    expect(org).toContain("NONE SELECTED");
    expect(org).not.toContain("the key's own organization decides");
  });
});
