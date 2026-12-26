import { type Credential, CredentialsResource } from "@agent-nexus/sdk";
import { Command } from "commander";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setJsonMode } from "../output";

/**
 * `nexus credential get` must print the OAuth connection a credential wraps,
 * and must print the CONNECTION's id rather than the CREDENTIAL's.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * WHY "THE KEY IS PRINTED" IS NOT THE ASSERTION
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * `oauthConnectionId` has always been in `--json` — `printRecord` emits the
 * response object untouched — so the gap this pins is the HUMAN channel only. An
 * arm asserting merely that a row labelled "OAuth Connection ID" appears is
 * satisfied by a printer handed the WRONG KEY: `{ key: "id", label: "OAuth
 * Connection ID" }` prints a row with that label, carrying a well-formed UUID,
 * and is exactly the confusion this field exists to remove. So every arm below
 * asserts the row's VALUE, and the fixture's two ids are DIFFERENT UUIDs.
 *
 * That distinctness is itself pinned by an arm of its own, so that "tidying" the
 * fixture onto one constant reds rather than going quiet — the same control, and
 * for the same reason, as the backend's
 * `the-credential-read-says-which-oauth-connection-it-wraps.spec.ts`.
 *
 * ── THE LABEL IS ASSERTED AS AN EXACT ELEMENT, NEVER A SUBSTRING ─────────────
 *
 * "OAuth Connection ID" CONTAINS "Connection ID", so a substring test for the
 * polymorphic label would be satisfied by the correct one. The label arm
 * therefore compares against the exact printed label set.
 *
 * ── ANSI IS STRIPPED RATHER THAN ASSUMED ABSENT ─────────────────────────────
 *
 * `output-color.ts` decides `NO_COLOR` once, at import, from
 * `process.stdout.isTTY` among others. That is the runner's property and not
 * this spec's, so the reader below strips escapes instead of depending on it.
 */

const { request } = vi.hoisted(() => ({ request: vi.fn() }));

vi.mock("../client", () => ({
  createClient: () => ({
    credentials: new CredentialsResource({ request } as never)
  })
}));

import { registerCredentialCommands } from "./credential";

/**
 * Four ids, every one a well-formed UUID and every one DIFFERENT, because being
 * indistinguishable by shape is the whole hazard this field addresses.
 */
/** `Credential.id` — what the "ID" row publishes. */
const CREDENTIAL_ID = "7b1d4e60-2f3a-4c18-9a51-6d0b8c2e4f19";
/** `OAuthConnection.id` on the same row — what the cloud-import routes take. */
const OAUTH_CONNECTION_ID = "e4a9c2b7-85d1-4f36-b0c8-3179ae5d6204";
/** `Credential.id` of the tool-credential row. */
const TOOL_CREDENTIAL_ID = "2d6e3fb8-91c4-4a75-83df-05e1b7c69a40";
/** `AgentExternalTool.id` that row is scoped to. */
const TOOL_ID = "42843f2f-06ca-4a86-bd3e-2752a07968cb";

/** Typed as the SDK's own `Credential`, so a field leaving that type is a TS error here. */
const OAUTH_ROW: Credential = {
  id: CREDENTIAL_ID,
  source: "oauth_connection",
  service: "Gmail",
  name: "Production Gmail",
  description: null,
  accountIdentifier: "support@company.com",
  status: "CONNECTED",
  failureReason: null,
  sharing: "SHARED",
  createdAt: "2026-03-15T10:30:00.000Z",
  updatedAt: "2026-04-01T08:00:00.000Z",
  lastUsedAt: "2026-04-14T12:00:00.000Z",
  linkedDeployments: [],
  createdBy: null,
  serviceImageUrl: null,
  toolId: null,
  oauthConnectionId: OAUTH_CONNECTION_ID
};

/** The complementary branch: a tool credential wraps no OAuth connection. */
const TOOL_ROW: Credential = {
  ...OAUTH_ROW,
  id: TOOL_CREDENTIAL_ID,
  source: "tool_credential",
  service: "Apify",
  name: "Apify key",
  toolId: TOOL_ID,
  oauthConnectionId: null
};

