import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printTable } from "../../output";
import { CALL_LIVE_LIST_CONTRACT } from "../conversation.contract.generated";

/**
 * `nexus conversation live-calls` — `GET /calls/live`, the organization's voice
 * calls in progress right now. Checked against `V1CallsController` and
 * `ListLiveCallsUseCase`.
 */
export function registerConversationLiveCallsCommand(
  conversation: Command,
  program: Command
): void {
  const liveCalls = conversation
    .command("live-calls")
    .description("List the voice calls in progress right now")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus conversation live-calls
  $ nexus conversation live-calls --json

Notes:
  PHONE AND WEB CALLS, OLDEST FIRST. channel is "phone" for a telephony call and
  "web" for a browser or API voice session. Unpaginated; no call in progress is
  an empty list, not an error.

  IT IS A SNAPSHOT. A call appears and disappears within seconds of connecting
  and ending, so run it again rather than storing the answer.

  conversationId IS null UNTIL THE FIRST TURN IS TRANSCRIBED. The conversation
  is created by that turn, not by the call connecting. Once it is set, read it
  with "nexus conversation get <id>".

  callSid is the id "nexus conversation recording <call-sid>" takes, but a
  recording exists only after the call has ended.

  Needs conversations:read.`
    )
    .action(async () => {
      try {
        const client = createClient(program.optsWithGlobals());
        printTable(await client.v1.calls.callLiveList(), [
          { key: "callSid", label: "CALL ID", width: 36 },
          { key: "channel", label: "CHANNEL", width: 8 },
          { key: "startedAt", label: "STARTED", width: 24 },
          { key: "conversationId", label: "CONVERSATION", width: 36 },
          { key: "deploymentId", label: "DEPLOYMENT", width: 36 }
        ]);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists and after the hand-written prose.
  bindCommand(liveCalls, CALL_LIVE_LIST_CONTRACT);
}
