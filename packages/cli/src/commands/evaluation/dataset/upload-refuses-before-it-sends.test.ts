import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { Command } from "commander";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setJsonMode } from "../../../output";

/**
 * `task-eval dataset upload` REFUSES A FILE NAME THE SERVER WILL NOT PARSE
 * BEFORE THE REQUEST LEAVES, and sends every name it will.
 *
 * The server picks its parser from the file's extension — csv, json or jsonl,
 * matched exactly — and refuses any other. These cases drive the real registrar
 * and assert on the SDK call that did or did not happen; one arm per block,
 * because a failing assertion aborts the rest of its own block, and the CONTROL
 * proves the harness sees the call.
 */

const { uploadDataset } = vi.hoisted(() => ({ uploadDataset: vi.fn() }));

vi.mock("../../../client", () => ({
  createClient: () => ({ evaluations: { uploadDataset } })
}));

import { registerEvaluationDatasetUploadCommand } from "./upload.command";

const TASK_ID = "11111111-1111-4111-8111-111111111111";
const SESSION_ID = "22222222-2222-4222-8222-222222222222";

/**
 * Run the real leaf over one file and return every `console.log` line — the
 * `--json` documents.
 *
 * `--yes` ON EVERY RUN, because the upload REPLACES the session's rows and so
 * confirms FIRST: without it, a non-terminal run is refused at the question and
 * every refusal arm below would pass for that reason rather than its own. The
 * no-`--yes` refusal is driven by `destructive-confirmation.driven.test.ts`.
 */
async function stdoutOf(file: string): Promise<string> {
  const program = new Command();
  program.name("nexus").exitOverride();
  registerEvaluationDatasetUploadCommand(program.command("dataset"), program);
  const chunks: string[] = [];
  const log = console.log;
  console.log = (...args: unknown[]) => void chunks.push(args.map(String).join(" "));
  try {
    await program.parseAsync([
      "node",
      "nexus",
      "dataset",
      "upload",
      TASK_ID,
      SESSION_ID,
      file,
      "--yes"
    ]);
  } finally {
    console.log = log;
  }
  return chunks.join("\n");
}

describe("task-eval dataset upload refuses an unparsable file name before it sends", () => {
  const exitCodeWas = process.exitCode;
  let dir = "";

  beforeEach(() => {
    uploadDataset.mockReset();
    uploadDataset.mockResolvedValue({ rowCount: 1, columns: ["input"], format: "json" });
    process.exitCode = undefined;
    dir = mkdtempSync(join(tmpdir(), "dataset-upload-"));
    setJsonMode(true);
  });

  afterEach(() => {
    setJsonMode(false);
    process.exitCode = exitCodeWas;
    rmSync(dir, { recursive: true, force: true });
  });

  /** A file of JSON content under `name`, in this case's own directory. */
  const jsonFileNamed = (name: string): string => {
    const file = join(dir, name);
    writeFileSync(file, '[{"input":"hi"}]');
    return file;
  };

  // CONTROL — a .json name IS uploaded, under that exact name, so the refusal
  // arms below are not satisfied by a harness that reaches nothing.
  it("CONTROL: a .json file is uploaded under its own name", async () => {
    await stdoutOf(jsonFileNamed("cases.json"));
    expect(uploadDataset).toHaveBeenCalledWith(TASK_ID, SESSION_ID, expect.any(Blob), "cases.json");
  });

  // Re-adding a refusal for `.jsonl` (the server now parses JSON Lines) reds this.
  it("uploads a .jsonl file under its own name", async () => {
    await stdoutOf(jsonFileNamed("cases.jsonl"));
    expect(uploadDataset).toHaveBeenCalledWith(
      TASK_ID,
      SESSION_ID,
      expect.any(Blob),
      "cases.jsonl"
    );
  });

  // Deleting `assertParsableName`, or moving it after the request, reds this:
  // the server would refuse the name only after the bytes were sent.
  it("sends no request for a .txt name", async () => {
    await stdoutOf(jsonFileNamed("cases.txt"));
    expect(uploadDataset).not.toHaveBeenCalled();
  });

  // A refusal that stopped listing the parsable extensions reds this.
  it("names every parsable extension in the refusal, with a non-zero exit", async () => {
    const out = await stdoutOf(jsonFileNamed("cases.txt"));
    expect(out).toContain(".csv, .json, .jsonl");
    expect(process.exitCode ?? 0).not.toBe(0);
  });

  // A case-insensitive extension match reds this arm: the server matches the
  // extension exactly and refuses `JSON`.
  it("sends no request for an upper-case .JSON name", async () => {
    await stdoutOf(jsonFileNamed("cases.JSON"));
    expect(uploadDataset).not.toHaveBeenCalled();
  });

  // A path that does not exist is refused by the shared upload guard, before
  // any client call — never as a raw ENOENT after one.
  it("sends no request for a path that does not exist", async () => {
    await stdoutOf(join(dir, "missing.json"));
    expect(uploadDataset).not.toHaveBeenCalled();
  });
});
