import { randomUUID } from "node:crypto";
import fs from "node:fs";

import { failure } from "../../../errors";
import { ensureStateSubdir } from "../../../mount-registry";
import { MANAGED_RCLONE_DIR } from "../../../workspace-direct-mount/managed-rclone";
import { claimLock, INSTALL_LOCK_DIR, lockOwner, renameLock } from "./install-lock-dir";
import { releasingOnSignal } from "./release-on-signal";

/**
 * A lock older than this belongs to a run that died holding it and is taken over.
 * A live run moves its lock's mtime forward every {@link INSTALL_LOCK_BEAT_MS} while
 * the event loop turns (the download), so a slow link never reads as a crash.
 */
// debt: the install steps (sudo installer, brew, msiexec behind UAC) run through
//       `execFileSync` and block the loop, so the beat is silent there — a step longer
//       than the TTL (a password dialog left open) is taken over: a second prompt.
//       Run the steps through `spawn` when a double install is reported.
export const INSTALL_LOCK_TTL_MS = 30 * 60 * 1000;

/** The pace a live run refreshes its lock at — far inside the TTL. */
export const INSTALL_LOCK_BEAT_MS = 60 * 1000;

/**
 * One installer at a time on this machine: two mounts that both find rclone
 * missing would download twice, sweep each other's stage, and put two `sudo`
 * prompts on one terminal. The second is refused, naming the lock's path.
 *
 * The lock holds a per-run token: release removes it only while the token is
 * still ours, so a run whose lock was taken over never deletes its successor's.
 * Ctrl-C and SIGTERM release it too, then the signal is raised again so the
 * process ends exactly as it would have — a killed install must not leave a
 * fresh lock that refuses every mount for the next half hour.
 */
export async function withInstallLock<T>(
  fn: () => Promise<T>,
  now: () => number = Date.now
): Promise<T> {
  ensureStateSubdir(MANAGED_RCLONE_DIR);
  const token = `${process.pid}-${randomUUID()}`;
  if (!acquire(token, now())) {
    throw failure(
      "local-failed",
      "Another nexus mount is installing prerequisites on this machine right now.",
      `Wait for it to finish, then mount again. If no other mount is running, remove ${INSTALL_LOCK_DIR}.`
    );
  }
  const beat = setInterval(() => refresh(token, now()), INSTALL_LOCK_BEAT_MS).unref();
  try {
    return await releasingOnSignal(() => release(token), fn);
  } finally {
    clearInterval(beat);
    release(token);
  }
}

/** Move the lock's mtime to now — only while it is still this run's; a taken-over lock is the successor's to keep fresh. */
function refresh(token: string, nowMs: number): void {
  if (lockOwner(INSTALL_LOCK_DIR) !== token) return;
  try {
    fs.utimesSync(INSTALL_LOCK_DIR, nowMs / 1000, nowMs / 1000);
  } catch {
    // Released between the owner read and the touch: nothing to keep fresh.
  }
}

function acquire(token: string, nowMs: number): boolean {
  if (claimLock(token)) return true;
  const holder = lockOwner(INSTALL_LOCK_DIR);
  let heldSince: number;
  try {
    heldSince = fs.statSync(INSTALL_LOCK_DIR).mtimeMs;
  } catch {
    return claimLock(token); // released between the mkdir and the stat
  }
  if (nowMs - heldSince < INSTALL_LOCK_TTL_MS) return false;
  return takeOver(token, holder);
}

/**
 * Take a stale lock by RENAME, then prove the moved lock is the stale one: two
 * runs can both read it as stale, and the second's rename would move the FRESH
 * lock the first just made. A token mismatch is handed back; a match is swept.
 *
 * debt: a third run that mkdirs between our rename and the hand-back makes
 *       the hand-back fail, and the first taker's lock is gone while it runs.
 *       Three runs inside one rename; revisit if a double install is reported.
 */
function takeOver(token: string, staleHolder: string | null): boolean {
  const grave = `${INSTALL_LOCK_DIR}.stale-${token}`;
  if (!renameLock(INSTALL_LOCK_DIR, grave)) return false; // another taker moved it first
  if (lockOwner(grave) !== staleHolder) {
    renameLock(grave, INSTALL_LOCK_DIR); // hand it back; a failure is the debt above
    return false;
  }
  fs.rmSync(grave, { recursive: true, force: true });
  return claimLock(token);
}

function release(token: string): void {
  if (lockOwner(INSTALL_LOCK_DIR) !== token) return; // taken over while we ran: not ours to delete
  fs.rmSync(INSTALL_LOCK_DIR, { recursive: true, force: true });
}
