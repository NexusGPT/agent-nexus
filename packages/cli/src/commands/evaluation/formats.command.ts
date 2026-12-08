import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printList } from "../../output";
import { EVALUATION_FORMATS_CONTRACT } from "../task-eval.contract.generated";

const FORMATS_HELP = `
Examples:
  $ nexus task-eval formats
  $ nexus task-eval formats --json

Notes:
  THESE ARE UPLOAD FORMATS FOR A DATASET, not output formats for a task. They say
  what "task-eval dataset upload" will accept.
  A row is an extension, its MIME type and a description. The upload picks its
  parser from the FILE EXTENSION alone, matched exactly as this list spells it:
  csv, json and jsonl each get their own parser, and any other extension is
  refused rather than read as something else. This is the same list the upload
  checks against, so a format printed here is a format it parses.
  This list is a property of the platform, not of your task or session, so it
  takes no arguments and never varies per organization.`;

/** `nexus task-eval formats` */
export function registerEvaluationFormatsCommand(eval_: Command, program: Command): Command {
  const formats = eval_
    .command("formats")
    .description("List available evaluation formats")
    .addHelpText("after", FORMATS_HELP)
    .action(async () => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result = await client.evaluations.listFormats();
        const items = result;

        printList(items, undefined, [
          { key: "extension", label: "EXTENSION", width: 12 },
          { key: "mimeType", label: "MIME TYPE", width: 30 },
          { key: "description", label: "DESCRIPTION", width: 50 }
        ]);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  bindCommand(formats, EVALUATION_FORMATS_CONTRACT);
  return formats;
}
