import type { V1 } from "@agent-nexus/sdk";
import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { color, printEnvelope, printTable } from "../../output";
import { WORKSPACE_LIST_FOLDER_CONTRACT } from "../workspace.contract.generated";
import { sharedWorkspaceId } from "../workspace-mount/shared-workspace-id";
import { formatBytes } from "./_shared/format-bytes";

interface FilesOptions {
  path?: string;
  continuationToken?: string;
  shared?: boolean;
}

/** One table row: a folder, a git reference or a file, in the order the listing holds them. */
function entryRows(listing: V1.WorkspaceListFolderResponse) {
  return [
    ...listing.folders.map((folder) => ({
      type: "folder",
      name: `${folder.name}/`,
      size: folder.size === null || folder.size === undefined ? "" : formatBytes(folder.size),
      modified: folder.modifiedAt ?? ""
    })),
    ...listing.references.map((reference) => ({
      type: "git-ref",
      name: reference.path,
      size: "",
      modified: reference.modifiedAt
    })),
    ...listing.files.map((file) => ({
      type: "file",
      name: file.path,
      // Exact bytes, as `history` and `pull` print them.
      size: `${file.size} B`,
      modified: file.modifiedAt
    }))
  ];
}

/**
 * `nexus workspace files` — one folder of a workspace, one level deep: its
 * subfolders, its git references and its files. The read `pull` and `history`
 * take their paths from.
 */
export function registerWorkspaceFilesCommand(ws: Command, program: Command): void {
  const files = ws
    .command("files")
    .description("List one folder of a workspace: its subfolders, git references and files")
    .argument("<slug>", "Workspace slug")
    .option("--path <folder>", "The folder to list, relative to the workspace root (default: root)")
    .option("--continuation-token <token>", "The next page, from a previous listing's nextToken")
    .option(
      "--shared",
      "Read the admin-shared workspace with this slug (not the same-slug org-owned one)"
    )
    .addHelpText(
      "after",
      `
Examples:
  $ nexus workspace files support-docs
  $ nexus workspace files support-docs --path reports/2026
  $ nexus workspace files support-docs --path reports --json
  $ nexus workspace files support-docs --shared

Notes:
  ONE LEVEL, NOT A TREE. A subfolder is one row; list it with --path to see
  inside it. A FILE's name is its path from the workspace ROOT, whatever
  --path you listed — paste it into "workspace history" or "workspace revert"
  as it is.
  A FOLDER'S SIZE AND MODIFIED ARE ITS WHOLE SUBTREE: the bytes of every file
  beneath it and the newest of their times. Both are blank on an empty
  folder, and on every page after the first.
  A git-ref row is a reference to a branch or tag of a connected repository,
  stored as a descriptor; its name is the path the git-reference routes take.
  PAGED, UP TO 1000 ENTRIES A PAGE. When more remain, the last line prints the
  --continuation-token for the next page; under --json read hasMore and
  nextToken.
  A --path that holds nothing lists as empty, not as an error — the listing is
  exact, so "reports/" and "Reports/" are different folders.
  --json IS THE SERVER'S DOCUMENT: {folders, files, references, hasMore,
  nextToken?}.
  Needs workspaces:read.`
    )
    .action(async (slug: string, opts: FilesOptions) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const workspaceId = opts.shared ? await sharedWorkspaceId(client, slug) : undefined;
        const listing = await client.v1.workspaces.workspaceListFolder(slug, {
          workspaceId,
          path: opts.path,
          continuationToken: opts.continuationToken
        });
        printEnvelope(listing, () => {
          const rows = entryRows(listing);
          if (rows.length === 0) {
            console.log(color.dim(`Nothing in "${opts.path ?? ""}" of "${slug}".`));
          } else {
            printTable(rows, [
              { key: "type", label: "Type" },
              { key: "name", label: "Name" },
              { key: "size", label: "Size" },
              { key: "modified", label: "Modified" }
            ]);
          }
          if (listing.hasMore && listing.nextToken !== undefined) {
            console.log(color.dim(`More entries: --continuation-token ${listing.nextToken}`));
          }
        });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists and after the hand-written prose.
  bindCommand(files, WORKSPACE_LIST_FOLDER_CONTRACT);
}
