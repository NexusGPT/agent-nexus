import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { color, printEnvelope } from "../../output";
import {
  callPromptFields,
  type CallPromptOptions,
  inboundCallPromptOption,
  outboundCallPromptOption
} from "../../util/call-prompt-flags";
import { PROMPT_VARIANT_SAVE_VERSION_CONTRACT } from "../prompt.contract.generated";
import { readPromptInput } from "./_shared/read-prompt-input";

interface PromptSaveOptions extends CallPromptOptions {
  agentId: string;
  variant: string;
  file?: string;
  text?: string;
}

/** `nexus prompt save` */
export function registerPromptSaveCommand(prompt: Command, program: Command): void {
  const save = prompt
    .command("save")
    .description("Append a new version (markdown prompts) to a variant's tip")
    .requiredOption("--agent-id <id>", "Agent ID")
    .requiredOption("--variant <ref>", 'Variant to save to: name, id, or "main"')
    .option("--file <path>", "Read the prompt from this file")
    .option("--text <prompt>", "The prompt, inline")
    .addOption(inboundCallPromptOption())
    .addOption(outboundCallPromptOption())
    .addHelpText(
      "after",
      `
Examples:
  $ nexus prompt save --agent-id 11111111-1111-4111-8111-111111111111 \\
      --variant "Concise" --text "Be extremely concise. Ask the order number first."
  $ nexus prompt save --agent-id 11111111-1111-4111-8111-111111111111 \\
      --variant main --file ./prompt.md
  $ nexus prompt save --agent-id 11111111-1111-4111-8111-111111111111 \\
      --variant "Concise" --outbound-call-prompt ./outbound.md

Notes:
  A SAVE NAMES AT LEAST ONE PROMPT. The main one is --file OR --text, never both;
  the two call prompts are --inbound-call-prompt and --outbound-call-prompt. One
  you leave out is kept as the variant has it; "" removes a call prompt.
  A SAVE NEVER PUBLISHES. Even --variant main only appends to the lineage —
  the live prompt changes through "nexus prompt promote --publish" and through
  nothing in this command.
  An ARCHIVED variant refuses the save with a conflict naming the state.
  The prompt is markdown, the same dialect "nexus agent get --json | .prompt"
  returns — section directives included. Verify what landed with:
    nexus prompt history --agent-id <id> --variant <ref> --json`
    )
    .action(async (opts: PromptSaveOptions) => {
      try {
        const callPrompts = await callPromptFields(opts);
        const onlyCallPrompts =
          opts.file === undefined && opts.text === undefined && Object.keys(callPrompts).length > 0;
        const promptText = onlyCallPrompts ? undefined : await readPromptInput(opts);
        // `undefined` means `readPromptInput` already printed the refusal AND
        // set the invalid-input exit code — see its docblock. Returning here
        // adds nothing to stdout and leaves that status in place.
        if (promptText === undefined && !onlyCallPrompts) return;
        const client = createClient(program.optsWithGlobals());
        const result = await client.promptVariants.saveVersion(opts.agentId, opts.variant, {
          ...(promptText !== undefined && { prompt: promptText }),
          ...callPrompts
        });
        printEnvelope(result, () => {
          console.log(
            `Saved version ${color.bold(String(result.ordinal))} on variant ${color.bold(result.variantName)} (${result.id}).`
          );
        });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option and the hand-written prose.
  bindCommand(save, PROMPT_VARIANT_SAVE_VERSION_CONTRACT);
}
