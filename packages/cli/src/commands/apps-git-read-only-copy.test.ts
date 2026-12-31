import { NexusApiError } from "@agent-nexus/sdk";
import { Command } from "commander";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setJsonMode } from "../output";
import type { GitProjectAccess } from "./apps/git-local/credential-parts";

/**
 * `git-project clone` and `pull` for somebody who may VIEW an app and not edit it: which
 * routes are asked, in which order, what git is handed, and whose refusal is shown.
 *
 * The network, the git subprocess and the two reads of a real checkout are replaced.
 * `git-copy-reaches-git.test.ts` holds what git itself does with these arguments, and
 * `run-git-with-credential.test.ts` what the runner does with the pass.
 */
const tenantRequest = vi.fn();
vi.mock("../util/tenant-http", () => ({
  tenantRequest: (...args: unknown[]) => tenantRequest(...args)
}));

const gitCalls: { access: GitProjectAccess; argv: string[] }[] = [];
vi.mock("./apps/git-local/run-git-with-credential", () => ({
  runGitWithCredential: (
    access: GitProjectAccess,
    _operation: string,
    buildArgs: (path: string) => string[]
  ) => {
    gitCalls.push({ access, argv: buildArgs("/tmp/nx/credentials") });
    return Promise.resolve();
  }
}));
const assertOriginIsProject = vi.fn();
vi.mock("./apps/git-local/assert-origin-is-project", () => ({
  assertOriginIsProject: (...args: unknown[]) => assertOriginIsProject(...args)
}));
vi.mock("./apps/git-local/assert-git-available", () => ({ assertGitAvailable: () => undefined }));
vi.mock("./apps/git-local/assert-git-repository", () => ({
  assertGitRepository: () => undefined
}));
vi.mock("./apps/git-local/names-lfs-files", () => ({ namesLfsFiles: () => true }));
vi.mock("./apps/git-local/read-checked-out-branch", () => ({
  readCheckedOutBranch: () => "trunk"
}));

import { registerAppsCommands } from "./apps";

const ID = "11111111-2222-4333-8444-555555555555";
const PROJECT = `/api/vibe/git-projects/${ID}`;
const PUSH = `${PROJECT}/credentials`;
const COPY = `/api/public/v1/vibe/git-projects/${ID}/copy-access`;
const CLONE_URL = "https://git.acme.gpt.nexus/vibe/shared-lib.git";
const COPY_URL = `https://api.nexus.example/api/git-copy/${ID}.git`;
const PASS = "the-pass-nobody-may-see";
const REWRITE = `url.${COPY_URL}.insteadOf=${CLONE_URL}`;

const NO_EDIT = new NexusApiError("VIBE_APP_ACCESS_DENIED", "You may not push here.", 403);
const PUSH_ANSWER = {
  credentials: { username: "u", pushToken: "push-token", cloneUrl: CLONE_URL }
};
const COPY_ANSWER = {
  gitProjectId: ID,
  gitProjectName: "shared-lib",
  copyUrl: COPY_URL,
  username: "nexus-copy",
  token: PASS,
  cloneUrl: CLONE_URL,
  expiresAt: "2027-01-01T00:05:00.000Z"
};

const PROJECT_ANSWER = {
  gitProject: { id: ID, name: "shared-lib", status: "READY", defaultBranch: "main" }
};

/** What each route answers: a value, or an error it is refused with. */
let project: unknown;
let push: unknown;
let copy: unknown;

const asked = (): string[] =>
  tenantRequest.mock.calls.map((call) => (call[1] as { path: string }).path);

interface Ran {
  stdout: string;
  stderr: string;
}

async function run(argv: string[], json = false): Promise<Ran> {
  const program = new Command();
  program.name("nexus").option("--json", "Output as JSON").exitOverride();
  registerAppsCommands(program);
  const said: Ran = { stdout: "", stderr: "" };
  const spies = [
    vi.spyOn(console, "log").mockImplementation((line: unknown) => {
      said.stdout += `${String(line)}\n`;
    }),
    vi.spyOn(console, "error").mockImplementation((line: unknown) => {
      said.stderr += `${String(line)}\n`;
    }),
    vi.spyOn(process.stderr, "write").mockImplementation((chunk: unknown) => {
      said.stderr += String(chunk);
      return true;
    })
  ];
  setJsonMode(json);
  try {
    await program.parseAsync(["node", "nexus", ...(json ? ["--json"] : []), ...argv]);
  } finally {
    setJsonMode(false);
    for (const spy of spies) spy.mockRestore();
  }
  return said;
}

