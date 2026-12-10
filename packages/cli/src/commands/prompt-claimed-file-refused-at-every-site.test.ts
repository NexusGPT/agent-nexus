import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { Command } from "commander";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

import { EXIT_CODES } from "../exit-codes";

/**
 * EVERY `--prompt <file-or-->` SITE REFUSES A CLAIMED FILE IT CANNOT READ.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * WHY THIS FILE EXISTS BESIDE `util/prompt-file-input.test.ts`
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * That file proves the HELPER refuses. It cannot prove any command CALLS it — a
 * helper wired at three of four sites passes every arm there while the fourth
 * goes on sending the path as the prompt. These arms are per SITE for exactly
 * that reason: reverting ONE call site to `resolveInputValue` reds that site's
 * arms and leaves the other three green, so the kill set names the site rather
 * than the change.
 *
 * ── WHAT EACH TRIPLE ASSERTS ────────────────────────────────────────────────
 *
 * A REFUSAL arm asserts two things, in this order: the invalid-input exit code,
 * and that NOTHING reached the wire. Both halves are needed and the order is
 * load-bearing — a failing assertion throws and aborts the rest of its own
 * `it`, so with the silence first a refusal that printed a document and exited
 * 0 would score the silence and leave the code unread, which is the defect
 * `prompt-refuses-with-the-invalid-input-code.test.ts` was written for.
 *
 * TWO CONTROL arms per site, because the refusal arm alone is satisfied by a
 * site that refuses EVERY `--prompt` value. One sends a literal and one sends a
 * `.md` path that DOES resolve; between them they pin that the gate narrowed to
 * the unreadable case and nothing else. `--prompt ./prompt.md` is the form this
 * CLI's own help examples use, so the second control is the documented path.
 */

/**
 * The ids live in the HOISTED block, not in a `const` below the mock.
 *
 * `vi.mock`'s factory is lifted above every import, and the factory's bodies
 * read these to build the responses `printSuccess` prints — so a plain `const`
 * declared after it is `no-use-before-define` to the linter and a TDZ question
 * at runtime. `vi.hoisted` is the one place that is above the factory by
 * construction, which settles both.
 */
const { agentCreate, agentUpdate, taskCreate, taskUpdate, AGENT_ID, TASK_ID } = vi.hoisted(() => ({
  agentCreate: vi.fn(),
  agentUpdate: vi.fn(),
  taskCreate: vi.fn(),
  taskUpdate: vi.fn(),
  AGENT_ID: "11111111-1111-4111-8111-111111111111",
  TASK_ID: "22222222-2222-4222-8222-222222222222"
}));

/**
 * A PARTIAL mock, and the `importOriginal` is load-bearing.
 *
 * A factory returning `{ createClient }` alone REPLACES the module, so every
 * other export of `../client` becomes undefined — and registering the TASK tree
 * reaches one: `commands/task/_shared/execute-default-timeout.ts` calls
 * `seconds(...)` at MODULE scope, so the import throws before a single arm runs.
 *
 * 🔴 THAT FAILS AS A FAILED SUITE, NOT AS A FAILED ARM. vitest reported
 * `Test Files 3 failed` with ZERO of this file's arms executed, which scores
 * identically to a file whose arms all passed on an exit-code reading. The
 * sibling `agent-update-prompt-publish.test.ts` uses this same partial form and
 * never hit it, because it registers only the AGENT tree.
 */
vi.mock("../client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../client")>()),
  createClient: () => ({
    agents: {
      create: (body: Record<string, unknown>) => {
        agentCreate(body);
        return Promise.resolve({ id: AGENT_ID, firstName: "Ada", lastName: "Lovelace" });
      },
      update: (id: string, body: Record<string, unknown>) => {
        agentUpdate(id, body);
        return Promise.resolve({ id });
      }
    },
    skills: {
      createTask: (body: Record<string, unknown>) => {
        taskCreate(body);
        return Promise.resolve({ id: TASK_ID, name: "Classify", kind: "GENERATIVE" });
      },
      updateTask: (id: string, body: Record<string, unknown>) => {
        taskUpdate(id, body);
        return Promise.resolve({
          id,
          name: "Classify",
          kind: "GENERATIVE",
          versionId: null,
          versionCreatedAt: null
        });
      }
    }
  })
}));

import { registerAgentCommands } from "./agent";
import { registerTaskCommands } from "./task";

const dir = mkdtempSync(path.join(tmpdir(), "nex-4453-sites-"));

/** A `.md` path under a real directory that nothing created. */
const MISSING_MD = path.join(dir, "no-such-system-prompt.md");

/** A `.md` path that DOES resolve, and the contents it holds. */
const REAL_MD = path.join(dir, "real-system-prompt.md");
const REAL_MD_BODY = "You are a meticulous release engineer.";
writeFileSync(REAL_MD, `${REAL_MD_BODY}\n`);

