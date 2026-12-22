import { stripVTControlCharacters } from "node:util";

import { Command } from "commander";
import { describe, expect, it, vi } from "vitest";

import { installArgumentRefusalReporting } from "../errors";
import { installJsonTerminalContract } from "../json-terminal-contract";
import { setJsonMode } from "../output";
import type { UpdateVibeAppResponse, VibeAppDto } from "../vibe-wire-types";
import { buildAppUpdateRerun } from "./apps/_shared/build-app-update-rerun";
import { formatVibeMoney } from "./apps/_shared/format-vibe-money";

/**
 * `apps update` and the price a bigger size asks. Every arm reads the REQUESTS
 * sent, the exit status or the rendered text — never a helper's return alone.
 * One arm per `it`, so a mutant that reaches two arms scores both.
 */

const APP_ID = "11111111-2222-4333-8444-555555555555";
const QUOTAS = '{"cpuMhz":4000,"memoryMiB":16384,"maxInstances":1}';

const APP: VibeAppDto = {
  id: APP_ID,
  organizationId: "22222222-2222-4222-8222-222222222222",
  name: "greeter",
  displayName: null,
  description: null,
  requireApprovals: false,
  requireVerification: false,
  shipGateMode: "OFF",
  deployBranch: "main",
  resourceQuotas: { cpuMhz: 4000, memoryMiB: 16384, maxInstances: 1 },
  buildComputeSize: "LARGE",
  healthCheckConfig: {},
  publicUrl: null,
  visibility: "PRIVATE",
  edgeReachability: null,
  edgeReachabilityAt: null,
  edgeReachabilityDetail: null,
  createdByUserId: null,
  createdAt: "2026-12-19T10:00:00.000Z",
  updatedAt: "2026-12-19T10:00:00.000Z"
};

const usd = (amountTenThousandths: number) => ({ currency: "USD", amountTenThousandths });
const size = (memoryMiB: number, monthly: number) => ({
  resourceQuotas: { cpuMhz: 4000, memoryMiB, maxInstances: 1 },
  monthly: usd(monthly),
  lines: []
});

const QUESTION_QUOTE = {
  minutesPerMonth: 43_800,
  current: size(512, 120_000),
  proposed: size(16_384, 1_020_000),
  monthlyChange: usd(900_000),
  raisesMonthlyEstimate: true,
  spendCeiling: null
};
const QUESTION: UpdateVibeAppResponse = {
  status: "price_confirmation_required",
  quote: QUESTION_QUOTE,
  message: "This size raises the app's monthly estimate."
};
const UPDATED: UpdateVibeAppResponse = { status: "updated", app: APP };

const tenantRequest = vi.hoisted(() => vi.fn());
vi.mock("../util/tenant-http", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../util/tenant-http")>();
  return { ...actual, tenantRequest };
});
// Nobody to ask: the arm a script and CI run through.
vi.mock("../util/confirm", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../util/confirm")>();
  return { ...actual, canAsk: () => false };
});

const { registerAppsCommands } = await import("./apps");

function serveInOrder(...responses: unknown[]): void {
  tenantRequest.mockReset();
  for (const response of responses) tenantRequest.mockResolvedValueOnce(response);
}

function sentBodies(): unknown[] {
  return tenantRequest.mock.calls.map((call) => (call[1] as { body?: unknown }).body);
}

/** What the last `drive` wrote to stderr, one entry per `console.error` call. */
let stderrLines: string[] = [];