async function run(argv: string[]): Promise<string[]> {
  const lines: string[] = [];
  const log = vi.spyOn(console, "log").mockImplementation((...a: unknown[]) => {
    lines.push(a.map(String).join(" "));
  });
  try {
    const program = new Command();
    program.name("nexus").exitOverride();
    registerCredentialCommands(program);
    await program.parseAsync(["node", "nexus", ...argv]);
  } finally {
    log.mockRestore();
  }
  // eslint-disable-next-line no-control-regex
  return lines.map((l) => l.replace(/\x1b\[[0-9;]*m/g, ""));
}

/** The printed labels, in order. `printRecord` pads each with spaces. */
function labelsOf(lines: string[]): string[] {
  return lines.map((l) => l.split(/ {2,}/)[0].trim()).filter((l) => l.length > 0);
}

/** The value printed beside one exact label, or undefined when no such row exists. */
function valueOf(lines: string[], label: string): string | undefined {
  const row = lines.find((l) => l.split(/ {2,}/)[0].trim() === label);
  return row === undefined ? undefined : row.split(/ {2,}/).slice(1).join("  ").trim();
}

describe("nexus credential get publishes the OAuth connection id", () => {
  beforeEach(() => {
    request.mockReset();
    request.mockResolvedValue(OAUTH_ROW);
    setJsonMode(false);
    process.exitCode = undefined;
  });

  afterEach(() => {
    setJsonMode(false);
    process.exitCode = undefined;
  });

  it("the fixture's two ids DIFFER — the control the value arms rest on", () => {
    // Without this, a printer reading `id` under the OAuth label would pass
    // every arm below. Pinned so that collapsing the fixture onto one constant
    // reds here rather than silently voiding the rest of the file.
    expect(OAUTH_CONNECTION_ID).not.toBe(CREDENTIAL_ID);
  });

  it("prints the CONNECTION's id under its own label, not the credential's", async () => {
    const lines = await run(["credential", "get", CREDENTIAL_ID]);
    // One assertion carrying both halves: an absent row yields undefined, and a
    // row built from the wrong key yields CREDENTIAL_ID. Both fail.
    expect(valueOf(lines, "OAuth Connection ID")).toBe(OAUTH_CONNECTION_ID);
  });

  it("still prints the credential's own id under ID", async () => {
    // The other side of the same distinction: a printer that "fixed" the row
    // above by pointing both keys at `oauthConnectionId` reds here.
    const lines = await run(["credential", "get", CREDENTIAL_ID]);
    expect(valueOf(lines, "ID")).toBe(CREDENTIAL_ID);
  });

  it("does not reuse the polymorphic 'Connection ID' label", async () => {
    // `credential connect-status` prints "Connection ID" for a field that is an
    // OAuth connection id on one branch and a tool-credential id on the other.
    // EXACT element membership: "OAuth Connection ID" contains "Connection ID",
    // so a substring test here would be satisfied by the correct label.
    const lines = await run(["credential", "get", CREDENTIAL_ID]);
    expect(labelsOf(lines)).not.toContain("Connection ID");
  });

  it("reads '—' for a source that wraps no OAuth connection", async () => {
    request.mockResolvedValue(TOOL_ROW);
    const lines = await run(["credential", "get", TOOL_CREDENTIAL_ID]);
    // An em-dash rather than an empty cell, so "wraps no OAuth connection"
    // reads as an answer instead of as missing data.
    expect(valueOf(lines, "OAuth Connection ID")).toBe("—");
  });

  it("under --json the field is the raw value, never the display copy", async () => {
    // `format` is human-only. A `??` in the payload instead would put "—" on the
    // wire and force a script to detect absence by matching a dash.
    //
    // 🔴 THE MOCK SELECTS THE ROW. THE ARGV DOES NOT. The fake transport ignores
    // the path, so the id below is documentation and `mockResolvedValue` is the
    // only thing that decides which branch answers. Omitting this line leaves
    // `beforeEach`'s OAuth row in place and the case reads as a product defect
    // — measured, on this very arm.
    request.mockResolvedValue(TOOL_ROW);
    setJsonMode(true);
    const lines = await run(["credential", "get", TOOL_CREDENTIAL_ID]);
    const doc = JSON.parse(lines.join("\n")) as { oauthConnectionId: string | null };
    expect(doc.oauthConnectionId).toBeNull();
  });

  it("under --json the OAuth row carries the connection id unchanged", async () => {
    setJsonMode(true);
    const lines = await run(["credential", "get", CREDENTIAL_ID]);
    const doc = JSON.parse(lines.join("\n")) as { oauthConnectionId: string | null };
    expect(doc.oauthConnectionId).toBe(OAUTH_CONNECTION_ID);
  });
});
