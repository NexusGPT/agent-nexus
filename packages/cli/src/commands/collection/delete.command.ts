import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printSuccess } from "../../output";
import { confirmable, confirmDestructive } from "../../util/confirm";
import { SKILLS_DELETE_COLLECTION_CONTRACT } from "../collection.contract.generated";

/** `nexus collection delete` */
export function registerCollectionDeleteCommand(collection: Command, program: Command): Command {
  const leaf = confirmable(collection.command("delete"))
    .description("Delete a collection")
    .argument("<id>", "Collection ID")
    .option(
      "--delete-exclusive-documents",
      "Also delete the documents that belong only to this collection"
    )
    .addHelpText(
      "after",
      `
Examples:
  $ nexus collection delete 11111111-1111-4111-8111-111111111111
  $ nexus collection delete 11111111-1111-4111-8111-111111111111 --yes
  $ nexus collection delete 11111111-1111-4111-8111-111111111111 --delete-exclusive-documents

Notes:
  THE DOCUMENTS SURVIVE unless you ask. This deletes the collection, its document
  links, and the agent skills that search it. Every document stays in the
  knowledge base, keeps its place in any other collection, and is still listed by
  "nexus document list". The answer says how many are now in no collection.

  THE DASHBOARD DOES THE OPPOSITE, on purpose: deleting a collection there always
  deletes the documents that belong only to it, as the flag below does here.

  --delete-exclusive-documents ALSO DELETES the documents that belong to this
  collection and to no other; a shared document is kept. A folder goes only when
  every document below it does, and stays otherwise. The key needs the
  documents:delete scope. If you cannot access one of them, or one is still being
  processed, the command is refused and nothing is deleted.

  --yes IS REQUIRED IN A SCRIPT. With no terminal to answer on, this REFUSES
  and exits non-zero rather than acting.`
    )
    .action(async (id: string, opts) => {
      try {
        const client = createClient(program.optsWithGlobals());

        const deleteExclusiveDocuments = opts.deleteExclusiveDocuments === true;
        const question = deleteExclusiveDocuments
          ? `Delete collection ${id} and every document that belongs only to it?`
          : `Delete collection ${id}?`;
        if (!(await confirmDestructive(question, opts))) return;

        const { documentsLeftWithoutCollection } = await client.skills.deleteCollection(
          id,
          deleteExclusiveDocuments ? { deleteExclusiveDocuments } : undefined
        );
        printSuccess("Collection deleted.", { id, documentsLeftWithoutCollection });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  bindCommand(leaf, SKILLS_DELETE_COLLECTION_CONTRACT);
  return leaf;
}
