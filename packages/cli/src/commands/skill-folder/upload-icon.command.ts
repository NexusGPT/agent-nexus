import path from "node:path";

import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printSuccess } from "../../output";
import { readUploadBlob } from "../../util/upload-file";
import { SKILL_FOLDER_UPDATE_ICON_CONTRACT } from "../skill-folder.contract.generated";

/** `nexus skill-folder upload-icon` */
export function registerSkillFolderUploadIconCommand(skillFolder: Command, program: Command): void {
  const leaf = skillFolder
    .command("upload-icon")
    .description("Upload an icon image for a skill folder")
    .argument("<id>", "Folder ID")
    .requiredOption("--file <path>", "Path to the image file, PNG/JPG/SVG (required)")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus skill-folder upload-icon 11111111-1111-4111-8111-111111111111 --file ./icon.png
  $ nexus skill-folder upload-icon 11111111-1111-4111-8111-111111111111 --file ./logo.svg

Notes:
  THE FILE IS CHECKED BEFORE ANYTHING IS SENT. A path that does not exist is
  refused locally, so the folder's current icon is untouched.
  It REPLACES the current icon. Maximum 5MB — larger is a 413.
  The icon is stored privately: the iconUrl answered is signed for your
  organization and EXPIRES, so read it again from "nexus skill-folder list"
  rather than saving it. Needs the skill_folders:write scope.`
    )
    .action(async (id: string, opts: { file: string }) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const blob = readUploadBlob(opts.file);
        const fileName = path.basename(path.resolve(opts.file));

        const result = await client.v1.skillFolders.skillFolderUpdateIcon(id, blob, fileName);
        printSuccess("Skill folder icon uploaded.", { id, iconUrl: result.iconUrl });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  bindCommand(leaf, SKILL_FOLDER_UPDATE_ICON_CONTRACT);
}
