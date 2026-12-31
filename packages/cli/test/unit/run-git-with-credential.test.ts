import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { GitProjectAccess } from "../../src/commands/apps/git-local/credential-parts";
import {
  GitCommandFailedError,
  GitCopyBusyError
} from "../../src/commands/apps/git-local/git-errors";
import { runGitWithCredential } from "../../src/commands/apps/git-local/run-git-with-credential";

/**
 * What the runner does with a secret, driven through a `git` of our own on PATH: it writes down
 * the credential file it was handed and three settings, says what the case tells it to say, and
 * ends as told.
 *
 * Not on Windows, where a shell script on PATH is no program.
 */
const FAKE_GIT = `#!/bin/sh
printf '%s' "$1" > "$SEEN/path"
cat "$1" > "$SEEN/credential"
ls -l "$1" | cut -c1-10 > "$SEEN/mode"
printf '%s|%s|%s' "\${GIT_LFS_SKIP_SMUDGE-unset}" "\${GIT_TERMINAL_PROMPT-unset}" "\${GIT_ASKPASS-unset}" > "$SEEN/settings"
printf '%s\n' "$SAYS" >&2
while [ -n "$WAITS" ] && [ ! -e "$SEEN/go" ]; do sleep 0.05; done
exit "$ENDS"
`;

const PASS = "the-pass-nobody-may-see";
const COPY_URL = "https://api.nexus.example/api/git-copy/1.git";
const CLONE_URL = "https://git.acme.gpt.nexus/vibe/lib.git";
const readAt = (url: string): GitProjectAccess => ({
  access: "read",
  cloneUrl: CLONE_URL,
  credential: { username: "nexus-copy", secret: PASS, url },
  copy: { cloneUrl: CLONE_URL, copyUrl: url }
});
const READ = readAt(COPY_URL);
const PUSH: GitProjectAccess = {
  access: "push",
  cloneUrl: CLONE_URL,
  credential: { username: "u", secret: "push-token", url: CLONE_URL }
};

describe.skipIf(process.platform === "win32")("runGitWithCredential", () => {
  let dir: string;
  let shown: string;
  const seen = (name: string): string => readFileSync(join(dir, name), "utf8");
  const run = (access: GitProjectAccess): Promise<void> =>
    runGitWithCredential(access, "clone", (credentialPath) => [credentialPath]);
  /** The error a run ends with; a run that succeeds fails the case. */
  const failureOf = (access: GitProjectAccess): Promise<Error> =>
    run(access).then(
      () => Promise.reject(new Error("the run succeeded")),
      (error: Error) => error
    );

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "nexus-fake-git-"));
    writeFileSync(join(dir, "git"), FAKE_GIT);
    chmodSync(join(dir, "git"), 0o755);
    vi.stubEnv("PATH", `${dir}${delimiter}${process.env.PATH ?? ""}`);
    vi.stubEnv("SEEN", dir);
    vi.stubEnv("SAYS", "Cloning into 'lib'...");
    vi.stubEnv("ENDS", "0");
    vi.stubEnv("WAITS", "");
    for (const name of ["GIT_LFS_SKIP_SMUDGE", "GIT_TERMINAL_PROMPT", "GIT_ASKPASS"]) {
      vi.stubEnv(name, undefined);
    }
    shown = "";
    vi.spyOn(process.stderr, "write").mockImplementation((chunk: unknown) => {
      shown += String(chunk);
      return true;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    rmSync(dir, { recursive: true, force: true });
  });

  // Reds when the line is written for `cloneUrl`: git would offer the pass to the wrong host.
  it("hands git the pass for the read-only address, in a file only its owner reads", async () => {
    await run(READ);
    expect(seen("credential")).toBe(`https://nexus-copy:${PASS}@api.nexus.example\n`);
    expect(seen("mode").trim()).toBe("-rw-------");
  });

  // Reds when the file is deleted only after a success, or not waited for.
  it.each(["0", "128"])("leaves no credential file behind when git ends with %s", async (code) => {
    vi.stubEnv("ENDS", code);
    await run(READ).catch(() => undefined);
    expect(seen("path")).not.toBe("");
    expect(existsSync(seen("path"))).toBe(false);
  });

  // The process ends on a signal without any `finally`, so the listener has to delete the file.
  // `kill` is replaced, and our own listener is called: a real signal would end the test worker.
  // Reds when nothing listens while git runs, or when what listens leaves the file.
  it.each(["SIGINT", "SIGTERM"] as const)(
    "leaves no credential file behind on %s",
    async (signal) => {
      const kill = vi.spyOn(process, "kill").mockImplementation(() => true);
      vi.stubEnv("WAITS", "1");
      const before = process.listeners(signal);
      const running = run(READ);
      try {
        await vi.waitFor(() => expect(existsSync(join(dir, "settings"))).toBe(true), 10_000);
        expect(existsSync(seen("path"))).toBe(true);

        const ours = process.listeners(signal).filter((listener) => !before.includes(listener));
        expect(ours).toHaveLength(1);
        ours[0]?.(signal);
        expect(existsSync(seen("path"))).toBe(false);
        expect(kill).toHaveBeenCalledWith(process.pid, signal);
      } finally {
        writeFileSync(join(dir, "go"), "");
        await running;
      }
      expect(process.listeners(signal)).toEqual(before);
    }
  );

  // Reds when a copy may ask for a password or download LFS files, and when a push is changed.
  it("changes git's settings for a copy, and none for a push", async () => {
    await run(READ);
    expect(seen("settings")).toBe("1|0|");
    await run(PUSH);
    expect(seen("settings")).toBe("unset|unset|unset");
  });

  it("shows what git says during a copy", async () => {
    await run(READ);
    expect(shown).toContain("Cloning into 'lib'...");
  });

  // Both are git 2.55's own words, the second in French: only curl's part is never translated.
  // Reds when the 503 is not read, and when it is read from git's part of the line.
  it.each([
    `fatal: unable to access '${COPY_URL}/': The requested URL returned error: 503`,
    "erreur : échec RPC ; HTTP 503 curl 22 The requested URL returned error: 503\nfatal : vidage attendu"
  ])("says to wait when the server answers 503: %s", async (line) => {
    vi.stubEnv("SAYS", line);
    vi.stubEnv("ENDS", "128");
    const error = await failureOf(READ);

    expect(error).toBeInstanceOf(GitCopyBusyError);
    expect(error.message).toContain("cannot serve a copy right now");
    expect(error.message).toContain("Wait about 30 seconds");
    // A 503 says nothing about what the person may do, so neither does this.
    expect(error.message).not.toMatch(/access/i);
    expect(error.message).not.toContain(PASS);
  });

  // Reds when every failed copy is called busy.
  it("points at git's own words for any other failure", async () => {
    vi.stubEnv("SAYS", "fatal: unable to access: The requested URL returned error: 403");
    vi.stubEnv("ENDS", "128");
    const error = await failureOf(READ);

    expect(error).toBeInstanceOf(GitCommandFailedError);
    expect(error.message).not.toContain(PASS);
  });

  // Reds when plain http is allowed, and when the message names the address it did not judge.
  it("sends no pass to an address that is not https, and names that address", async () => {
    const plain = "http://api.nexus.example/api/git-copy/1.git";
    const error = await failureOf(readAt(plain));

    expect(error.message).toContain(plain);
    expect(error.message).not.toContain(PASS);
    expect(existsSync(join(dir, "path"))).toBe(false);
  });
});
