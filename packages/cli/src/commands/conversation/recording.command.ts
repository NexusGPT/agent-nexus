import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printRecord } from "../../output";
import { CALL_RECORDING_GET_CONTRACT } from "../conversation.contract.generated";

/**
 * `nexus conversation recording <call-sid>` — `GET /calls/:callSid/recording`,
 * a short-lived download URL for one call's recording. Checked against
 * `V1CallsController` and `ResolveCallRecordingDownloadUseCase`.
 */
export function registerConversationRecordingCommand(
  conversation: Command,
  program: Command
): void {
  const recording = conversation
    .command("recording")
    .description("Get a short-lived download URL for a call's recording")
    .argument("<call-sid>", "Call id — the call.ended event's call.callSid")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus conversation recording CA0123456789abcdef0123456789abcdef
  $ nexus conversation recording CA0123456789abcdef0123456789abcdef --json

Notes:
  THE ID IS A CALL'S, NOT A CONVERSATION'S. It is the call.callSid that the
  call.ended and call.recording_available platform events carry (their
  recording.url is this same route). A phone call's id is Twilio's CA followed
  by 32 hex characters; a browser or API voice session's is a UUID.
  "nexus conversation live-calls" lists the calls still in progress; no command
  lists ended ones, so for those the id comes from that event payload.

  THE URL WORKS FOR FIVE MINUTES. Fetch it directly, WITHOUT your Nexus API key
  or any Nexus header, before expiresAt; after that, run this again for a fresh
  one rather than storing the URL. It is a bearer link to the audio — anyone
  holding it can download the recording until it expires.

  ONE 404 FOR EVERY REFUSAL: an unknown call, another organization's call and a
  call that has no stored recording all answer identically, so a 404 does not
  say the call never happened.

  Under --json: {url, expiresAt}. Needs conversations:read.`
    )
    .action(async (callSid: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const download = await client.conversations.getCallRecording(callSid);
        printRecord(download, [
          { key: "url", label: "URL" },
          { key: "expiresAt", label: "Expires" }
        ]);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists and after the hand-written prose.
  bindCommand(recording, CALL_RECORDING_GET_CONTRACT);
}
