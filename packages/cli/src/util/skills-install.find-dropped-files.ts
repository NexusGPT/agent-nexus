import fs from "node:fs";
import path from "node:path";

import type { InstallLedger } from "./skills-install.ledger";
import { ledgerKey, sha256 } from "./skills-install.ledger-entry";
import { safeResolveWithinBase } from "./skills-install.safe-resolve-within-base";

export interface DroppedFile {
  readonly key: string;
  readonly fullPath: string;
  readonly ownedDir: string;
}

export interface DroppedFiles {
  readonly toRemove: readonly DroppedFile[];
  readonly alreadyGone: readonly DroppedFile[];
  readonly kept: readonly DroppedFile[];
  readonly notOurs: readonly DroppedFile[];
}

export interface DroppedFilesQuery {
  readonly ledger: InstallLedger;
  readonly shippedPaths: readonly string[];
  readonly ownedDirs: readonly string[];
  readonly keepDir: string | null;
  readonly force: boolean;
}

type Verdict = keyof DroppedFiles;

export function lstatIfPresent(target: string): fs.BigIntStats | null {
  try {
    return fs.lstatSync(target, { bigint: true });
  } catch (err: unknown) {
    const code = (err as NodeJS.ErrnoException | null)?.code;
    if (code === "ENOENT" || code === "ENOTDIR") return null;
    throw err;
  }
}

function isInside(dir: string, target: string): boolean {
  return target.startsWith(path.resolve(dir) + path.sep);
}

function passesThroughSymlink(ownedDir: string, fullPath: string): boolean {
  for (let dir = path.dirname(fullPath); isInside(ownedDir, dir); dir = path.dirname(dir)) {
    if (lstatIfPresent(dir)?.isSymbolicLink()) return true;
  }
  return false;
}

const caseFolded = (key: string): string => key.normalize("NFC").toLowerCase();

function isSameFileOnDisk(stat: fs.BigIntStats, other: string | undefined): boolean {
  if (other === undefined) return false;
  const otherStat = lstatIfPresent(other);
  return otherStat !== null && otherStat.dev === stat.dev && otherStat.ino === stat.ino;
}

export function findDroppedFiles(query: DroppedFilesQuery): DroppedFiles {
  const { ledger, ownedDirs, keepDir, force } = query;
  const shippedKeys = new Set(query.shippedPaths.map((p) => ledgerKey(ledger, p)));
  const shippedByFoldedKey = new Map(
    query.shippedPaths.map((p) => [caseFolded(ledgerKey(ledger, p)), p])
  );

  const judge = (file: DroppedFile): Verdict => {
    if (passesThroughSymlink(file.ownedDir, file.fullPath)) return "notOurs";
    const stat = lstatIfPresent(file.fullPath);
    if (stat === null) return "alreadyGone";
    if (stat.isDirectory()) return "notOurs";
    if (isSameFileOnDisk(stat, shippedByFoldedKey.get(caseFolded(file.key)))) return "notOurs";
    if (keepDir !== null && isInside(keepDir, file.fullPath)) return "kept";
    if (force) return "toRemove";
    if (!stat.isFile()) return "kept";
    return sha256(fs.readFileSync(file.fullPath)) === ledger.previous[file.key]
      ? "toRemove"
      : "kept";
  };

  const found: Record<Verdict, DroppedFile[]> = {
    toRemove: [],
    alreadyGone: [],
    kept: [],
    notOurs: []
  };
  const judgeOrKeep = (file: DroppedFile): Verdict => {
    try {
      return judge(file);
    } catch (err: unknown) {
      const code = (err as NodeJS.ErrnoException | null)?.code;
      if (code === "EACCES" || code === "EPERM") return "kept";
      throw err;
    }
  };
  for (const key of Object.keys(ledger.previous)) {
    if (shippedKeys.has(key)) continue;
    const fullPath = safeResolveWithinBase(ledger.claudeDir, key);
    const ownedDir = fullPath && ownedDirs.find((dir) => isInside(dir, fullPath));
    if (!fullPath || !ownedDir) continue;
    const file = { key, fullPath, ownedDir: path.resolve(ownedDir) };
    found[judgeOrKeep(file)].push(file);
  }
  return found;
}
