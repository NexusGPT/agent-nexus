import type { Command } from "commander";

import { createClient } from "../../../client";
import { bindCommand } from "../../../contract-binding";
import { handleError } from "../../../errors";
import { printSuccess } from "../../../output";
import { confirmable, confirmDestructive } from "../../../util/confirm";
import { DOCUMENT_TEMPLATE_FOLDER_REMOVE_ICON_CONTRACT } from "../../template.contract.generated";

/** `nexus template folder remove-icon` */
export function registerTemplateFolderRemoveIconCommand(
  tplFolder: Command,
  program: Command
): void {
  const leaf = confirmable(tplFolder.command("remove-icon"))
    .description("Remove a document template folder's icon")
    .argument("<id>", "Folder ID")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus template folder remove-icon 11111111-1111-4111-8111-111111111111
  $ nexus template folder remove-icon 11111111-1111-4111-8111-111111111111 --yes

Notes:
  --yes IS REQUIRED IN A SCRIPT. With no terminal to answer on, this REFUSES
  and exits non-zero rather than acting.
  Only the icon goes: the folder, its subfolders and the templates filed in it
  are untouched. Answers {iconUrl: null}. Needs the doc_template_folders:write
  scope.`
    )
    .action(async (id: string, opts: { yes?: boolean }) => {
      try {
        const client = createClient(program.optsWithGlobals());
        if (!(await confirmDestructive(`Remove the icon of template folder ${id}?`, opts))) return;

        const result = await client.v1.documentTemplateFolders.documentTemplateFolderRemoveIcon(id);
        printSuccess("Template folder icon removed.", { id, iconUrl: result.iconUrl });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  bindCommand(leaf, DOCUMENT_TEMPLATE_FOLDER_REMOVE_ICON_CONTRACT);
}
