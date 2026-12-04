import fs from "node:fs";
import path from "node:path";

import { failure } from "../../../errors";
import { errnoOf } from "../../../workspace-direct-mount/errno-of";
import { MANAGED_RCLONE_DIR } from "../../../workspace-direct-mount/managed-rclone";

/**
 * THE ON-DISK LOCK ITSELF: a directory, its owner token, and the three
 * operations atomic enough to build a lock out of.
 *
 * Separate from `install-lock.ts` because that file owns the POLICY — how long a
 * lock may be held before a crashed run's is taken over, how often a live run
 * says it is still alive, and what a refused caller is told. This one owns no
 * policy at all: it reads no clock and knows nothing about a TTL. Each function
 * here is a filesystem call plus the one thing its failure means.
 *
 * The names carry their subject (`claimLock`, not `claim`) because they are read
 * at a call site in another file now, where a bare verb says nothing about what
 * is being claimed.
 */

/** A directory, because `mkdir` is the one filesystem call that is atomic and fails when the name exists. */
export const INSTALL_LOCK_DIR = path.join(MANAGED_RCLONE_DIR, ".install-lock");

/** Inside the lock: the token of the run that holds it, so a run releases only its own. */
const OWNER_FILE = "owner";

/** `mkdir` decides; any failure but EEXIST is not "held" and says what it is. */
export function claimLock(token: string): boolean {
  try {
    fs.mkdirSync(INSTALL_LOCK_DIR);
  } catch (error) {
    const code = errnoOf(error);
    if (code === "EEXIST") return false;
    throw failure(
      "local-failed",
      `The install lock ${INSTALL_LOCK_DIR} could not be created (${code ?? String(error)}).`,
      `Check that ${MANAGED_RCLONE_DIR} belongs to you and is writable, then mount again.`
    );
  }
  try {
    fs.writeFileSync(path.join(INSTALL_LOCK_DIR, OWNER_FILE), token);
  } catch (error) {
    // An ownerless lock (disk full) would refuse every install for 30 minutes.
    fs.rmSync(INSTALL_LOCK_DIR, { recursive: true, force: true });
    throw error;
  }
  return true;
}

/**
 * Rename the lock directory, reporting whether THIS call is the one that moved
 * it. A failure is not an error here: it means a racing run got there first,
 * which is the answer the caller needs rather than a throw to handle.
 */
export function renameLock(from: string, to: string): boolean {
  try {
    fs.renameSync(from, to);
    return true;
  } catch {
    return false;
  }
}

/**
 * The token of the run holding `lockDir`, or `null` when there is no readable
 * owner — an absent lock and a lock released between two calls are the same
 * answer to every caller, so they are not distinguished.
 */
export function lockOwner(lockDir: string): string | null {
  try {
    return fs.readFileSync(path.join(lockDir, OWNER_FILE), "utf-8");
  } catch {
    return null;
  }
}
