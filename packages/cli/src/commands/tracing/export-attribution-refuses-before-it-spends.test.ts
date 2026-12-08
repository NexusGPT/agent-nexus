import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { Command } from "commander";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setJsonMode } from "../../output";

/**
 * `tracing export-attribution --json` WITHOUT `--output` IS REFUSED BEFORE THE
 * REQUEST LEAVES.
 *
 * The route draws on a 5-a-minute organization budget it shares with `tracing
 * export-bulk`. The refusal used to fire inside `writeRawResponse`, AFTER the
 * response was in hand, so a forgotten `--output` spent a slot and could 429 the
 * next real export. These cases drive the real registrar and assert on the
 * client call that did or did not happen.
 *
 * 🚨 "the export was NOT called" is also what a broken harness or a registrar
 * that threw produce, so the refusal is pinned by two arms in two `it` blocks —
 * nothing was sent, AND the refusal is the one that names `--output` — and the
 * CONTROL proves this harness can see the call at all. One arm per block,
 * because a failing assertion aborts the rest of its own block.
 */

const { tracingAnalyticsExport } = vi.hoisted(() => ({ tracingAnalyticsExport: vi.fn() }));

vi.mock("../../client", () => ({
  createClient: () => ({ v1: { tracing: { tracingAnalyticsExport } } })
}));

import { registerTracingExportAttributionCommand } from "./export-attribution.command";

async function run(argv: string[]): Promise<void> {
  const program = new Command();
  program.name("nexus").exitOverride();
  const tracing = program.command("tracing");
  registerTracingExportAttributionCommand(tracing, program);
  await program.parseAsync(["node", "nexus", "tracing", "export-attribution", ...argv]);
}

/** Every line `console.log` printed while `argv` ran — the `--json` documents. */
async function stdoutOf(argv: string[]): Promise<string> {
  const chunks: string[] = [];
  const log = console.log;
  console.log = (...args: unknown[]) => void chunks.push(args.map(String).join(" "));
  try {
    await run(argv);
  } finally {
    console.log = log;
  }
  return chunks.join("\n");
}

describe("tracing export-attribution refuses --json without --output before it spends a call", () => {
  const exitCodeWas = process.exitCode;
  let dir = "";

  beforeEach(() => {
    tracingAnalyticsExport.mockReset();
    tracingAnalyticsExport.mockResolvedValue(new Response("traceId\n", { status: 200 }));
    process.exitCode = undefined;
    dir = mkdtempSync(join(tmpdir(), "export-attribution-"));
    setJsonMode(true);
  });

  afterEach(() => {
    setJsonMode(false);
    process.exitCode = exitCodeWas;
    rmSync(dir, { recursive: true, force: true });
  });

  // CONTROL — with --output the export IS called and the file IS written, so the
  // two refusal arms below are not satisfied by a harness that reaches nothing.
  it("CONTROL: with --output the export is called and the bytes reach the file", async () => {
    const file = join(dir, "out.csv");
    await stdoutOf(["--output", file]);
    expect(tracingAnalyticsExport).toHaveBeenCalledTimes(1);
    expect(readFileSync(file, "utf8")).toBe("traceId\n");
  });

  // Moving the refusal back after the request reds this arm.
  it("sends no request when --output is missing under --json", async () => {
    await stdoutOf([]);
    expect(tracingAnalyticsExport).not.toHaveBeenCalled();
  });

  // Deleting the refusal entirely reds this arm: the command then writes the
  // bytes to stdout and exits 0 with no error document.
  it("answers with the refusal that names --output, and a non-zero exit", async () => {
    const out = await stdoutOf([]);
    expect(out).toContain("--output");
    expect(process.exitCode ?? 0).not.toBe(0);
  });
});
