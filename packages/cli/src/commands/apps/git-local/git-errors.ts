/**
 * The failure vocabulary of the local `git` plumbing — one class per thing that
 * can go wrong, each carrying the remedy in its own message.
 *
 * Together rather than one-per-file because they are one responsibility: what a
 * caller of this folder has to be able to distinguish. A caller catches these
 * to decide what to PRINT, and the set is what makes that decision total.
 */

/** Thrown when the local `git` binary is missing — actionable, not a stack trace. */
export class GitNotAvailableError extends Error {
  constructor() {
    super("git is not installed (or not on PATH). Install git, then re-run this command.");
    this.name = "GitNotAvailableError";
  }
}

/** Thrown when a `git` subprocess exits non-zero. Git's own stderr already reached the user. */
export class GitCommandFailedError extends Error {
  readonly operation: string;

  constructor(operation: string) {
    super(`git ${operation} failed — see the git output above.`);
    this.operation = operation;
    this.name = "GitCommandFailedError";
  }
}

/**
 * Thrown when the read-only address answers 503: too many copies are running, or
 * the server is about to restart. git shows the server's own sentence for the
 * first request of a clone and hides it for the next ones, so it is said here.
 */
export class GitCopyBusyError extends Error {
  constructor(operation: string) {
    super(
      `The server cannot serve a copy right now, so git ${operation} stopped. ` +
        "Wait about 30 seconds, then run the same command again."
    );
    this.name = "GitCopyBusyError";
  }
}

/** Thrown when a read-only `pull` runs in a clone of something else. */
export class OriginIsNotProjectError extends Error {
  constructor(directory: string, origin: string | null, cloneUrl: string) {
    const found =
      origin === null ? 'has no "origin"' : `has ${withoutUserinfo(origin)} as its "origin"`;
    super(
      `"${directory}" ${found}, and this project is ${cloneUrl}. Run this command in a clone of ` +
        `the project. If this is one, set that address first: ` +
        `git -C "${directory}" remote ${origin === null ? "add" : "set-url"} origin ${cloneUrl}`
    );
    this.name = "OriginIsNotProjectError";
  }
}

/** Somebody may have written a password into the address by hand; a message never repeats it. */
function withoutUserinfo(url: string): string {
  return url.replace(/\/\/[^/]*@/, "//");
}

/** Thrown when `pull` is pointed at something that is not a git working tree. */
export class NotAGitRepositoryError extends Error {
  readonly directory: string;

  constructor(directory: string) {
    super(
      `"${directory}" is not a git repository. Clone it first: nexus apps git-project clone <projectId> ${directory}`
    );
    this.directory = directory;
    this.name = "NotAGitRepositoryError";
  }
}
