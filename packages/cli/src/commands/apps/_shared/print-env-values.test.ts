import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setJsonMode } from "../../../output";
import type { ListEnvVarsResponse, VibeAppEnvVarDto } from "../../../vibe-wire-types";
import { maskEnvValue } from "./mask-env-value";
import { printEnvVar } from "./print-env-var";
import { printEnvVarList } from "./print-env-var-list";

const VALUE = "zq-value-of-the-setting";
const HANDLE = "nxc_66666666-7777-4888-8999-aaaaaaaaaaaa";
const AT = "2026-12-28T10:00:00.000Z";

const variable: VibeAppEnvVarDto = {
  id: "11111111-2222-4333-8444-555555555555",
  vibeAppId: "app-1",
  organizationId: "org-1",
  name: "DATABASE_URL",
  value: VALUE,
  scope: "PROD",
  createdByUserId: null,
  createdAt: AT,
  updatedAt: AT
};

const environment: ListEnvVarsResponse = {
  envVars: [variable],
  cardBindings: [
    {
      id: "binding-1",
      vibeAppId: "app-1",
      organizationId: "org-1",
      name: "GMAIL",
      scope: "ALL",
      handle: HANDLE,
      projection: "HANDLE",
      status: "ACTIVE",
      accessCardId: "card-1",
      accessCardName: "Read only",
      credentialName: "Support inbox",
      allowedActionCount: 1,
      quotaPerDay: null,
      quotaRemaining: null,
      createdByUserId: null,
      createdAt: AT,
      updatedAt: AT
    }
  ]
};

/** Everything `print` wrote, by stream. */
function captured(print: () => void): { stdout: string; stderr: string } {
  const out: string[] = [];
  const err: string[] = [];
  vi.spyOn(console, "log").mockImplementation((line) => void out.push(String(line)));
  vi.spyOn(process.stdout, "write").mockImplementation((chunk) => out.push(String(chunk)) > 0);
  vi.spyOn(process.stderr, "write").mockImplementation((chunk) => err.push(String(chunk)) > 0);
  print();
  vi.restoreAllMocks();
  return { stdout: out.join("\n"), stderr: err.join("") };
}

beforeEach(() => setJsonMode(false));
afterEach(() => {
  setJsonMode(false);
  vi.restoreAllMocks();
});

describe("nexus apps env list", () => {
  it.each([false, true])("prints no value unless it is asked for (json: %s)", (json) => {
    setJsonMode(json);
    const { stdout, stderr } = captured(() => printEnvVarList(environment, { reveal: false }));

    expect(stdout).toContain("DATABASE_URL");
    expect(stdout).toContain(maskEnvValue(VALUE));
    expect(stdout + stderr).not.toContain(VALUE);
  });

  it.each([false, true])("prints the value with --reveal (json: %s)", (json) => {
    setJsonMode(json);
    const { stdout, stderr } = captured(() => printEnvVarList(environment, { reveal: true }));

    expect(stdout).toContain(VALUE);
    expect(stderr).toBe("");
  });

  it("keeps every other field of the document, so names and ids still answer jq", () => {
    setJsonMode(true);
    const { stdout } = captured(() => printEnvVarList(environment, { reveal: false }));

    expect(JSON.parse(stdout)).toEqual({
      ...environment,
      envVars: [{ ...variable, value: maskEnvValue(VALUE) }]
    });
  });

  it("warns on stderr when a document carries masks, and only then", () => {
    setJsonMode(true);
    const masked = captured(() => printEnvVarList(environment, { reveal: false }));
    const nothingToMask = captured(() =>
      printEnvVarList({ ...environment, envVars: [] }, { reveal: false })
    );

    expect(masked.stderr).toContain("--reveal");
    expect(nothingToMask.stderr).toBe("");
  });

  it("shows a card's handle, which is an address and not a secret", () => {
    const { stdout } = captured(() => printEnvVarList(environment, { reveal: false }));

    expect(stdout).toContain(HANDLE);
  });
});

describe("nexus apps env set", () => {
  it.each([false, true])("does not repeat the value it stored (json: %s)", (json) => {
    setJsonMode(json);
    const { stdout, stderr } = captured(() => printEnvVar(variable));

    expect(stdout).toContain("DATABASE_URL");
    expect(stdout).toContain(maskEnvValue(VALUE));
    expect(stdout + stderr).not.toContain(VALUE);
  });
});

describe("maskEnvValue", () => {
  it.each(["", "a", "ab", "abcdef"])(
    "shows the length of %j and none of its characters",
    (value) => {
      const mask = maskEnvValue(value);

      expect(mask).toBe(`•••••• (${value.length} character${value.length === 1 ? "" : "s"})`);
    }
  );
});
