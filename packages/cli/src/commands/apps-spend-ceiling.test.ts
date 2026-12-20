import { Command } from "commander";
import { describe, expect, it, vi } from "vitest";

import { installArgumentRefusalReporting } from "../errors";
import { installJsonTerminalContract } from "../json-terminal-contract";
import { setJsonMode } from "../output";
import type { VibeSpendCeilingResponse } from "../vibe-wire-types";
import { parseCeilingAmount } from "./apps/spend-ceiling/parse-ceiling-amount";

/**
 * `apps spend-ceiling get | set | clear`. Every arm reads the REQUESTS sent or the exit
 * status — never a helper's return alone. One arm per `it`.
 */

const usd = (amountTenThousandths: number) => ({ currency: "USD", amountTenThousandths });

const CEILING: VibeSpendCeilingResponse = {
  monthly: usd(500_0000),
  reached: false,
  month: { billingPeriod: "2026-12", actual: usd(120_0000), forecast: usd(310_0000) }
};

const tenantRequest = vi.hoisted(() => vi.fn());
vi.mock("../util/tenant-http", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../util/tenant-http")>();
  return { ...actual, tenantRequest };
});

const { registerAppsCommands } = await import("./apps");

function serveInOrder(...responses: unknown[]): void {
  tenantRequest.mockReset();
  for (const response of responses) tenantRequest.mockResolvedValueOnce(response);
}

/** Every request sent, as `METHOD path body`. */
function sent(): unknown[] {
  return tenantRequest.mock.calls.map((call) => {
    const req = call[1] as { method: string; path: string; body?: unknown };
    return [req.method, req.path, req.body];
  });
}

/** Drive the real command tree; returns the exit status the run left. */
async function drive(argv: readonly string[]): Promise<number | undefined> {
  const realLog = console.log;
  const realError = console.error;
  console.log = (): void => {};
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
    return typeof process.exitCode === "number" ? process.exitCode : undefined;
  } finally {
    console.log = realLog;
    console.error = realError;
    setJsonMode(false);
    process.exitCode = previous;
  }
}

describe("apps spend-ceiling", () => {
  it("get reads the org's ceiling", async () => {
    serveInOrder(CEILING);
    await drive(["apps", "spend-ceiling", "get"]);
    expect(sent()).toEqual([["GET", "/api/vibe/spend-ceiling", undefined]]);
  });

  // Mutation that reds it: sending the amount in whole units, so 500 becomes 0.05.
  it("set sends the amount in ten-thousandths, in the org's billing currency read first", async () => {
    serveInOrder(CEILING, CEILING);
    await drive(["apps", "spend-ceiling", "set", "500"]);
    expect(sent()).toEqual([
      ["GET", "/api/vibe/spend-ceiling", undefined],
      ["PUT", "/api/vibe/spend-ceiling", { monthly: usd(500_0000) }]
    ]);
  });

  it("set with --currency sends it as given, upper-cased, without reading the org first", async () => {
    serveInOrder(CEILING);
    await drive(["apps", "spend-ceiling", "set", "1250.75", "--currency", "eur"]);
    expect(sent()).toEqual([
      [
        "PUT",
        "/api/vibe/spend-ceiling",
        { monthly: { currency: "EUR", amountTenThousandths: 1250_7500 } }
      ]
    ]);
  });

  // Mutation that reds it: letting a zero through, which the server refuses only after a round trip.
  it("set refuses zero before sending anything, and exits non-zero", async () => {
    serveInOrder(CEILING);
    const status = await drive(["apps", "spend-ceiling", "set", "0"]);
    expect([sent(), status !== undefined && status !== 0]).toEqual([[], true]);
  });

  it("clear deletes the org's ceiling", async () => {
    serveInOrder({ cleared: true });
    await drive(["apps", "spend-ceiling", "clear"]);
    expect(sent()).toEqual([["DELETE", "/api/vibe/spend-ceiling", undefined]]);
  });
});

describe("parseCeilingAmount", () => {
  // Mutation that reds it: parsing through a float, where 0.29 × 10000 is 2899.9999….
  it.each([
    ["500", 500_0000],
    ["0.29", 2900],
    ["1250.7", 1250_7000],
    ["1250.75", 1250_7500]
  ] as const)("reads %s as %d ten-thousandths", (raw, expected) => {
    expect(parseCeilingAmount(raw)).toBe(expected);
  });

  it.each(["0", "0.00", "-5", "12.345", "1e3", "abc", ""])("refuses %j", (raw) => {
    expect(() => parseCeilingAmount(raw)).toThrow();
  });
});
