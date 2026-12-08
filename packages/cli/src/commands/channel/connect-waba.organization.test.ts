import fs from "node:fs";
import path from "node:path";

import { Command } from "commander";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

/** Hoisted: `config-store.ts` reads the home directory at module load. */
const { SANDBOX, openUrl } = vi.hoisted(() => {
  const dir = `${process.env.TMPDIR ?? "/tmp"}/nexus-connect-waba-${process.pid}`;
  process.env.HOME = dir;
  process.env.USERPROFILE = dir;
  for (const name of ["NEXUS_API_KEY", "NEXUS_PROFILE", "NEXUS_ORGANIZATION_ID"]) {
    delete process.env[name];
  }
  return { SANDBOX: dir, openUrl: vi.fn() };
});

vi.mock("../../util/open-url", () => ({ openUrl }));

import { registerChannelConnectWabaCommand } from "./connect-waba.command";

const PAGE = "https://links.test/app/connect-waba";

async function run(flags: readonly string[] = []): Promise<void> {
  const program = new Command()
    .exitOverride()
    .option("--dashboard-url <url>")
    .option("--api-key <key>")
    .option("--profile <name>");
  registerChannelConnectWabaCommand(program.command("channel"), program);
  await program.parseAsync(
    ["--dashboard-url", "https://links.test", ...flags, "channel", "connect-waba"],
    { from: "user" }
  );
}

beforeEach(() => {
  openUrl.mockReset();
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  const file = path.join(SANDBOX, ".nexus-mcp", "config.json");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(
    file,
    JSON.stringify({
      activeProfile: "active",
      profiles: { active: { apiKey: "nxs_active", orgId: "org_active" } }
    }),
    { mode: 0o600 }
  );
});

afterAll(() => {
  vi.restoreAllMocks();
  fs.rmSync(SANDBOX, { recursive: true, force: true });
});

describe("nexus channel connect-waba opens the page in the organization in use", () => {
  it("carries the profile's organization", async () => {
    await run();
    expect(openUrl).toHaveBeenCalledWith(`${PAGE}?org=org_active`);
  });

  it("does not lend the profile's organization to an --api-key", async () => {
    await run(["--api-key", "nxs_flag"]);
    expect(openUrl).toHaveBeenCalledWith(PAGE);
  });
});
