import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printSuccess } from "../../output";
import { confirmable, confirmDestructive } from "../../util/confirm";
import { FOLDER_REMOVE_ICON_CONTRACT } from "../folder.contract.generated";

/** `nexus folder remove-icon` */
export function registerFolderRemoveIconCommand(folder: Command, program: Command): void {
  const leaf = confirmable(folder.command("remove-icon"))
    .description("Remove an agent folder's icon")
    .argument("<id>", "Folder ID")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus folder remove-icon 11111111-1111-4111-8111-111111111111
  $ nexus folder remove-icon 11111111-1111-4111-8111-111111111111 --yes

Notes:
  --yes IS REQUIRED IN A SCRIPT. With no terminal to answer on, this REFUSES
  and exits non-zero rather than acting.
  Only the icon goes: the folder, its subfolders and the agents filed in it
  are untouched. Answers {iconUrl: null}. Needs the folders:write scope.`
    )
    .action(async (id: string, opts: { yes?: boolean }) => {
      try {
        const client = createClient(program.optsWithGlobals());
        if (!(await confirmDestructive(`Remove the icon of folder ${id}?`, opts))) return;

        const result = await client.v1.agentFolders.folderRemoveIcon(id);
        printSuccess("Folder icon removed.", { id, iconUrl: result.iconUrl });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  bindCommand(leaf, FOLDER_REMOVE_ICON_CONTRACT);
}