beforeEach(() => {
  project = PROJECT_ANSWER;
  push = NO_EDIT;
  copy = COPY_ANSWER;
  tenantRequest.mockReset().mockImplementation((_opts: unknown, req: { path: string }) => {
    const answers: Record<string, unknown> = { [PROJECT]: project, [PUSH]: push, [COPY]: copy };
    const answer = answers[req.path] ?? new Error(`unexpected route ${req.path}`);
    return answer instanceof Error ? Promise.reject(answer) : Promise.resolve(answer);
  });
  assertOriginIsProject.mockReset();
});

afterEach(() => {
  gitCalls.length = 0;
  process.exitCode = undefined;
});

const CLONE = ["apps", "git-project", "clone", ID];
const PULL = ["apps", "git-project", "pull", ID, "here"];

describe.each([
  ["clone", CLONE],
  ["pull", PULL]
])("git-project %s", (operation, argv) => {
  // Reds when either refusal stops leading to a copy: the first is a person, the second a key.
  it.each(["VIBE_APP_ACCESS_DENIED", "VIBE_APP_KEY_SCOPE_MISSING"])(
    "copies with a pass when the push credential is refused with %s",
    async (code) => {
      push = new NexusApiError(code, "You may not push here.", 403);
      await run(argv);

      expect(process.exitCode ?? 0).toBe(0);
      expect(asked().slice(-2)).toEqual([PUSH, COPY]);
      expect(gitCalls).toHaveLength(1);
      expect(gitCalls[0]?.access).toEqual({
        access: "read",
        cloneUrl: CLONE_URL,
        // The pass goes to the address it was made for, never to the git host.
        credential: { username: "nexus-copy", secret: PASS, url: COPY_URL },
        copy: { cloneUrl: CLONE_URL, copyUrl: COPY_URL }
      });
      const given = gitCalls[0]?.argv ?? [];
      expect(given).toContain(REWRITE);
      expect(given.indexOf(REWRITE)).toBeLessThan(given.indexOf(operation));
    }
  );

  // Reds when the copy is asked for first, or beside the push credential.
  it("never asks for a pass when the push credential is given", async () => {
    push = PUSH_ANSWER;
    const { stdout, stderr } = await run(argv, true);

    expect(asked()).toContain(PUSH);
    expect(asked()).not.toContain(COPY);
    expect(gitCalls[0]?.argv.filter((arg) => arg.startsWith("url."))).toEqual([]);
    expect(assertOriginIsProject).not.toHaveBeenCalled();
    expect(JSON.parse(stdout)).toMatchObject({ access: "push" });
    expect(stderr).toBe("");
  });

  // Reds when the pass, or an object that holds it, is printed or put in argv.
  it("shows the pass nowhere, and says that the copy is read-only", async () => {
    const { stdout, stderr } = await run(argv, true);

    expect(JSON.parse(stdout)).toMatchObject({ access: "read" });
    expect(stderr).toContain("read-only");
    expect(stderr).toContain("Git LFS");
    for (const surface of [stdout, stderr, JSON.stringify(gitCalls[0]?.argv)]) {
      expect(surface).not.toContain(PASS);
    }
  });

  // A refusal that says nothing about pushing. Reds when every 403 leads to a copy.
  it.each([
    ["another 403", new NexusApiError("FEATURE_DISABLED", "Vibe is off.", 403)],
    ["a 409", new NexusApiError("VIBE_GIT_CREDENTIALS_NOT_READY", "Retry shortly.", 409)]
  ])("shows %s of the push credential, and asks for nothing more", async (_label, refusal) => {
    push = refusal;
    const { stderr } = await run(argv);

    expect(stderr).toContain(refusal.message);
    expect(asked()).not.toContain(COPY);
    expect(gitCalls).toEqual([]);
    expect(process.exitCode).toBeGreaterThan(0);
  });

  // Reds when any answer of the copy route but a missing route is replaced by the first refusal.
  it.each([
    ["403", new NexusApiError("VIBE_APP_ACCESS_DENIED", "An admin can give you access.", 403)],
    ["409", new NexusApiError("VIBE_GIT_PROJECT_NOT_READY", "No repository yet.", 409)],
    ["429", new NexusApiError("RATE_LIMITED", "Too many requests.", 429)],
    ["503", new NexusApiError("HTTP_ERROR", "Too many copies.", 503)],
    ["404 in its own words", new NexusApiError("NOT_FOUND", "No such project.", 404)],
    ["404 that ends with the path", new NexusApiError("NOT_FOUND", `Nothing at ${COPY}`, 404)],
    ["404 of another route", new NexusApiError("NOT_FOUND", "Cannot GET /api/other", 404)],
    ["502 from a proxy", new NexusApiError("INVALID_RESPONSE", "<html>Bad gateway", 502)]
  ])("shows the copy route's own %s", async (_label, refusal) => {
    copy = refusal;
    const { stderr } = await run(argv);

    expect(stderr).toContain(refusal.message);
    expect(stderr).not.toContain(NO_EDIT.message);
    expect(gitCalls).toEqual([]);
    expect(process.exitCode).toBeGreaterThan(0);
  });

  // What a backend without the route answers, on its own and behind a proxy. Each reds when that
  // form stops being read as a missing route: its own message then reaches the person.
  it.each([
    ["the router's sentence", new NexusApiError("NOT_FOUND", `Cannot GET ${COPY}`, 404)],
    ["a path with a prefix", new NexusApiError("NOT_FOUND", `Cannot GET /base${COPY}`, 404)],
    ["a page", new NexusApiError("INVALID_RESPONSE", "Non-JSON response: <html>", 404)]
  ])("shows the first refusal when there is no copy route: %s", async (_label, missing) => {
    copy = missing;
    const { stderr } = await run(argv);

    expect(asked()).toContain(COPY);
    expect(stderr).toContain(NO_EDIT.message);
    expect(stderr).not.toContain(missing.message);
    expect(gitCalls).toEqual([]);
    expect(process.exitCode).toBeGreaterThan(0);
  });
});

