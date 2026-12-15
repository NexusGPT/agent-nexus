import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand, enumOption } from "../../contract-binding";
import { handleError } from "../../errors";
import { emitDocument, isJsonMode, printTable } from "../../output";
import { VOICE_LIST__PARAMS_PROVIDER, VOICE_LIST_CONTRACT } from "../deployment.contract.generated";
import { VOICES_NOTES } from "./copy/voices-notes";

/**
 * `nexus deployment voices` — `GET /voices`, the voices one realtime voice model speaks
 * in. Checked against `V1VoicesController` and `FindModelVoicesUseCase`: it is the same
 * list a call's voice override is validated against.
 */
export function registerDeploymentVoicesCommand(deployment: Command, program: Command): void {
  const voices = deployment
    .command("voices")
    .description("List the voices a voice model speaks in")
    .addOption(
      enumOption(
        "--provider <provider>",
        "Voice engine",
        VOICE_LIST__PARAMS_PROVIDER
      ).makeOptionMandatory()
    )
    .requiredOption("--model <model>", "The model's id, e.g. gpt-live-1.1")
    .option("--search <query>", "Match the id, name, description, language or accent")
    .option("--language <code>", "BCP-47 prefix, e.g. fr or nl-BE")
    .option("--page <number>", "Page number (default 1)", parseInt)
    .option("--limit <number>", "Voices per page — 1-100, default 50", parseInt)
    .addHelpText("after", VOICES_NOTES)
    .action(async (opts) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result = await client.v1.voices.voiceList({
          provider: opts.provider,
          model: opts.model,
          search: opts.search,
          language: opts.language,
          page: opts.page,
          limit: opts.limit
        });
        if (isJsonMode()) {
          emitDocument(result);
        } else {
          printTable(result.voices, [
            { key: "id", label: "VOICE ID", width: 28 },
            { key: "name", label: "NAME", width: 20 },
            {
              key: "language",
              label: "LANGUAGE",
              width: 10,
              format: (v) => (v === null || v === undefined ? "any" : String(v))
            },
            { key: "gender", label: "GENDER", width: 8 },
            { key: "preview", label: "PREVIEW", width: 11 }
          ]);
          process.stderr.write(
            `${result.voices.length} of ${result.total} voice(s) for ${result.model}` +
              `${result.hasMore ? " — more with --page" : ""}\n`
          );
        }
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists and after the hand-written prose.
  bindCommand(voices, VOICE_LIST_CONTRACT);
}
