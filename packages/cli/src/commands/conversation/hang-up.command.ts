import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printRecord } from "../../output";
import { CALL_HANG_UP_CONTRACT } from "../conversation.contract.generated";

/**
 * `nexus conversation hang-up <call-sid>` — `POST /calls/:callSid/hang-up`, ending one
 * voice call in progress. Checked against `V1CallsController` and `HangUpLiveCallUseCase`.
 */
export function registerConversationHangUpCommand(conversation: Command, program: Command): void {
  const hangUp = conversation
    .command("hang-up")
    .description("Hang up a voice call that is in progress")
    .argument("<call-sid>", "Call id — a call's callSid, not a conversation id")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus conversation hang-up CA0123456789abcdef0123456789abcdef
  $ nexus conversation hang-up CA0123456789abcdef0123456789abcdef --json

Notes:
  THE CALLER IS CUT OFF, on one call with no prompt and no --yes.

  THE ID IS A CALL'S, NOT A CONVERSATION'S. A phone call's id is Twilio's CA
  followed by 32 hex characters; a browser or API voice session's is a UUID.

  SUCCESS MEANS THE CALL IS OVER. relay says whether the server holding the
  call confirmed ending it, and phoneLeg what the phone network did with a
  phone call: completed, already_ended or failed, or not_applicable on a web
  call. failed beside relay acknowledged is still a call that ended.

  A 503 MEANS NOTHING CONFIRMED IT, so the call may still be running. Run it
  again.

  A 404 MEANS THERE IS NO SUCH LIVE CALL. An unknown call, another
  organization's call and a web call that had already ended are the same 404.
  A web call that ended only seconds ago can still answer 503; run it again.

  Under --json: {callSid, channel, relay, phoneLeg}. Needs
  voice_sessions:execute.`
    )
    .action(async (callSid: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const hungUp = await client.v1.calls.callHangUp(callSid);
        printRecord(hungUp, [
          { key: "callSid", label: "Call" },
          { key: "channel", label: "Channel" },
          { key: "relay", label: "Relay" },
          { key: "phoneLeg", label: "Phone leg" }
        ]);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists and after the hand-written prose.
  bindCommand(hangUp, CALL_HANG_UP_CONTRACT);
}
