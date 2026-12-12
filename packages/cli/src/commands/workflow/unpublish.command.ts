import { Command } from "commander";

import { createClient } from "../../client";
import { handleError } from "../../errors";
import { printSuccess } from "../../output";

/** `nexus workflow unpublish` — take a live workflow offline. Not a refresh. */
export function registerWorkflowUnpublishCommand(workflow: Command, program: Command): void {
  workflow
    .command("unpublish")
    .description("Unpublish a workflow")
    .argument("<id>", "Workflow ID")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus workflow unpublish 11111111-1111-4111-8111-111111111111

Notes:
  Back to DRAFT, and THE PRODUCTION TRIGGERS GO DOWN — a live webhook or
  schedule stops firing, and agents holding this workflow as a tool stop being
  able to run it. It is a disabling, not a tidy-up.
  Unpublishing a workflow that is not published is a 409.
  IT IS NOT HOW YOU REFRESH A LIVE WORKFLOW. To move an edit into the live
  snapshot, run "workflow publish" on the published workflow: that republishes
  in place and keeps the triggers.
  A WEBHOOK TRIGGER KEEPS ITS SECRET. Its production URL answers 410 while the
  workflow is unpublished, and the next publish brings the same trigger back
  with the same secret, so a sender already configured needs no change.`
    )
    .action(async (id: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result = await client.workflows.unpublish(id);
        printSuccess("Workflow unpublished.", { ...result });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
}
