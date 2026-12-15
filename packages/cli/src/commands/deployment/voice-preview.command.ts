import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand, enumOption } from "../../contract-binding";
import { handleError } from "../../errors";
import {
  VOICE_PREVIEW__BODY_PROVIDER,
  VOICE_PREVIEW_CONTRACT
} from "../deployment.contract.generated";
import { refuseRawWithoutOutputUnderJson, writeRawResponse } from "../v1/write-raw-response";

/**
 * `nexus deployment voice-preview` — `POST /voices/preview`, a short spoken sample of
 * one voice as raw audio. Checked against `V1VoicesController`.
 */
export function registerDeploymentVoicePreviewCommand(deployment: Command, program: Command): void {
  const preview = deployment
    .command("voice-preview")
    .description("Play a short spoken sample of one voice")
    .addOption(
      enumOption(
        "--provider <provider>",
        "Voice engine",
        VOICE_PREVIEW__BODY_PROVIDER
      ).makeOptionMandatory()
    )
    .requiredOption("--model <model>", "The model's id, e.g. gpt-live-1.1")
    .requiredOption("--voice-id <id>", 'A voice id from "nexus deployment voices"')
    .option("--output <file>", "Write the audio to this file instead of stdout")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus deployment voice-preview --provider gpt-live --model gpt-live-1.1 --voice-id brise --output brise.mp3
  $ nexus deployment voice-preview --provider gemini --model models/gemini-3.8-live --voice-id Kore > kore.wav

Notes:
  THE ANSWER IS AUDIO, NOT JSON: audio/mpeg for OpenAI and GPT-Live voices,
  audio/wav for Gemini. Without --output it streams to stdout, so redirect it.
  Under --json, --output is required and the JSON document names the file,
  its size and its content type.

  A 400 MEANS THE MODEL DOES NOT OFFER THAT VOICE — the same refusal a call's
  voice override gets. A 404 means the voice is offered but has no sample yet;
  its entry in "nexus deployment voices" reads preview unavailable.

  Needs deployments:read.`
    )
    .action(async (opts) => {
      try {
        refuseRawWithoutOutputUnderJson(opts.output);
        const client = createClient(program.optsWithGlobals());
        const response = await client.v1.voices.voicePreview({
          provider: opts.provider,
          model: opts.model,
          voiceId: opts.voiceId
        });
        await writeRawResponse(response, opts.output);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists and after the hand-written prose.
  bindCommand(preview, VOICE_PREVIEW_CONTRACT);
}
