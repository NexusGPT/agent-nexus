import type { V1 } from "@agent-nexus/sdk";
import type { Command } from "commander";

import { createClient } from "../../../client";
import { bindCommand } from "../../../contract-binding";
import type { ProjectedDescriptor } from "../../../contract-help.types";
import { handleError } from "../../../errors";
import { printEnvelope, printTable } from "../../../output";
import { confirmable, confirmDestructive } from "../../../util/confirm";
import { parseRequiredIdList } from "../../../util/ids";
import { TASK_COLLECTION_COLUMNS } from "./columns";

export interface TaskCollectionWrite {
  verb: "attach" | "detach";
  description: string;
  help: string;
  contract: ProjectedDescriptor;
  /**
   * The question a destructive verb asks before acting; its presence is what makes the leaf
   * `confirmable()` (a `--yes`, and a refusal with no terminal to answer on). `detach` asks:
   * it takes knowledge away from a running task. `attach` only adds, so it asks nothing.
   */
  confirm?: (taskId: string, collectionIds: readonly string[]) => string;
  /**
   * The SDK call, written out at the CALL SITE rather than reached as a computed member:
   * `sdk-methods-reach-the-cli.test.ts` finds a method's command by its literal
   * `<resource>.<method>(` call, and a `[verb]` access reads as unreachable to it.
   */
  call: (
    client: ReturnType<typeof createClient>,
    taskId: string,
    body: V1.SkillsAttachTaskCollectionsBody
  ) => Promise<V1.SkillsListTaskCollectionsResponse>;
}

/**
 * `attach` and `detach` differ by one SDK method and their copy, so they are one declaration:
 * both take `--collection-ids` and print the task's collections after the write.
 */
export function registerTaskCollectionWrite(
  collection: Command,
  program: Command,
  { verb, description, help, contract, call, confirm }: TaskCollectionWrite
): Command {
  const created = collection.command(verb);
  const leaf = (confirm ? confirmable(created) : created)
    .description(description)
    .argument("<task-id>", "Task ID")
    .requiredOption("--collection-ids <ids>", "Comma-separated collection IDs", (raw: string) =>
      parseRequiredIdList(raw, "--collection-ids")
    )
    .addHelpText("after", help)
    .action(async (taskId: string, opts: { collectionIds: string[]; yes?: boolean }) => {
      try {
        if (confirm && !(await confirmDestructive(confirm(taskId, opts.collectionIds), opts))) {
          return;
        }
        const client = createClient(program.optsWithGlobals());
        const collections = await call(client, taskId, { collectionIds: opts.collectionIds });
        printEnvelope(collections, () => printTable(collections, TASK_COLLECTION_COLUMNS));
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
  bindCommand(leaf, contract);
  return leaf;
}
