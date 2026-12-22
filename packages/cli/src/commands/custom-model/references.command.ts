import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printRecord } from "../../output";
import { CUSTOM_MODEL_REFERENCES_CONTRACT } from "../custom-model.contract.generated";

/** `nexus custom-model references` */
export function registerCustomModelReferencesCommand(customModel: Command, program: Command): void {
  const references = customModel
    .command("references")
    .description("Count what still runs on a custom model")
    .argument("<id>", "Custom model ID")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus custom-model references 11111111-1111-4111-8111-111111111111
  $ nexus custom-model references 11111111-1111-4111-8111-111111111111 --json

Notes:
  "custom-model delete" is refused with 409 while total is above zero. Move the
  references first with "custom-model replace-and-delete", which deletes the
  model once nothing runs on it.`
    )
    .action(async (id: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const refs = await client.customModels.references(id);
        printRecord(refs, [
          { key: "agentCount", label: "Agents" },
          { key: "aiTaskCount", label: "AI Tasks" },
          { key: "agentTaskCount", label: "Agent Tasks" },
          { key: "total", label: "Total" }
        ]);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists — see `bindCommand`.
  bindCommand(references, CUSTOM_MODEL_REFERENCES_CONTRACT);
}
