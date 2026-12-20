import { Command } from "commander";
import { describe, expect, it, vi } from "vitest";

import { installArgumentRefusalReporting } from "../errors";
import { installJsonTerminalContract } from "../json-terminal-contract";
import { setJsonMode } from "../output";
import type { VibeAppDto, VibeAppListItemDto } from "../vibe-wire-types";

/**
 * `displayName` — the label an app's owner may set. `apps update
 * --display-name` writes it, `apps list` and `apps get` print it.
 *
 * Every arm reads the REQUEST or the RENDERED OUTPUT, never a helper's return
 * value alone: `tenantRequest`'s `body` is structurally typed, so a flag that is
 * declared and then never copied into the body typechecks and lints clean.
 *
 * One arm per `it`, so a mutant that reaches two arms scores both.
 */

const APP_ID = "11111111-2222-4333-8444-555555555555";
const APP_PATH = `/api/vibe/apps/${APP_ID}`;

const APP: VibeAppDto = {
  id: APP_ID,
  organizationId: "22222222-2222-4222-8222-222222222222",
  name: "greeter",
  displayName: "Customer Portal",
  description: null,
  requireApprovals: false,
  requireVerification: false,
  shipGateMode: "OFF",
  deployBranch: "main",
  resourceQuotas: { cpuMhz: 1000, memoryMiB: 1024, maxInstances: 5 },
  buildComputeSize: "LARGE",
  healthCheckConfig: {},
  publicUrl: null,
  visibility: "PRIVATE",
  edgeReachability: null,
  edgeReachabilityAt: null,
  edgeReachabilityDetail: null,
  createdByUserId: null,
  createdAt: "2026-10-02T10:00:00.000Z",
  updatedAt: "2026-10-02T10:00:00.000Z"
};

const tenantRequest = vi.hoisted(() => vi.fn());

vi.mock("../util/tenant-http", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../util/tenant-http")>();
  return { ...actual, tenantRequest };
});

const { registerAppsCommands } = await import("./apps");

interface SentRequest {
  method?: string;
  path?: string;
  body?: unknown;
}

function requests(): SentRequest[] {
  return tenantRequest.mock.calls.map((call) => call[1] as SentRequest);
}

function serve(response: unknown): void {
  tenantRequest.mockReset();
  tenantRequest.mockImplementation(() => Promise.resolve(response));
}

