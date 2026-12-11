import path from "node:path";

import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printSuccess } from "../../output";
import { readUploadBlob } from "../../util/upload-file";
import { FOLDER_UPDATE_ICON_CONTRACT } from "../folder.contract.generated";

/** `nexus folder upload-icon` */
export function registerFolderUploadIconCommand(folder: Command, program: Command): void {
  const leaf = folder
    .command("upload-icon")
    .description("Upload an icon image for an agent folder")
    .argument("<id>", "Folder ID")
    .requiredOption("--file <path>", "Path to the image file, PNG/JPG/SVG (required)")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus folder upload-icon 11111111-1111-4111-8111-111111111111 --file ./icon.png
  $ nexus folder upload-icon 11111111-1111-4111-8111-111111111111 --file ./logo.svg

Notes:
  THE FILE IS CHECKED BEFORE ANYTHING IS SENT. A path that does not exist is
  refused locally, so the folder's current icon is untouched.
  It REPLACES the current icon. Maximum 5MB — larger is a 413.
  The icon is stored privately: the iconUrl answered is signed for your
  organization and EXPIRES, so read it again from "nexus folder list" rather
  than saving it. Needs the folders:write scope.`
    )
    .action(async (id: string, opts: { file: string }) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const blob = readUploadBlob(opts.file);
        const fileName = path.basename(path.resolve(opts.file));

        const result = await client.v1.agentFolders.folderUpdateIcon(id, blob, fileName);
        printSuccess("Folder icon uploaded.", { id, iconUrl: result.iconUrl });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  bindCommand(leaf, FOLDER_UPDATE_ICON_CONTRACT);
}
