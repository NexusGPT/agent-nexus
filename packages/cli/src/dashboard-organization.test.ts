import fs from "node:fs";
import path from "node:path";

import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** Hoisted: `config-store.ts` reads the home directory at module load. */
const SANDBOX = vi.hoisted(() => {
  const dir = `${process.env.TMPDIR ?? "/tmp"}/nexus-dashboard-organization-${process.pid}`;
  process.env.HOME = dir;
  process.env.USERPROFILE = dir;
  return dir;
});

/**
 * WHICH ORGANIZATION A DASHBOARD LINK NAMES.
 *
 * Driven through a real config file: the fact under test is which stored `orgId`
 * a given credential may and may not pick up, and a mocked resolver would be
 * handed the answer.
 */

const HOST = "https://links.test";
const WORKFLOW = `${HOST}/app/workflows/wf-1`;
const CONFIG = path.join(SANDBOX, ".nexus-mcp", "config.json");

function writeConfig(activeOrgId: string): void {
  fs.mkdirSync(path.dirname(CONFIG), { recursive: true });
  fs.writeFileSync(
    CONFIG,
    JSON.stringify({
      activeProfile: "active",
      profiles: {
        active: { apiKey: "nxs_active", orgId: activeOrgId },
        other: { apiKey: "nxs_other", orgId: "org_other" },
        unbound: { apiKey: "nxs_unbound" }
      }
    }),
    { mode: 0o600 }
  );
}

/** A fresh module graph per case: the recorded request organization is module state. */
async function load() {
  vi.resetModules();
  const { dashboardUrlFor } = await import("./dashboard-url");
  return (flags: { apiKey?: string; profile?: string } = {}) =>
    dashboardUrlFor("workflow", "wf-1", { dashboardUrl: HOST, ...flags });
}

beforeEach(() => {
  for (const name of ["NEXUS_API_KEY", "NEXUS_PROFILE", "NEXUS_ORGANIZATION_ID"]) {
    vi.stubEnv(name, undefined);
  }
  writeConfig("org_active");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

afterAll(() => {
  fs.rmSync(SANDBOX, { recursive: true, force: true });
});

describe("a dashboard link names the organization of the credential in use", () => {
  it("the active profile's", async () => {
    const link = await load();
    expect(link()).toBe(`${WORKFLOW}?org=org_active`);
  });

  it("the --profile's, not the active one's", async () => {
    const link = await load();
    expect(link({ profile: "other" })).toBe(`${WORKFLOW}?org=org_other`);
  });

  it("the NEXUS_PROFILE's, not the active one's", async () => {
    vi.stubEnv("NEXUS_PROFILE", "other");
    const link = await load();
    expect(link()).toBe(`${WORKFLOW}?org=org_other`);
  });

  it("NEXUS_ORGANIZATION_ID, which the request sends ahead of the profile's", async () => {
    vi.stubEnv("NEXUS_ORGANIZATION_ID", "org_shell");
    const link = await load();
    expect(link()).toBe(`${WORKFLOW}?org=org_shell`);
    expect(link({ apiKey: "nxs_p_flag" })).toBe(`${WORKFLOW}?org=org_shell`);
  });

  it("on the id-less library link too", async () => {
    vi.resetModules();
    const { dashboardUrlFor } = await import("./dashboard-url");
    expect(dashboardUrlFor("documents", undefined, { dashboardUrl: HOST })).toBe(
      `${HOST}/app/documents?org=org_active`
    );
  });

  it("encoded, so a value cannot add a parameter of its own", async () => {
    vi.stubEnv("NEXUS_ORGANIZATION_ID", "org a&x=1");
    const link = await load();
    expect(link()).toBe(`${WORKFLOW}?org=org%20a%26x%3D1`);
  });
});

describe("a key from outside the profiles never inherits a profile's organization", () => {
  it("--api-key", async () => {
    const link = await load();
    expect(link({ apiKey: "nxs_flag" })).toBe(WORKFLOW);
  });

  it("--api-key beside --profile, because the key wins", async () => {
    const link = await load();
    expect(link({ apiKey: "nxs_flag", profile: "other" })).toBe(WORKFLOW);
  });

  it("NEXUS_API_KEY", async () => {
    vi.stubEnv("NEXUS_API_KEY", "nxs_env");
    const link = await load();
    expect(link()).toBe(WORKFLOW);
  });

  it("NEXUS_API_KEY beside NEXUS_PROFILE, because the key wins", async () => {
    vi.stubEnv("NEXUS_API_KEY", "nxs_env");
    vi.stubEnv("NEXUS_PROFILE", "other");
    const link = await load();
    expect(link()).toBe(WORKFLOW);
  });

  it("CONTROL — --profile outranks NEXUS_API_KEY, so there the profile's is right", async () => {
    vi.stubEnv("NEXUS_API_KEY", "nxs_env");
    const link = await load();
    expect(link({ profile: "other" })).toBe(`${WORKFLOW}?org=org_other`);
  });
});

describe("an unknown organization leaves the link bare", () => {
  it("a profile that stores none", async () => {
    const link = await load();
    expect(link({ profile: "unbound" })).toBe(WORKFLOW);
  });

  it("a profile that does not exist", async () => {
    const link = await load();
    expect(link({ profile: "nope" })).toBe(WORKFLOW);
  });
});

describe("the link follows the request that was sent, not the config as it is now", () => {
  it("keeps the request's organization when another shell switches it mid-flight", async () => {
    const link = await load();
    const { createClient } = await import("./client");
    createClient({});
    writeConfig("org_switched");

    expect(link()).toBe(`${WORKFLOW}?org=org_active`);
  });

  it("stays bare when the request named no organization", async () => {
    const link = await load();
    const { createClient } = await import("./client");
    createClient({ profile: "unbound" });

    expect(link()).toBe(WORKFLOW);
  });
});
