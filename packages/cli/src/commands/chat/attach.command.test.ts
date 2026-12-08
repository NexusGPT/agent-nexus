import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { ChatAttachmentUpload } from "@agent-nexus/sdk";
import { Command } from "commander";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setJsonMode } from "../../output";

/**
 * `nexus chat attach` — refusals land BEFORE a session is minted, and the exit
 * code follows the per-file outcome the route reports.
 *
 * A bad path, an eleventh file or a type the route does not store is refused
 * before `createSession`, because a mint with no `--chat-id` opens a
 * conversation for an upload the server would refuse. And partial success is
 * the route's ORDINARY case, so the command fails only when NO file stored.
 * Every case drives the real registrar with only the SDK client replaced; one
 * arm per block, and the CONTROL proves the harness sees both hops.
 */

const { createSession, uploadAttachments } = vi.hoisted(() => ({
  createSession: vi.fn(),
  uploadAttachments:
    vi.fn<
      (id: string, files: readonly ChatAttachmentUpload[], auth: { token: string }) => unknown
    >()
}));

vi.mock("../../client", () => ({
  createClient: () => ({ chat: { createSession, uploadAttachments } })
}));

import { registerChatAttachCommand } from "./attach.command";

const DEPLOYMENT_ID = "44444444-4444-4444-8444-444444444444";
const SESSION = {
  token: "tok-must-not-print",
  sessionId: "s-1",
  chatId: "c-1",
  expiresInSeconds: 600
};
const DONE = { id: "k-1", name: "a.txt", status: "DONE" };
const ERROR = { name: "b.txt", status: "ERROR", error: { message: "bad type", code: "TYPE" } };

/** Run the real leaf and return every `console.log` line — the `--json` documents. */
async function stdoutOf(files: string[]): Promise<string> {
  const program = new Command();
  program.name("nexus").exitOverride();
  registerChatAttachCommand(program.command("chat"), program);
  const chunks: string[] = [];
  const log = console.log;
  console.log = (...args: unknown[]) => void chunks.push(args.map(String).join(" "));
  try {
    await program.parseAsync(["node", "nexus", "chat", "attach", DEPLOYMENT_ID, ...files]);
  } finally {
    console.log = log;
  }
  return chunks.join("\n");
}

describe("nexus chat attach", () => {
  const exitCodeWas = process.exitCode;
  let dir = "";
  let file = "";

  beforeEach(() => {
    createSession.mockReset();
    uploadAttachments.mockReset();
    createSession.mockResolvedValue(SESSION);
    uploadAttachments.mockResolvedValue({
      attachments: [DONE],
      summary: { total: 1, succeeded: 1, failed: 0 }
    });
    process.exitCode = undefined;
    dir = mkdtempSync(join(tmpdir(), "chat-attach-"));
    file = join(dir, "a.txt");
    writeFileSync(file, "hello");
    setJsonMode(true);
  });

  afterEach(() => {
    setJsonMode(false);
    process.exitCode = exitCodeWas;
    rmSync(dir, { recursive: true, force: true });
  });

  // CONTROL — a readable file mints a session and uploads with ITS token.
  it("CONTROL: uploads with the token of the session it minted", async () => {
    await stdoutOf([file]);
    expect(uploadAttachments).toHaveBeenCalledWith(DEPLOYMENT_ID, expect.any(Array), {
      token: "tok-must-not-print"
    });
  });

  // Moving `readAttachments` below the mint reds this arm.
  it("mints no session for a path that does not exist", async () => {
    await stdoutOf([join(dir, "missing.pdf")]);
    expect(createSession).not.toHaveBeenCalled();
  });

  // Deleting the file-count bound reds this arm: the mint would go out.
  it("mints no session for an eleventh file", async () => {
    await stdoutOf(Array.from({ length: 11 }, () => file));
    expect(createSession).not.toHaveBeenCalled();
  });

  // Building the part's Blob without `{ type }` reds this arm: the part then
  // travels as application/octet-stream, which the route's allow-list refuses.
  it("declares each part's media type from its extension", async () => {
    const pdf = join(dir, "invoice.pdf");
    writeFileSync(pdf, "%PDF-1.4");
    await stdoutOf([pdf]);
    expect(uploadAttachments.mock.calls[0]?.[1][0]?.file.type).toBe("application/pdf");
  });

  // Deleting the type refusal reds this arm: the mint would go out for a file
  // the route can only answer with an ERROR row.
  it("mints no session for a type the route refuses", async () => {
    const zip = join(dir, "bundle.zip");
    writeFileSync(zip, "PK");
    await stdoutOf([zip]);
    expect(createSession).not.toHaveBeenCalled();
  });

  // Printing the token is what put `chat session` out of a sweep's reach.
  it("never prints the session token", async () => {
    const out = await stdoutOf([file]);
    expect(out).not.toContain("tok-must-not-print");
  });

  // Exiting on `failed > 0` instead reds this arm, over the route's ordinary case.
  it("still exits 0 on a PARTIAL success", async () => {
    uploadAttachments.mockResolvedValue({
      attachments: [DONE, ERROR],
      summary: { total: 2, succeeded: 1, failed: 1 }
    });
    await stdoutOf([file, file]);
    expect(process.exitCode ?? 0).toBe(0);
  });

  // Deleting the `nothingStored` refusal reds this arm.
  it("exits NON-ZERO when no file stored", async () => {
    uploadAttachments.mockResolvedValue({
      attachments: [ERROR],
      summary: { total: 1, succeeded: 0, failed: 1 }
    });
    await stdoutOf([file]);
    expect(process.exitCode ?? 0).not.toBe(0);
  });
});
