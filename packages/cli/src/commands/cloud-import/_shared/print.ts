import type { CloudItem, CloudItemPage, ImportedDocument, ImportResult } from "@agent-nexus/sdk";

import { type Column, isJsonMode, printList } from "../../../output";

// Annotated, not inferred: a bare literal widens `key` to `string` and the
// column keys stop being checked against the row.
export const ITEM_COLUMNS: Column<CloudItem>[] = [
  { key: "id", label: "ID" },
  { key: "name", label: "NAME" },
  { key: "isFolder", label: "FOLDER" },
  { key: "mimeType", label: "TYPE" },
  { key: "modifiedTime", label: "MODIFIED" }
];

export const IMPORTED_COLUMNS: Column<ImportedDocument>[] = [
  { key: "id", label: "ID" },
  { key: "name", label: "NAME" },
  { key: "status", label: "STATUS" }
];

export function printImportResult(result: ImportResult): void {
  printList(result.documents, { importedCount: result.importedCount }, IMPORTED_COLUMNS);

  // printPaginationMeta only understands total/page/paging, so the count above
  // is dropped in table mode — and the count is the answer to "did it work".
  if (!isJsonMode()) {
    const plural = result.importedCount === 1 ? "" : "s";
    console.log(`\nImported ${result.importedCount} document${plural}.`);
  }
}

export function printItems(page: CloudItemPage): void {
  // Both page-level fields ride in the document's `meta`, so `--json` can tell a
  // complete answer from one the provider cut short: `incompleteSearch` is the
  // provider saying its search did not cover every file.
  const { nextPageToken, incompleteSearch } = page;
  const meta = {
    ...(nextPageToken === undefined ? {} : { nextPageToken }),
    ...(incompleteSearch === undefined ? {} : { incompleteSearch })
  };
  printList(page.items, Object.keys(meta).length === 0 ? undefined : meta, ITEM_COLUMNS);

  // printPaginationMeta only understands total/page/paging, so in table mode
  // the token is dropped and the listing looks complete when it is not. Print
  // the flag that continues it, not just the fact that more exists.
  if (!isJsonMode() && page.nextPageToken !== undefined) {
    console.log(`\nMore results — continue with --page-token ${page.nextPageToken}`);
  }
  if (!isJsonMode() && page.incompleteSearch === true) {
    console.log("\nThe provider did not search every file — narrow the query to be sure.");
  }
}