describe("git-project clone of a project the caller may not read", () => {
  const NO_READ = new NexusApiError("VIBE_APP_ACCESS_DENIED", "You may not read this.", 403);

  // The creator of a project that serves no app. Reds when the refused read ends the command, and
  // when the name, or a branch nobody knows, comes from anywhere but the pass and the checkout.
  it("copies with a pass, under the name the pass gives", async () => {
    project = NO_READ;
    copy = { ...COPY_ANSWER, gitProjectName: "named-by-the-pass" };
    const { stdout } = await run(CLONE, true);

    expect(asked()).toEqual([PROJECT, COPY]);
    expect(gitCalls[0]?.access.access).toBe("read");
    expect(gitCalls[0]?.argv).not.toContain("--branch");
    expect(gitCalls[0]?.argv.slice(-2)).toEqual([CLONE_URL, "named-by-the-pass"]);
    expect(JSON.parse(stdout)).toMatchObject({
      gitProjectId: ID,
      name: "named-by-the-pass",
      branch: "trunk",
      access: "read"
    });
  });

  // Reds when the option is dropped on this path.
  it("still checks out the branch that was asked for", async () => {
    project = NO_READ;
    const { stdout } = await run([...CLONE, "--branch", "dev"], true);
    const given = gitCalls[0]?.argv ?? [];

    expect(given[given.indexOf("--branch") + 1]).toBe("dev");
    expect(JSON.parse(stdout)).toMatchObject({ branch: "dev" });
  });

  // Reds when the missing route, or a second refusal, takes the place of the first.
  it("shows the refused read against a backend that has no copy route", async () => {
    project = NO_READ;
    copy = new NexusApiError("NOT_FOUND", `Cannot GET ${COPY}`, 404);
    const { stderr } = await run(CLONE);

    expect(stderr).toContain(NO_READ.message);
    expect(stderr).not.toContain("Cannot GET");
    expect(asked()).toEqual([PROJECT, COPY]);
    expect(gitCalls).toEqual([]);
    expect(process.exitCode).toBeGreaterThan(0);
  });

  // Reds when every refused read leads to a pass.
  it.each([
    ["a key without the scope", new NexusApiError("VIBE_APP_KEY_SCOPE_MISSING", "No scope.", 403)],
    ["a switched-off feature", new NexusApiError("FEATURE_DISABLED", "Vibe is off.", 403)],
    ["a 404", new NexusApiError("VIBE_GIT_PROJECT_NOT_FOUND", "No such project.", 404)]
  ])("asks for no pass after %s", async (_label, refusal) => {
    project = refusal;
    const { stderr } = await run(CLONE);

    expect(stderr).toContain(refusal.message);
    expect(asked()).toEqual([PROJECT]);
    expect(gitCalls).toEqual([]);
  });
});

// Reds when the option stops reaching git, and when it is read only after the server is asked.
it("git-project clone passes --depth on, and refuses a bad one before it asks anything", async () => {
  await run([...CLONE, "--depth", "1"]);
  const given = gitCalls[0]?.argv ?? [];
  expect(given[given.indexOf("--depth") + 1]).toBe("1");

  gitCalls.length = 0;
  tenantRequest.mockClear();
  const { stderr } = await run([...CLONE, "--depth", "none"]);
  expect(stderr).toContain("Invalid --depth");
  expect(asked()).toEqual([]);
  expect(gitCalls).toEqual([]);
});

// Reds when git runs before `origin` is read, or when the read is dropped.
it("git-project pull reads origin before git, and stops on another project's clone", async () => {
  assertOriginIsProject.mockImplementation(() => {
    throw new Error("another origin");
  });
  const { stderr } = await run(PULL);

  expect(assertOriginIsProject).toHaveBeenCalledWith("here", CLONE_URL);
  expect(stderr).toContain("another origin");
  expect(gitCalls).toEqual([]);
});
