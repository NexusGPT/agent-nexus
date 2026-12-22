import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand, enumOption } from "../../contract-binding";
import { handleError } from "../../errors";
import { printSuccess } from "../../output";
import { confirmable, confirmDestructive } from "../../util/confirm";
import {
  CUSTOM_MODEL_REPLACE_AND_DELETE__BODY_REPLACEMENT_MODEL_CONFIG_MODEL_PROVIDER,
  CUSTOM_MODEL_REPLACE_AND_DELETE_CONTRACT
} from "../custom-model.contract.generated";

/**
 * Why the replacement's provider tuning has no flag: its valid values depend on
 * the replacement model's thinking dialect, which a flag's --choices() cannot
 * bound, and the command takes no --body. Left unset, the moved resources run on
 * the replacement model's own defaults.
 */
const TUNING_IS_NOT_A_FLAG =
  "Not settable from this command: the moved resources run on the replacement model's " +
  "default tuning. Valid values depend on the model's thinking dialect, which a flag's " +
  "--choices() cannot bound; the SDK's customModels.replaceAndDelete takes it";

/** `nexus custom-model replace-and-delete` */
export function registerCustomModelReplaceAndDeleteCommand(
  customModel: Command,
  program: Command
): void {
  const replace = customModel
    .command("replace-and-delete")
    .description("Move everything on a custom model to another model, then delete it")
    .argument("<id>", "Custom model ID")
    .requiredOption("--model-name <name>", "Replacement model name (e.g. gpt-4o)")
    .addOption(
      enumOption(
        "--model-provider <provider>",
        "Replacement model provider",
        CUSTOM_MODEL_REPLACE_AND_DELETE__BODY_REPLACEMENT_MODEL_CONFIG_MODEL_PROVIDER
      ).makeOptionMandatory()
    )
    .option(
      "--custom-model-id <id>",
      "Move them to another custom model instead — the name and provider are its fallback"
    )
    .addHelpText(
      "after",
      `
Examples:
  $ nexus custom-model replace-and-delete 11111111-1111-4111-8111-111111111111 \\
      --model-name gpt-4o --model-provider OPEN_AI --yes

Notes:
  Every agent, AI task and agent task on the custom model is moved to the
  replacement, then the model is deleted. "custom-model references" shows what
  will move. IT PROMPTS, AND OFF A TERMINAL THAT PROMPT IS A REFUSAL: pass --yes
  in CI or in a pipe.`
    )
    .action(async (id: string, opts) => {
      try {
        if (
          !(await confirmDestructive(
            `Move everything on custom model ${id} to ${opts.modelName} and delete it?`,
            opts
          ))
        )
          return;
        const client = createClient(program.optsWithGlobals());
        await client.customModels.replaceAndDelete(id, {
          replacementModelConfig: {
            modelName: opts.modelName,
            modelProvider: opts.modelProvider,
            ...(opts.customModelId !== undefined && { customModelId: opts.customModelId })
          }
        });
        printSuccess("Custom model replaced and deleted.", { id });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  confirmable(replace);
  // Bound LAST, after every option exists — see `bindCommand`.
  bindCommand(replace, CUSTOM_MODEL_REPLACE_AND_DELETE_CONTRACT, {
    // The routing pair has flags; the provider TUNING does not, as on `task execute`.
    "Body.replacementModelConfig.reasoningLevel": TUNING_IS_NOT_A_FLAG,
    "Body.replacementModelConfig.thinkingDisplay": TUNING_IS_NOT_A_FLAG
  });
}
