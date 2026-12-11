import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printSuccess } from "../../output";
import { confirmable, confirmDestructive } from "../../util/confirm";
import { SKILL_FOLDER_DELETE_CONTRACT } from "../skill-folder.contract.generated";

/** `nexus skill-folder delete` */
export function registerSkillFolderDeleteCommand(skillFolder: Command, program: Command): void {
  const remove = confirmable(skillFolder.command("delete"))
    .description("Delete a skill folder")
    .argument("<id>", "Folder ID")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus skill-folder delete 11111111-1111-4111-8111-111111111111
  $ nexus skill-folder delete 11111111-1111-4111-8111-111111111111 --yes

Notes:
  IT PROMPTS, AND OFF A TERMINAL THAT PROMPT IS A REFUSAL. --yes is required in
  CI or in a pipe; without it and without a TTY the command declines rather than
  proceeding on a default.
  Every skill filed in this folder or in any folder below it is moved to this
  folder's PARENT; a folder at the top level has no parent, so its skills end
  up in no folder. The skills themselves are not deleted. SUBFOLDERS ARE
  DELETED WITH IT, exactly as when a folder is deleted in the Nexus app. To put
  skills somewhere else, move them FIRST with
  "nexus skill-folder assign --skill-id <id> --folder-id <id>".`
    )
    .action(async (id: string, opts) => {
      try {
        const client = createClient(program.optsWithGlobals());
        if (!(await confirmDestructive(`Delete skill folder ${id}?`, opts))) return;
        await client.skillFolders.delete(id);
        printSuccess("Skill folder deleted.", { id });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  bindCommand(remove, SKILL_FOLDER_DELETE_CONTRACT);
}
