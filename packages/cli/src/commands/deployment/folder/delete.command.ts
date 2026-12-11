import type { Command } from "commander";

import { createClient } from "../../../client";
import { handleError } from "../../../errors";
import { printSuccess } from "../../../output";
import { confirmable, confirmDestructive } from "../../../util/confirm";

/** `nexus deployment folder delete` */
export function registerDeploymentFolderDeleteCommand(depFolder: Command, program: Command): void {
  confirmable(depFolder.command("delete"))
    .description("Delete a deployment folder")
    .argument("<id>", "Folder ID")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus deployment folder delete 55555555-5555-4555-8555-555555555555
  $ nexus deployment folder delete 55555555-5555-4555-8555-555555555555 --yes

Notes:
  MOVES, DOES NOT DELETE, THE DEPLOYMENTS. Every deployment filed in this
  folder or in any folder below it is moved to this folder's PARENT; a folder
  at the top level has no parent, so its deployments end up in no folder. The
  deployments themselves survive and keep serving, and nothing reports which
  ones moved. Run "nexus api GET /deployment-folders" first if you need that
  list.
  SUBFOLDERS ARE DELETED WITH IT, exactly as when a folder is deleted in the
  Nexus app.
  --yes IS REQUIRED IN A SCRIPT. With no terminal to answer on, this REFUSES
  and exits non-zero rather than acting.`
    )
    .action(async (id: string, opts) => {
      try {
        const client = createClient(program.optsWithGlobals());

        if (!(await confirmDestructive(`Delete deployment folder ${id}?`, opts))) return;

        await client.deploymentFolders.delete(id);
        printSuccess("Deployment folder deleted.", { id });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
}
