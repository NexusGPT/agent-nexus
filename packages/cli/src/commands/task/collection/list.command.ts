import type { Command } from "commander";

import { createClient } from "../../../client";
import { bindCommand } from "../../../contract-binding";
import { handleError } from "../../../errors";
import { printEnvelope, printTable } from "../../../output";
import { SKILLS_LIST_TASK_COLLECTIONS_CONTRACT } from "../../task.contract.generated";
import { TASK_COLLECTION_COLUMNS } from "./columns";

const LIST_HELP = `
Examples:
  $ nexus task collection list 11111111-1111-4111-8111-111111111111
  $ nexus task collection list 11111111-1111-4111-8111-111111111111 --json | jq '.[].id'

Notes:
  THE KNOWLEDGE COLLECTIONS THE AI TASK READS. A collection your Role cannot see
  is absent from the list, exactly as on the console's Skills tab.
  A TASK OF ANOTHER ORGANIZATION IS A 404, never an empty list.
  Needs the "skills:read" scope.`;

/** `nexus task collection list` — the knowledge collections an AI task reads. */
export function registerTaskCollectionListCommand(collection: Command, program: Command): Command {
  const leaf = collection
    .command("list")
    .description("List the knowledge collections an AI task reads")
    .argument("<task-id>", "Task ID")
    .addHelpText("after", LIST_HELP)
    .action(async (taskId: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const collections = await client.v1.skills.skillsListTaskCollections(taskId);
        printEnvelope(collections, () => printTable(collections, TASK_COLLECTION_COLUMNS));
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
  bindCommand(leaf, SKILLS_LIST_TASK_COLLECTIONS_CONTRACT);
  return leaf;
}
