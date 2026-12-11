import { Command } from "commander";

import { registerSkillFolderAssignCommand } from "./skill-folder/assign.command";
import { registerSkillFolderCreateCommand } from "./skill-folder/create.command";
import { registerSkillFolderDeleteCommand } from "./skill-folder/delete.command";
import { registerSkillFolderListCommand } from "./skill-folder/list.command";
import { registerSkillFolderRemoveIconCommand } from "./skill-folder/remove-icon.command";
import { registerSkillFolderUpdateCommand } from "./skill-folder/update.command";
import { registerSkillFolderUploadIconCommand } from "./skill-folder/upload-icon.command";

export function registerSkillFolderCommands(program: Command): void {
  const skillFolder = program.command("skill-folder").description("Manage skill folders");

  registerSkillFolderListCommand(skillFolder, program);
  registerSkillFolderCreateCommand(skillFolder, program);
  registerSkillFolderUpdateCommand(skillFolder, program);
  registerSkillFolderDeleteCommand(skillFolder, program);
  registerSkillFolderAssignCommand(skillFolder, program);
  registerSkillFolderUploadIconCommand(skillFolder, program);
  registerSkillFolderRemoveIconCommand(skillFolder, program);
}
