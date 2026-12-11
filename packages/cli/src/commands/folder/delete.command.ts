import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printSuccess } from "../../output";
import { confirmable, confirmDestructive } from "../../util/confirm";
import { FOLDER_DELETE_CONTRACT } from "../folder.contract.generated";

/** `nexus folder delete` */
export function registerFolderDeleteCommand(folder: Command, program: Command): void {
  const remove = confirmable(folder.command("delete"))
    .description("Delete a folder and its subfolders — their agents move to the parent folder")
    .argument("<id>", "Folder ID")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus folder delete 11111111-1111-4111-8111-111111111111
  $ nexus folder delete 11111111-1111-4111-8111-111111111111 --yes

Notes:
  MOVES, DOES NOT DELETE, THE AGENTS. Every agent filed in this folder or in
  any folder below it is moved to this folder's PARENT; a folder at the top
  level has no parent, so its agents end up in no folder. The agents
  themselves survive and keep serving.
  SUBFOLDERS ARE DELETED WITH IT. The whole subtree goes, exactly as it does
  when a folder is deleted in the Nexus app. Run "nexus folder list" first and
  read the PARENT column to see what sits below it.
  --yes IS REQUIRED IN A SCRIPT. With no terminal to answer on, this REFUSES
  and exits non-zero rather than acting.
  There is no undo. Verify with "nexus folder list": the folder and every
  folder below it are gone.`
    )
    .action(async (id: string, opts) => {
      try {
        const client = createClient(program.optsWithGlobals());

        if (
          !(await confirmDestructive(
            `Delete folder ${id} and its subfolders? Their agents move to its parent.`,
            opts
          ))
        )
          return;

        await client.folders.delete(id);
        printSuccess("Folder deleted.", { id });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  bindCommand(remove, FOLDER_DELETE_CONTRACT);
}
