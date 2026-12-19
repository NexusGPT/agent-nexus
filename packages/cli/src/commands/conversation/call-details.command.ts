import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { emitDocument, isJsonMode, printRecord } from "../../output";
import { CALL_GET_CONTRACT } from "../conversation.contract.generated";
import { CALL_DETAILS_NOTES } from "./copy/call-details-notes";

/**
 * `nexus conversation call-details <call-sid>` — `GET /calls/:callSid`, one call read
 * back: what it ran on, what it was placed with, and how it went. Checked against
 * `V1CallsController` and `FindCallReadBackUseCase`.
 */
export function registerConversationCallDetailsCommand(
  conversation: Command,
  program: Command
): void {
  const details = conversation
    .command("call-details")
    .description("Read one call back: what it ran on, its state, price and transcript")
    .argument("<call-sid>", "Call id — the callSid a placed call or call.ended carries")
    .addHelpText("after", CALL_DETAILS_NOTES)
    .action(async (callSid: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const call = await client.v1.calls.callGet(callSid);
        if (isJsonMode()) {
          emitDocument(call);
        } else {
          printRecord({
            callSid: call.callSid,
            state: call.state,
            direction: call.direction,
            provider: call.served?.provider ?? null,
            model: call.served?.model ?? null,
            voiceId: call.served?.voiceId ?? null,
            language: call.served?.language ?? null,
            durationSeconds: call.durationSeconds,
            priceUsd: call.priceUsd,
            answeredBy: call.answeredBy,
            voicemailOutcome: call.voicemailOutcome,
            conversationId: call.conversationId
          });
          if (call.transcript !== null) process.stdout.write(`\n${call.transcript}\n`);
        }
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists and after the hand-written prose.
  bindCommand(details, CALL_GET_CONTRACT);
}
