import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { assertOriginIsProject } from "../../src/commands/apps/git-local/assert-origin-is-project";
import { buildCloneArgs } from "../../src/commands/apps/git-local/build-clone-args";
import { buildPullArgs } from "../../src/commands/apps/git-local/build-pull-args";
import { namesLfsFiles } from "../../src/commands/apps/git-local/names-lfs-files";
import { readCheckedOutBranch } from "../../src/commands/apps/git-local/read-checked-out-branch";
import { execFileAsync } from "./support/child-process-async";

/**
 * What a REAL git does with the arguments of a read-only copy. A repository on this disk stands
 * for the read-only address, and the project's own address resolves nowhere, so a clone that
 * succeeds was read through the rewrite.
 */
const CLONE_URL = "https://git.example.invalid/vibe/shared-lib.git";

let root: string;
let env: NodeJS.ProcessEnv;
let copy: { cloneUrl: string; copyUrl: string };
const at = (name: string): string => join(root, name);
const git = (...args: string[]): Promise<string> => execFileAsync("git", args, { env });
/** git writes a key in lower case, so a search for `insteadOf` would find nothing, ever. */
const configOf = (name: string): string =>
  readFileSync(join(at(name), ".git", "config"), "utf8").toLowerCase();

async function commit(file: string, text: string): Promise<void> {
  writeFileSync(join(at("work"), file), text);
  await git("-C", at("work"), "add", ".");
  await git("-C", at("work"), "commit", "-q", "-m", file);
  await git("-C", at("work"), "push", "-q", at("bare.git"), "main");
}

beforeAll(async () => {
  root = mkdtempSync(join(tmpdir(), "nexus-git-copy-"));
  writeFileSync(at("empty-config"), "");
  const who = { NAME: "a", EMAIL: "a@example.com" };
  env = {
    ...process.env,
    GIT_CONFIG_GLOBAL: at("empty-config"),
    GIT_CONFIG_SYSTEM: at("empty-config"),
    GIT_AUTHOR_NAME: who.NAME,
    GIT_AUTHOR_EMAIL: who.EMAIL,
    GIT_COMMITTER_NAME: who.NAME,
    GIT_COMMITTER_EMAIL: who.EMAIL
  };
  copy = { cloneUrl: CLONE_URL, copyUrl: `file://${at("bare.git")}` };
  await git("init", "-q", "-b", "main", at("work"));
  await git("init", "-q", "--bare", "-b", "main", at("bare.git"));
  await commit("one", "1");
  await git(...buildCloneArgs(at("none"), CLONE_URL, at("clone"), "main", { copy }));
});

afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("a read-only copy, made by git itself", () => {
  // Reds when the `-c` moves behind `clone`: the control below shows what git then writes.
  it("keeps the project's own address, for reading and for a later push", async () => {
    expect(configOf("clone")).toContain(`url = ${CLONE_URL}`);
    expect(configOf("clone")).not.toContain("insteadof");
    const pushesTo = await git("-C", at("clone"), "remote", "get-url", "--push", "origin");
    expect(pushesTo.trim()).toBe(CLONE_URL);
  });

  it("CONTROL: the same setting behind `clone` is written, and moves the push", async () => {
    const rewrite = `url.${copy.copyUrl}.insteadOf=${CLONE_URL}`;
    await git("clone", "-q", "-c", rewrite, "--", CLONE_URL, at("control"));

    expect(configOf("control")).toContain("insteadof");
    const pushesTo = await git("-C", at("control"), "remote", "get-url", "--push", "origin");
    expect(pushesTo.trim()).toBe(copy.copyUrl);
  });

  // Reds when the pull drops the rewrite: the project's address resolves nowhere.
  it("pulls the next change the same way, and leaves the settings alone", async () => {
    const before = configOf("clone");
    await commit("two", "2");
    await git(...buildPullArgs(at("none"), at("clone"), copy));

    expect(readFileSync(join(at("clone"), "two"), "utf8")).toBe("2");
    expect(configOf("clone")).toBe(before);
  });
});

// The branch holds two commits before the copy, so 1 is the option's doing. Reds when `--depth`
// is lost, and when a shallow copy cannot be pulled.
it("makes a shallow copy that a later pull still moves forward", async () => {
  await commit("three", "3");
  await commit("four", "4");
  const shallow = { copy, depth: "1" };
  await git(...buildCloneArgs(at("none"), CLONE_URL, at("shallow"), "main", shallow));
  expect((await git("-C", at("shallow"), "rev-list", "--count", "HEAD")).trim()).toBe("1");

  await commit("five", "5");
  await git(...buildPullArgs(at("none"), at("shallow"), copy));
  expect(readFileSync(join(at("shallow"), "five"), "utf8")).toBe("5");
});

// Without a branch in the arguments git takes the repository's own. Reds when the branch is
// assumed instead of read, and when a checkout on no branch is given a name.
it("readCheckedOutBranch says which branch git took", async () => {
  await git(...buildCloneArgs(at("none"), CLONE_URL, at("unnamed"), undefined, { copy }));
  expect(readCheckedOutBranch(at("unnamed"))).toBe("main");
  await git("-C", at("unnamed"), "checkout", "-q", "-b", "side");
  expect(readCheckedOutBranch(at("unnamed"))).toBe("side");
  await git("-C", at("unnamed"), "checkout", "-q", "--detach");
  expect(readCheckedOutBranch(at("unnamed"))).toBeNull();
});

describe("assertOriginIsProject", () => {
  const cloneWithOrigin = async (name: string, origin?: string): Promise<string> => {
    await git("init", "-q", at(name));
    if (origin !== undefined) await git("-C", at(name), "remote", "add", "origin", origin);
    return at(name);
  };

  // The second case reds when `git remote get-url` is read: it answers the rewritten address.
  it("accepts a clone of the project, whatever rewrites its owner has configured", async () => {
    const mine = await cloneWithOrigin("mine", CLONE_URL);
    expect(() => assertOriginIsProject(mine, CLONE_URL)).not.toThrow();

    const setting = "url.https://elsewhere.invalid/.insteadOf";
    await git("-C", mine, "config", setting, "https://git.example.invalid/");
    expect(() => assertOriginIsProject(mine, CLONE_URL)).not.toThrow();
  });

  // Reds when the check is dropped, and when the message repeats the address as it is written.
  it("names both addresses for another origin, and never a password in one", async () => {
    const other = await cloneWithOrigin("other", "https://me:hunter2@github.example/x.git");
    const refused = (): void => assertOriginIsProject(other, CLONE_URL);

    expect(refused).toThrow("https://github.example/x.git");
    expect(refused).toThrow(CLONE_URL);
    expect(refused).not.toThrow(/hunter2/);
  });

  it("says so when there is no origin", async () => {
    const none = await cloneWithOrigin("no-origin");
    expect(() => assertOriginIsProject(none, CLONE_URL)).toThrow('has no "origin"');
  });
});

// Reds when only the root `.gitattributes` is read, or when any `.gitattributes` counts.
it("namesLfsFiles reads the tracked .gitattributes at any depth", async () => {
  mkdirSync(join(at("work"), "deep"));
  await commit(join("deep", ".gitattributes"), "*.txt text\n");
  expect(namesLfsFiles(at("work"))).toBe(false);
  await commit(join("deep", ".gitattributes"), "*.bin filter=lfs\n");
  expect(namesLfsFiles(at("work"))).toBe(true);
});
