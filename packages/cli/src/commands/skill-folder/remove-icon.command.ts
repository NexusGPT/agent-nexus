import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printSuccess } from "../../output";
import { confirmable, confirmDestructive } from "../../util/confirm";
import { SKILL_FOLDER_REMOVE_ICON_CONTRACT } from "../skill-folder.contract.generated";

/** `nexus skill-folder remove-icon` */
export function registerSkillFolderRemoveIconCommand(skillFolder: Command, program: Command): void {
  const leaf = confirmable(skillFolder.command("remove-icon"))
    .description("Remove a skill folder's icon")
    .argument("<id>", "Folder ID")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus skill-folder remove-icon 11111111-1111-4111-8111-111111111111
  $ nexus skill-folder remove-icon 11111111-1111-4111-8111-111111111111 --yes

Notes:
  --yes IS REQUIRED IN A SCRIPT. With no terminal to answer on, this REFUSES
  and exits non-zero rather than acting.
  Only the icon goes: the folder, its subfolders and the skills filed in it
  are untouched. Answers {iconUrl: null}. Needs the skill_folders:write scope.`
    )
    .action(async (id: string, opts: { yes?: boolean }) => {
      try {
        const client = createClient(program.optsWithGlobals());
        if (!(await confirmDestructive(`Remove the icon of skill folder ${id}?`, opts))) return;

        const result = await client.v1.skillFolders.skillFolderRemoveIcon(id);
        printSuccess("Skill folder icon removed.", { id, iconUrl: result.iconUrl });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  bindCommand(leaf, SKILL_FOLDER_REMOVE_ICON_CONTRACT);
}
