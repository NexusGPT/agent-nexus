import type { V1 } from "@agent-nexus/sdk";
import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printRecord } from "../../output";
import { asRequestBody, mergeBodyWithFlags } from "../../util/body.fields";
import { resolveInputJson } from "../../util/body.input-json";
import { confirmable, confirmDestructive } from "../../util/confirm";
import { CALL_CREATE_CONTRACT } from "../conversation.contract.generated";
import { CALL_NOTES } from "./copy/call-notes";

const OVERRIDES_ARE_JSON_ONLY =
  "set inside --overrides, a JSON object, rather than as a flag of its own";

/**
 * `nexus conversation call` — `POST /calls`, dialling one number from a phone
 * deployment, optionally with per-call overrides. Checked against `V1CallsController`
 * and `InitiateOutboundCallUseCase`. It rings a real phone and is billed, so it goes
 * through the shared confirmation.
 */
export function registerConversationCallCommand(conversation: Command, program: Command): void {
  const call = confirmable(conversation.command("call"))
    .description("Place an outbound phone call — THIS RINGS A REAL PHONE and is billed")
    .requiredOption("--deployment-id <id>", "A phone (TWILIO_VOICE) deployment (UUID)")
    .requiredOption("--to-phone-number <number>", "The number to call, in E.164 (+32471234567)")
    .option(
      "--overrides <json-or-file>",
      "What this call runs on instead of the deployment's settings: inline JSON, a file, or - for stdin"
    )
    .option("--notes <text>", "Notes the agent can read during the call as {{sendNotes}}")
    .addHelpText("after", CALL_NOTES)
    .action(async (opts) => {
      try {
        const overrides = await resolveInputJson(opts.overrides, "--overrides");
        if (
          !(await confirmDestructive(
            `Call ${opts.toPhoneNumber} from deployment ${opts.deploymentId}? A real phone rings and the call is billed.`,
            opts
          ))
        ) {
          return;
        }
        const client = createClient(program.optsWithGlobals());
        // `--overrides` is operator JSON the server validates against the contract
        // before dialling; `asRequestBody` is the one sanctioned seam for it.
        const body = mergeBodyWithFlags(undefined, {
          deploymentId: opts.deploymentId,
          toPhoneNumber: opts.toPhoneNumber,
          overrides,
          notes: opts.notes
        });
        const placed = await client.v1.calls.callCreate(asRequestBody<V1.CallCreateBody>(body));
        printRecord(placed, [
          { key: "callSid", label: "Call" },
          { key: "sessionId", label: "Session" }
        ]);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists and after the hand-written prose.
  bindCommand(call, CALL_CREATE_CONTRACT, {
    "Body.overrides.prompt.mode": OVERRIDES_ARE_JSON_ONLY,
    "Body.overrides.voicemail.action": OVERRIDES_ARE_JSON_ONLY
  });
}