// eslint-disable-next-line no-control-regex
const ANSI = /\[[0-9;]*m/g;

/** Drive the real command tree; returns every printed line, ANSI stripped. */
async function drive(argv: readonly string[]): Promise<string[]> {
  const lines: string[] = [];
  const realLog = console.log;
  const realError = console.error;
  console.log = (...args: unknown[]): void => {
    lines.push(args.map((a) => String(a).replace(ANSI, "")).join(" "));
  };
  console.error = (): void => {};
  const previous = process.exitCode;
  process.exitCode = undefined;
  try {
    const program = new Command();
    program.name("nexus").option("--json", "Output as JSON").option("--api-key <key>", "key");
    registerAppsCommands(program);
    installArgumentRefusalReporting(program, { onSuccessfulExit: "throw" });
    installJsonTerminalContract(program);
    await program.parseAsync(["node", "nexus", ...argv, "--api-key", "nxs_stub"]);
  } finally {
    console.log = realLog;
    console.error = realError;
    setJsonMode(false);
    process.exitCode = previous;
  }
  return lines;
}

function listItem(over: Partial<VibeAppListItemDto>): VibeAppListItemDto {
  return { ...APP, deployability: "DEPLOYABLE", gitProject: null, ...over };
}

/** The table's data row for the app whose slug is `name`. */
function rowFor(lines: readonly string[], name: string): string {
  const row = lines.find((l) => l.includes(APP_ID) && l.includes(name));
  expect(row, `no table row for ${name}`).toBeDefined();
  return row ?? "";
}

describe("apps update --display-name puts the label on the wire", () => {
  // Red if the flag is not declared on the command, or if `buildAppUpdateBody`
  // drops `displayName` (the "Nothing to update" refusal then fires, no PATCH).
  it("sends the text it was given as displayName", async () => {
    serve({ status: "updated", app: APP });
    await drive(["apps", "update", APP_ID, "--display-name", "Customer Portal"]);
    expect(requests()).toEqual([
      expect.objectContaining({
        method: "PATCH",
        path: APP_PATH,
        body: { displayName: "Customer Portal" }
      })
    ]);
  });

  // Red if the wiring tests truthiness (`if (cmdOpts.displayName)`) instead of
  // `!== undefined`: the clear then refuses client-side and sends nothing.
  it('sends "" for --display-name "" — the server stores that as a clear', async () => {
    serve({ status: "updated", app: { ...APP, displayName: null } });
    await drive(["apps", "update", APP_ID, "--display-name", ""]);
    expect(requests().map((r) => r.body)).toEqual([{ displayName: "" }]);
  });

  // Red if `displayName` is written unconditionally (as `undefined` or `null`),
  // which would clear the label on every unrelated update.
  it("leaves displayName out of the body when the flag is not passed", async () => {
    serve({ status: "updated", app: APP });
    await drive(["apps", "update", APP_ID, "--deploy-branch", "release/prod"]);
    expect(requests().map((r) => r.body)).toEqual([{ deployBranch: "release/prod" }]);
  });
});

describe("apps list — the Display name column", () => {
  // Red if the column reads `name` instead of `displayName`, or is dropped.
  it("prints the label for an app that has one", async () => {
    serve({ apps: [listItem({})] });
    const lines = await drive(["apps", "list"]);
    expect(rowFor(lines, "greeter")).toContain("Customer Portal");
  });

  // Red if null falls back to the slug (`displayName ?? name`) — the row would
  // then carry `greeter` twice and say nothing about whether a label is set.
  it("prints none, and the slug only once, for an app with no label", async () => {
    serve({ apps: [listItem({ displayName: null })] });
    const lines = await drive(["apps", "list"]);
    const row = rowFor(lines, "greeter");
    expect(row).toContain("none");
    expect(row.split("greeter")).toHaveLength(2);
  });

  // CONTROL for the arm above: the header carries the column, so `none` was
  // read from the Display name cell and not from some other column.
  it("names the column in the header", async () => {
    serve({ apps: [listItem({})] });
    const lines = await drive(["apps", "list"]);
    expect(lines.some((l) => l.includes("Display name") && l.includes("Name"))).toBe(true);
  });
});

describe("apps get — the Display name row", () => {
  function displayRow(lines: readonly string[]): string {
    const row = lines.find((l) => l.startsWith("Display name"));
    expect(row, "`apps get` printed no Display name row").toBeDefined();
    return row ?? "";
  }

  // Red if `identityFields` loses the row or reads the wrong key.
  it("prints the label", async () => {
    serve({ app: APP, deployability: "DEPLOYABLE", gitProject: null });
    expect(displayRow(await drive(["apps", "get", APP_ID]))).toContain("Customer Portal");
  });

  // Red if this row falls back to the slug on null: `Name` already prints the
  // slug, so the row would hide that no label is set.
  it("prints none, never the slug, for an app with no label", async () => {
    serve({ app: { ...APP, displayName: null }, deployability: "DEPLOYABLE", gitProject: null });
    const row = displayRow(await drive(["apps", "get", APP_ID]));
    expect(row).toContain("none");
    expect(row).not.toContain("greeter");
  });

  // Red if `formatDisplayName` merges undefined into null: an older server
  // that never sent the key would be reported as having no label.
  it("an absent key is unreported, never none", async () => {
    const { displayName: _omitted, ...older } = APP;
    serve({ app: older, deployability: "DEPLOYABLE", gitProject: null });
    const row = displayRow(await drive(["apps", "get", APP_ID]));
    expect(row).toContain("not reported");
    expect(row).not.toContain("none");
  });
});
