import { type ChildProcess, spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { writeSecretFile } from "../../../util/secret-file";
import { releasingOnSignal } from "../../workspace-mount/install/release-on-signal";
import { composeCredentialLine } from "./compose-credential-line";
import type { GitProjectAccess } from "./credential-parts";
import { GitCommandFailedError, GitCopyBusyError } from "./git-errors";

/**
 * What a read-only copy adds to git's environment.
 *
 * The read-only address serves git's own objects and no Git LFS file, so LFS
 * leaves its pointers instead of failing the checkout. And when a pass is
 * refused git must fail, not ask: a person has no password for that address.
 */
const COPY_ENVIRONMENT = {
  GIT_LFS_SKIP_SMUDGE: "1",
  GIT_TERMINAL_PROMPT: "0",
  GIT_ASKPASS: ""
};

/**
 * The end of what git said when the server answered 503. The words are curl's,
 * which translates nothing, so this holds whatever language git speaks.
 */
const ANSWERED_BUSY = "returned error: 503";

/** Enough of git's last lines to hold {@link ANSWERED_BUSY}. */
const KEPT_OUTPUT = 4096;

/**
 * Run one `git` invocation with a scoped credential file that exists only for
 * the duration of the call.
 *
 * stdout is discarded and stderr shown: git reports progress on stderr, so
 * the user still sees it, and `--json` mode's stdout stays a single parseable
 * document (the house rule in `apps.ts`). A push credential's git writes to the
 * terminal itself; a copy's is passed on here, to learn why it was refused.
 *
 * The `finally` is the whole point — see `credential-parts.ts` for why the
 * token must not survive the call, and `credential-helper-args.ts` for why the
 * file must be the only helper `buildArgs` hands git. Ctrl-C and SIGTERM end the
 * process without that `finally`, so `releasingOnSignal` deletes the file for them.
 */
export async function runGitWithCredential(
  access: GitProjectAccess,
  operation: string,
  buildArgs: (credentialPath: string) => string[]
): Promise<void> {
  const isCopy = access.access === "read";
  const credentialLine = composeCredentialLine(access.credential);
  if (credentialLine === null) {
    throw new Error(
      isCopy
        ? `The read-only address returned for this project is not a valid https URL ("${access.credential.url}"), so the pass was not sent to it.`
        : `The clone address returned for this project is not a valid https URL ("${access.credential.url}"). Run "nexus apps git-credentials <projectId>" to inspect it.`
    );
  }

  const scratchDir = mkdtempSync(join(tmpdir(), "nexus-vibe-git-"));
  const credentialPath = join(scratchDir, "credentials");
  // git may be writing beside the file at that moment, hence the retries.
  const forget = (): void => rmSync(scratchDir, { recursive: true, force: true, maxRetries: 3 });
  try {
    const { ok, lastOutput } = await releasingOnSignal(forget, () => {
      writeSecretFile(credentialPath, credentialLine);
      const child = spawn("git", buildArgs(credentialPath), {
        stdio: ["ignore", "ignore", isCopy ? "pipe" : "inherit"],
        env: isCopy ? { ...process.env, ...COPY_ENVIRONMENT } : process.env
      });
      return finished(child);
    });
    if (ok) return;
    if (isCopy && lastOutput.includes(ANSWERED_BUSY)) throw new GitCopyBusyError(operation);
    throw new GitCommandFailedError(operation);
  } finally {
    forget();
  }
}

/** Wait for git, passing on what it writes when it does not write to the terminal itself. */
function finished(child: ChildProcess): Promise<{ ok: boolean; lastOutput: string }> {
  let lastOutput = "";
  child.stderr?.on("data", (chunk: Buffer) => {
    process.stderr.write(chunk);
    lastOutput = (lastOutput + chunk.toString("utf8")).slice(-KEPT_OUTPUT);
  });
  return new Promise((resolve) => {
    child.on("error", () => resolve({ ok: false, lastOutput }));
    // `close` and not `exit`: only then has everything git wrote arrived.
    child.on("close", (code) => resolve({ ok: code === 0, lastOutput }));
  });
}
