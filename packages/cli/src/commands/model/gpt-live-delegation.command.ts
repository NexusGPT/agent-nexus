import type { Command } from "commander";

import { createClient } from "../../client";
import { handleError } from "../../errors";
import { printList } from "../../output";

const MODEL_GPT_LIVE_DELEGATION_HELP = `
Examples:
  $ nexus model gpt-live-delegation
  $ nexus model gpt-live-delegation --json

Notes:
  THESE ARE THE TEXT MODELS A GPT-LIVE PHONE DEPLOYMENT MAY HAND ITS REASONING
  TO, in the order the console's picker shows them. A model the console does
  not list is left out; a deployment that already stores one keeps running on it.

  A ROW'S modelId IS THE VALUE OF gptLiveDelegationModel, and its
  reasoningLevels are what gptLiveDelegationReasoningLevel may hold for it,
  lowest first. An empty list means the model takes no level, and
  defaultReasoningLevel is the level it runs at when the deployment stores none.

  PRICING IS USD PER MILLION TOKENS for the delegated tokens of a call. --json
  carries the cache rates the table folds away; a null rate is not billed.

  THERE ARE NO FLAGS AND NO PAGINATION. Under --json the rows arrive as
  {"data":[…]}.`;

/** `nexus model gpt-live-delegation` — the GPT-Live delegation picker's models. */
export function registerModelGptLiveDelegationCommand(model: Command, program: Command): Command {
  return model
    .command("gpt-live-delegation")
    .description("List the text models a GPT-Live deployment may delegate to")
    .addHelpText("after", MODEL_GPT_LIVE_DELEGATION_HELP)
    .action(async () => {
      try {
        const client = createClient(program.optsWithGlobals());
        const models = await client.v1.models.gptLiveDelegationModelList();
        printList(models, undefined, [
          { key: "displayName", label: "NAME", width: 30 },
          { key: "modelId", label: "MODEL ID", width: 30 },
          { key: "defaultReasoningLevel", label: "DEFAULT LEVEL", width: 14 }
        ]);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
}