/** Drive the real command tree; returns the exit status the run left. */
async function drive(argv: readonly string[]): Promise<number | undefined> {
  const realLog = console.log;
  const realError = console.error;
  stderrLines = [];
  console.log = (): void => {};
  console.error = (...args: unknown[]): void => {
    stderrLines.push(args.map(String).join(" "));
  };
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

describe("apps update — a bigger size asks for its price", () => {
  // Red if `--confirm-price` is not declared or `buildAppUpdateBody` drops it.
  it("sends confirmPrice: true when --confirm-price is passed", async () => {
    serveInOrder(UPDATED);
    await drive(["apps", "update", APP_ID, "--resource-quotas", QUOTAS, "--confirm-price"]);
    expect(sentBodies()).toEqual([{ resourceQuotas: JSON.parse(QUOTAS), confirmPrice: true }]);
  });

  // Red if the price question is read as success (exit 0) with nobody to ask.
  it("exits non-zero when the price is asked and nobody can answer", async () => {
    serveInOrder(QUESTION);
    const status = await drive(["apps", "update", APP_ID, "--resource-quotas", QUOTAS]);
    expect(status).not.toBe(0);
    expect(status).toBeDefined();
  });

  // Red if the flow re-sends confirmed without anybody having said yes.
  it("never re-sends confirmed on its own", async () => {
    serveInOrder(QUESTION, UPDATED);
    await drive(["apps", "update", APP_ID, "--resource-quotas", QUOTAS]);
    expect(sentBodies()).toEqual([{ resourceQuotas: JSON.parse(QUOTAS) }]);
  });

  // Red if an absent `spendCeiling` is read as present: a backend older than the
  // ceiling omits the field, and `.monthly` off undefined throws mid-question. The
  // throw would still exit non-zero through the command's error handler, so the arm
  // reads the price lines, which only the price question prints.
  it("prints the price for a backend that sends no spendCeiling at all", async () => {
    const quote: Record<string, unknown> = { ...QUESTION_QUOTE };
    delete quote.spendCeiling;
    serveInOrder({ ...QUESTION, quote });
    await drive(["apps", "update", APP_ID, "--resource-quotas", QUOTAS]);
    expect(stderrLines.join("\n")).toContain("Change:");
  });

  // Red if the exact change is rounded on its own: 2.1836 reads 2.18 beside 8.40 and 10.59.
  it("prints a change that is the difference of the two prices shown", async () => {
    const quote = {
      ...QUESTION_QUOTE,
      current: size(512, 84_044),
      proposed: size(1024, 105_880),
      monthlyChange: usd(21_836)
    };
    serveInOrder({ ...QUESTION, quote });
    await drive(["apps", "update", APP_ID, "--resource-quotas", QUOTAS]);
    const printed = stderrLines.join("\n").match(/(?:Now|New size|Change): +USD \d+\.\d{2}/g);
    expect(printed?.map((line) => line.replace(/: +/, ": "))).toEqual([
      "Now: USD 8.40",
      "New size: USD 10.59",
      "Change: USD 2.19"
    ]);
  });

  // Red if only one end of a range is shown: the operator would agree to a price
  // without seeing the most it can cost, or think the most is what it always costs.
  it("names both ends of a size that follows its load", async () => {
    const proposed = {
      ...size(512, 1_200_000),
      resourceQuotas: { cpuMhz: 4000, memoryMiB: 512, minInstances: 1, maxInstances: 10 },
      monthlyAtMinInstances: usd(120_000)
    };
    serveInOrder({ ...QUESTION, quote: { ...QUESTION_QUOTE, proposed } });
    await drive(["apps", "update", APP_ID, "--resource-quotas", QUOTAS]);
    const printed = stderrLines.join("\n");
    expect(printed).toContain("USD 12.00 to USD 120.00 a month (1 to 10 copies");
    expect(printed).toContain("USD 108.00 a month at most");
    // The size it runs at now is a fixed count, so it keeps one price.
    expect(printed).toMatch(/Now: +USD 12\.00 a month\n/);
  });

  // The server's own sentence, which already says nothing was changed.
  const SERVER_MESSAGE =
    "This size raises the app's monthly estimate. Nothing was changed: confirm the new price to apply it.";

  // Red if the heading repeats what the server's message already says.
  it("says nothing was changed once", async () => {
    serveInOrder({ ...QUESTION, message: SERVER_MESSAGE });
    await drive(["apps", "update", APP_ID, "--resource-quotas", QUOTAS]);
    const printed = stderrLines.join("\n");
    expect(printed).toContain(SERVER_MESSAGE);
    expect(printed.match(/nothing was changed/gi)).toHaveLength(1);
  });

  // Red if the first figure keeps its own indent under the hint's: it would sit
  // two columns right of the lines below it.
  it("lines up the first figure with the others", async () => {
    serveInOrder({ ...QUESTION, message: SERVER_MESSAGE });
    await drive(["apps", "update", APP_ID, "--resource-quotas", QUOTAS]);
    // Colour is off without a terminal; stripped anyway so a TTY run reads the same.
    const figures = stripVTControlCharacters(stderrLines.join("\n"))
      .split("\n")
      .filter((line) => /^\s*(Now|New size|Change):/.test(line));
    expect(figures.map((line) => line.match(/^\s*/)?.[0].length)).toEqual([2, 2, 2]);
  });

  // Red if the answer's status is ignored and `.app` is read off any answer.
  it("exits clean on an updated answer", async () => {
    serveInOrder(UPDATED);
    const status = await drive(["apps", "update", APP_ID, "--display-name", "Portal"]);
    expect(status ?? 0).toBe(0);
  });
});

describe("the re-run hint repeats the change as typed", () => {
  // Red if a value is not shell-quoted: the JSON object would not survive a paste.
  it("quotes every value and appends --confirm-price", () => {
    expect(buildAppUpdateRerun(APP_ID, { resourceQuotas: QUOTAS, displayName: "it's" })).toBe(
      `nexus apps update ${APP_ID} --display-name 'it'\\''s' --resource-quotas '${QUOTAS}' --confirm-price`
    );
  });
});

describe("formatVibeMoney", () => {
  it("prints ten-thousandths as two decimals", () => {
    expect(formatVibeMoney(usd(1_023_400))).toBe("USD 102.34");
  });

  it("keeps the sign of a change that costs less", () => {
    expect(formatVibeMoney(usd(-125_000))).toBe("USD -12.50");
  });
});
