import type { Command } from "commander";

import { createClient } from "../../../client";
import { bindCommand } from "../../../contract-binding";
import { handleError } from "../../../errors";
import { printSuccess } from "../../../output";
import { confirmable, confirmDestructive } from "../../../util/confirm";
import { DEPLOYMENT_FOLDER_REMOVE_ICON_CONTRACT } from "../../deployment.contract.generated";

/** `nexus deployment folder remove-icon` */
export function registerDeploymentFolderRemoveIconCommand(
  depFolder: Command,
  program: Command
): void {
  const leaf = confirmable(depFolder.command("remove-icon"))
    .description("Remove a deployment folder's icon")
    .argument("<id>", "Folder ID")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus deployment folder remove-icon 11111111-1111-4111-8111-111111111111
  $ nexus deployment folder remove-icon 11111111-1111-4111-8111-111111111111 --yes

Notes:
  --yes IS REQUIRED IN A SCRIPT. With no terminal to answer on, this REFUSES
  and exits non-zero rather than acting.
  Only the icon goes: the folder, its subfolders and the deployments filed in
  it are untouched. Answers {iconUrl: null}. Needs the deployment_folders:write
  scope.`
    )
    .action(async (id: string, opts: { yes?: boolean }) => {
      try {
        const client = createClient(program.optsWithGlobals());
        if (!(await confirmDestructive(`Remove the icon of deployment folder ${id}?`, opts)))
          return;

        const result = await client.v1.deploymentFolders.deploymentFolderRemoveIcon(id);
        printSuccess("Deployment folder icon removed.", { id, iconUrl: result.iconUrl });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  bindCommand(leaf, DEPLOYMENT_FOLDER_REMOVE_ICON_CONTRACT);
}
