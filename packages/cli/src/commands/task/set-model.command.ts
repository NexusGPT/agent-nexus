import type { BulkUpdateTaskModelConfigBody } from "@agent-nexus/sdk";
import { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand, enumOption } from "../../contract-binding";
import { handleError } from "../../errors";
import { printSuccess } from "../../output";
import { asRequestBody, mergeBodyWithFlags, resolveBody } from "../../util/body";
import { parseRequiredIdList } from "../../util/ids";
import {
  SKILLS_BULK_UPDATE_TASK_MODEL_CONFIG__BODY_MODEL_PROVIDER,
  SKILLS_BULK_UPDATE_TASK_MODEL_CONFIG_CONTRACT
} from "../task.contract.generated";
import { EFFORT_LEVEL_IS_BODY_ONLY } from "./_shared/effort-level-is-body-only";
import { TASK_SET_MODEL_HELP } from "./copy/set-model-help";

/** `nexus task set-model` — point several AI tasks at one model in one call. */
export function registerTaskSetModelCommand(task: Command, program: Command): void {
  const setModel = task
    .command("set-model")
    .description("Point several AI tasks at one model")
    .option("--task-ids <ids>", "Comma-separated AI task IDs (up to 100)", (raw: string) =>
      parseRequiredIdList(raw, "--task-ids")
    )
    .option("--model-name <model>", "Model name (e.g. claude-sonnet-4-6)")
    .addOption(
      enumOption(
        "--model-provider <provider>",
        "Provider of --model-name",
        SKILLS_BULK_UPDATE_TASK_MODEL_CONFIG__BODY_MODEL_PROVIDER
      )
    )
    .option(
      "--custom-model-id <id>",
      "Attach a custom model (BYOM) to every task — the id from 'nexus custom-model list'"
    )
    .option("--body <json>", "Request body as JSON, .json file, or '-' for stdin")
    .addHelpText("after", TASK_SET_MODEL_HELP)
    .action(async (opts) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const base = await resolveBody(opts.body);
        const body = mergeBodyWithFlags(base, {
          taskIds: opts.taskIds,
          modelName: opts.modelName,
          modelProvider: opts.modelProvider,
          customModelId: opts.customModelId
        });
        const result = await client.skills.bulkUpdateTaskModelConfig(
          asRequestBody<BulkUpdateTaskModelConfigBody>(body)
        );
        const done =
          result.failed.length === 0
            ? `${result.updated.length} task(s) moved.`
            : `${result.updated.length} task(s) moved, ${result.failed.length} refused.`;
        // The call succeeded even when some tasks were refused, so it is one success document:
        // a refusal is a row of `failed`, never an exit status beside a success body.
        printSuccess(done, { updated: result.updated, failed: result.failed });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option and after the hand-written prose.
  bindCommand(setModel, SKILLS_BULK_UPDATE_TASK_MODEL_CONFIG_CONTRACT, {
    "Body.reasoningLevel": EFFORT_LEVEL_IS_BODY_ONLY
  });
}
