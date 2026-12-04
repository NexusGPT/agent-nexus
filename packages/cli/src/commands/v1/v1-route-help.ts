import { takesChatSessionToken } from "./chat-session-credential";
import type { V1RouteCommand } from "./route-command";

/**
 * The Examples and Notes a `nexus v1` leaf renders below its options.
 *
 * The example is generated with the tables (`scripts/v1-commands/route-model.ts`):
 * every positional and every REQUIRED input, each value sampled from the route's
 * own schema, so it parses and its ids satisfy the contract. The notes say only
 * what is true of every generated leaf of this shape — nothing a route's own
 * behaviour could contradict.
 */
export function v1RouteHelp(entry: V1RouteCommand, confirms: boolean): string {
  // ONE example per leaf, deliberately: `help-truth` parses every example against
  // a fresh tree, and 500 generated leaves are as many as the rest of the CLI.
  // `--yes` and `--output` are stated in the notes instead.
  const examples = [`  $ ${entry.example}`];

  const notes = [
    `  Contract route ${entry.route}. Sends the request`,
    `  client.v1.${entry.sdkResource}.${entry.sdkMethod}() sends; the server validates it.`
  ];
  if (entry.result === "raw") {
    notes.push(
      "  Answers raw bytes: streamed to stdout, or written to --output. Under --json",
      "  it needs --output, and prints { output, bytes, contentType }."
    );
  } else {
    notes.push("  Output is the JSON the route answers, as { data, meta? }.");
  }
  if (entry.body !== null) {
    notes.push("  --body takes JSON, a .json file path, or '-' for stdin.");
  }
  if (entry.upload !== null) {
    notes.push(
      `  --file is sent as multipart under "${entry.upload.field}"; --body keys ride beside it as text parts.`
    );
  }
  if (takesChatSessionToken(entry)) {
    notes.push(
      "  TAKES A CHAT-SESSION TOKEN, NOT YOUR API KEY. Set NEXUS_CHAT_SESSION_TOKEN;",
      "  without it this refuses before sending anything."
    );
  }
  if (confirms) {
    notes.push(
      "  --yes IS REQUIRED IN A SCRIPT. With no terminal to answer on, this REFUSES",
      "  and exits non-zero rather than acting."
    );
  }
  return `\nExamples:\n${examples.join("\n")}\n\nNotes:\n${notes.join("\n")}`;
}
