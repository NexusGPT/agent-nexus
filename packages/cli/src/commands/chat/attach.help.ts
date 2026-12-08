import { ATTACHABLE_EXTENSIONS } from "./attachment-media-type";

/**
 * The extensions `chat attach` types, wrapped as help lines — read off the table
 * that types them, so the help cannot list an extension the command refuses.
 */
function extensionLines(): string {
  const lines: string[] = [];
  let line = " ";
  for (const ext of ATTACHABLE_EXTENSIONS) {
    if (line.length + ext.length >= 76) {
      lines.push(line);
      line = " ";
    }
    line += ` ${ext}`;
  }
  return [...lines, line].join("\n");
}

/** `nexus chat attach --help`: the prose no contract holds. */
export const CHAT_ATTACH_HELP = `
Examples:
  $ nexus chat attach 44444444-4444-4444-8444-444444444444 ./invoice.pdf
  $ nexus chat attach 44444444-4444-4444-8444-444444444444 a.pdf b.png --chat-id 33333333-3333-4333-8333-333333333333
  $ nexus chat attach 44444444-4444-4444-8444-444444444444 ./invoice.pdf --json

  The round trip with send:
  $ nexus chat attach 44444444-4444-4444-8444-444444444444 ./invoice.pdf
  $ nexus chat send 44444444-4444-4444-8444-444444444444 -m "what is in this?" --knowledge-id <id>

Notes:
  THE ID IS WHAT YOU SEND, AND NO URL COMES BACK. Pass each DONE row's id to
  "chat send --knowledge-id" to attach the file to that turn.
  AN ID IS SCOPED TO THE ORGANIZATION, NOT TO THE CONVERSATION: it can be
  spent on any conversation of this organization, and on no other.
  PARTIAL SUCCESS IS NORMAL. Every file reports its own outcome; an ERROR row
  carries no id and the others still stored. This exits non-zero only when
  NO file stored.
  TWO HOPS, LIKE "chat send". Without --session-token this mints a session
  with your API key and uploads with the TOKEN — and with no --chat-id that
  mint opens a NEW conversation. The token itself is never printed.
  THE DEPLOYMENT'S OWNER CAN SWITCH DOCUMENTS IN CHAT OFF, and then every
  upload is a 403 (DOCUMENTS_IN_CHAT_DISABLED).
  At most 10 files and 50 MB a request, refused here before anything is sent.
  THE TYPE COMES FROM THE EXTENSION, AND ONLY THE ROUTE'S TYPES ARE SENT.
  Any extension but these is refused here before the session is minted:
${extensionLines()}
  --json prints {chatId, attachments, summary}; chatId is "(supplied)" under
  --session-token, which names a conversation this command did not mint.`;
