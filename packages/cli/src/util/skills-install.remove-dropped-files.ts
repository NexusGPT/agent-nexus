import fs from "node:fs";
import path from "node:path";

import type { DroppedFile, DroppedFiles } from "./skills-install.find-dropped-files";

export interface RemovalResult {
  readonly removed: readonly DroppedFile[];
  readonly settledKeys: ReadonlySet<string>;
  readonly firstError: unknown;
}

const errorCode = (err: unknown): string | undefined => (err as NodeJS.ErrnoException | null)?.code;

function removeEmptyFolders(file: DroppedFile): void {
  for (
    let dir = path.dirname(file.fullPath);
    dir.startsWith(file.ownedDir + path.sep);
    dir = path.dirname(dir)
  ) {
    try {
      fs.rmdirSync(dir);
    } catch (err: unknown) {
      const code = errorCode(err);
      if (code === "ENOENT") continue;
      if (code === "ENOTEMPTY" || code === "EEXIST" || code === "ENOTDIR") return;
      throw err;
    }
  }
}

export function removeDroppedFiles(dropped: DroppedFiles): RemovalResult {
  const removed: DroppedFile[] = [];
  const settledKeys = new Set(dropped.notOurs.map((file) => file.key));
  let firstError: unknown = null;

  for (const file of [...dropped.alreadyGone, ...dropped.toRemove]) {
    try {
      fs.rmSync(file.fullPath, { force: true });
      if (dropped.toRemove.includes(file)) removed.push(file);
      removeEmptyFolders(file);
      settledKeys.add(file.key);
    } catch (err: unknown) {
      firstError ??= err;
    }
  }
  return { removed, settledKeys, firstError };
}