const realExitCode = process.exitCode;

afterAll(() => {
  rmSync(dir, { recursive: true, force: true });
  process.exitCode = realExitCode;
});

/** Run one invocation against a fresh root program, with both channels swallowed. */
async function run(argv: string[]): Promise<void> {
  const program = new Command();
  program
    .name("nexus")
    .option("--json", "Output as JSON")
    .option("--api-key <key>", "Override API key for this invocation")
    .option("--base-url <url>", "Override API base URL");
  registerAgentCommands(program);
  registerTaskCommands(program);

  const outSpy = vi.spyOn(console, "log").mockImplementation(() => {});
  const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  try {
    await program.parseAsync(["node", "nexus", ...argv]);
  } finally {
    outSpy.mockRestore();
    errSpy.mockRestore();
  }
}

/**
 * Every site: the argv prefix it needs, the spy watching its wire, and an
 * assertion that the prompt arrived there.
 *
 * `expectPrompt` is a `toHaveBeenCalledWith` rather than an index into
 * `mock.calls`, so it needs no cast and it pins the POSITIONAL id on the two
 * update sites as well — a handler that sent the right body against the wrong
 * id would pass an index-based arm.
 */
const SITES = [
  {
    name: "agent create",
    argv: ["agent", "create", "--first-name", "Ada", "--last-name", "Lovelace", "--role", "A"],
    wire: agentCreate,
    expectPrompt: (prompt: string): void => {
      expect(agentCreate).toHaveBeenCalledWith(expect.objectContaining({ prompt }));
    }
  },
  {
    name: "agent update",
    argv: ["agent", "update", AGENT_ID],
    wire: agentUpdate,
    expectPrompt: (prompt: string): void => {
      expect(agentUpdate).toHaveBeenCalledWith(AGENT_ID, expect.objectContaining({ prompt }));
    }
  },
  {
    name: "task create",
    argv: [
      "task",
      "create",
      "--name",
      "Classify",
      "--model-name",
      "gpt-4o",
      "--model-provider",
      "OPEN_AI"
    ],
    wire: taskCreate,
    expectPrompt: (prompt: string): void => {
      expect(taskCreate).toHaveBeenCalledWith(expect.objectContaining({ prompt }));
    }
  },
  {
    name: "task update",
    argv: ["task", "update", TASK_ID],
    wire: taskUpdate,
    expectPrompt: (prompt: string): void => {
      expect(taskUpdate).toHaveBeenCalledWith(TASK_ID, expect.objectContaining({ prompt }));
    }
  }
] as const;

beforeEach(() => {
  vi.clearAllMocks();
  // The refusals ASSIGN `process.exitCode`, so it has to start unset or an
  // earlier arm's code satisfies a later arm's assertion.
  process.exitCode = undefined;
});

describe("--prompt naming a claimed file that cannot be read", () => {
  it("CONTROL — the roster is the four resolver sites, and nothing has been dropped", () => {
    // Without this, deleting a `SITES` entry silently removes that site's three
    // arms and the file still reads green — the short-population defect, where
    // the corpus is the roster rather than the corpus of files.
    expect(SITES.map((site) => site.name)).toEqual([
      "agent create",
      "agent update",
      "task create",
      "task update"
    ]);
  });

  for (const site of SITES) {
    describe(site.name, () => {
      it("REFUSES, and sends nothing", async () => {
        // FAILS IF: this one call site is reverted to `resolveInputValue`. The
        // path then resolves to itself, the request is sent, and both halves
        // below red — the exit code is unset and the wire carries a call.
        await run([...site.argv, "--prompt", MISSING_MD]);

        expect(process.exitCode).toBe(EXIT_CODES["invalid-input"]);
        expect(site.wire).not.toHaveBeenCalled();
      });

      it("CONTROL — a LITERAL prompt still reaches the wire unchanged", async () => {
        // FAILS IF: the gate is widened past the extension test, or this site
        // starts refusing unconditionally. This is the arm that separates "the
        // site refuses a bad path" from "the site refuses everything".
        await run([...site.argv, "--prompt", "You are helpful"]);

        expect(process.exitCode).toBeUndefined();
        expect(site.wire).toHaveBeenCalledTimes(1);
        site.expectPrompt("You are helpful");
      });

      it("CONTROL — a .md path that DOES resolve sends the file's CONTENTS, trimmed", async () => {
        // FAILS IF: the claimed branch refuses unconditionally, returns the
        // value, or drops its `.trim()`. The working half of the feature, per
        // site, so a refusing gate cannot pass this file by refusing everything.
        await run([...site.argv, "--prompt", REAL_MD]);

        expect(process.exitCode).toBeUndefined();
        expect(site.wire).toHaveBeenCalledTimes(1);
        site.expectPrompt(REAL_MD_BODY);
      });
    });
  }
});
