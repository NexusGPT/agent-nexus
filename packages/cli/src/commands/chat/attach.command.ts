import path from "node:path";

import type { ChatAttachmentUpload, ChatSession } from "@agent-nexus/sdk";
import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError, invalidInput, reportFailure } from "../../errors";
import { color, isJsonMode, printEnvelope, printTable } from "../../output";
import { readUploadBuffer, resolveUploadPath } from "../../util/upload-file";
import { CHAT_UPLOAD_ATTACHMENTS_CONTRACT } from "../chat.contract.generated";
import { CHAT_ATTACH_HELP } from "./attach.help";
import { ATTACHABLE_EXTENSIONS, attachmentMediaType } from "./attachment-media-type";

/** The route's bounds — `KNOWLEDGE_UPLOAD_MAX_FILES` and the 50 MB request cap on the backend. */
const MAX_FILES = 10;
const MAX_REQUEST_BYTES = 50 * 1024 * 1024;

interface AttachOptions {
  sessionToken?: string;
  chatId?: string;
  externalUserId?: string;
  identityHash?: string;
}

/**
 * Every file, read, typed and bounded BEFORE anything is sent — a bad path, an
 * eleventh file, a type the route refuses or a request over the cap is refused
 * here rather than after a session was minted for an upload the server would
 * refuse. Each part carries its media type: an untyped part travels as
 * `application/octet-stream`, which the route's allow-list refuses
 * (`./attachment-media-type`).
 */
function readAttachments(files: readonly string[]): ChatAttachmentUpload[] {
  if (files.length > MAX_FILES) {
    throw invalidInput(
      `${String(files.length)} files given; one request takes at most ${String(MAX_FILES)}.`,
      "Attach them across several calls — every id works on any conversation of this organization."
    );
  }
  const uploads = files.map((file) => {
    const fileName = path.basename(resolveUploadPath(file));
    const type = attachmentMediaType(fileName);
    if (type === undefined) {
      throw invalidInput(
        `${fileName}: the chat attachment route stores none of this file's type.`,
        `Attach a file ending in one of: ${ATTACHABLE_EXTENSIONS.join(" ")}.`
      );
    }
    return { buffer: readUploadBuffer(file), fileName, type };
  });
  const total = uploads.reduce((sum, { buffer }) => sum + buffer.length, 0);
  if (total > MAX_REQUEST_BYTES) {
    throw invalidInput(
      `The files total ${(total / 1024 / 1024).toFixed(1)} MB; one request takes at most 50 MB.`,
      "Attach them across several calls."
    );
  }
  return uploads.map(({ buffer, fileName, type }) => ({
    file: new Blob([new Uint8Array(buffer)], { type }),
    fileName
  }));
}

/** `nexus chat attach` — store files for a conversation, and print the ids `chat send` spends. */
export function registerChatAttachCommand(chat: Command, program: Command): void {
  const attach = chat
    .command("attach")
    .description("Upload files for a chat, and print the ids `chat send --knowledge-id` takes")
    .argument("<deployment-id>", "Deployment ID (must be an EMBED or API channel)")
    .argument("<file...>", "Up to 10 files")
    .option("--session-token <token>", "Upload with an EXISTING session token instead of minting")
    .option("--chat-id <uuid>", "Mint onto an existing conversation (used when minting)")
    .option("--external-user-id <id>", "Your own id for this visitor (used when minting)")
    .option("--identity-hash <hex>", "Identity verification hash (used when minting)")
    .addHelpText("after", CHAT_ATTACH_HELP)
    .action(async (deploymentId: string, files: string[], opts: AttachOptions) => {
      try {
        const uploads = readAttachments(files);
        const client = createClient(program.optsWithGlobals());
        // A supplied token names a session this command did not mint, so its
        // conversation is labelled rather than invented — as `chat send` does.
        const session: Pick<ChatSession, "token" | "chatId"> =
          typeof opts.sessionToken === "string"
            ? { token: opts.sessionToken, chatId: "(supplied)" }
            : await client.chat.createSession(deploymentId, {
                chatId: opts.chatId,
                externalUserId: opts.externalUserId,
                identityHash: opts.identityHash
              });
        const result = await client.chat.uploadAttachments(deploymentId, uploads, {
          token: session.token
        });
        const nothingStored = result.summary.total > 0 && result.summary.succeeded === 0;

        // 🚨 UNDER --json A FAILURE IS THE ERROR DOCUMENT AND NOTHING ELSE: one
        // document on stdout, never the payload followed by a diverted refusal.
        if (!nothingStored || !isJsonMode()) {
          printEnvelope({ chatId: session.chatId, ...result }, () => {
            printTable(
              result.attachments.map((row) => ({
                name: row.name,
                status: row.status,
                id: row.status === "DONE" ? row.id : "",
                error: row.status === "ERROR" ? `${row.error.code}: ${row.error.message}` : ""
              })),
              [
                { key: "name", label: "Name" },
                { key: "status", label: "Status" },
                { key: "id", label: "ID" },
                { key: "error", label: "Error" }
              ]
            );
            console.log(color.dim(`Chat: ${session.chatId}`));
          });
        }
        if (nothingStored) {
          process.exitCode = reportFailure(
            "remote-error",
            `None of the ${String(result.summary.total)} file(s) was stored.`,
            "Each row names its own error code. Run without --json to read them."
          );
        }
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists and after the hand-written prose.
  bindCommand(attach, CHAT_UPLOAD_ATTACHMENTS_CONTRACT);
}
