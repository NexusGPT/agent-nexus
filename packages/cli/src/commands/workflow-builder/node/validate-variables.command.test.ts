import { Command } from "commander";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { EXIT_CODES } from "../../../exit-codes";
import { setJsonMode } from "../../../output";
import { describeStdout } from "../../json-one-document.scan";

/**
 * `workflow node validate-variables` CARRIES ITS VERDICT IN ITS EXIT CODE — BOTH WAYS.
 *
 * Every case drives the REAL registrar through commander with only the SDK
 * client replaced, and reads `process.exitCode` after the parse: a refusal in
 * this package is an ASSIGNMENT, so a bare `reportFailure` that forgot it would
 * print a perfect error document and exit 0. Each failing case is paired with a
 * passing one, because a command that refused unconditionally would satisfy the
 * first half alone. `../../workflow-verdict-exits.test.ts` is the same contract
 * for `workflow validate`, whose shape this command copies.
 */
const { validateNodeVariables } = vi.hoisted(() => ({ validateNodeVariables: vi.fn() }));

vi.mock("../../../client", () => ({
  createClient: () => ({
    v1: { workflowOverview: { workflowOverviewValidateNodeVariables: validateNodeVariables } }
  })
}));

import { registerWorkflowNodeValidateVariablesCommand } from "./validate-variables.command";

const WORKFLOW_ID = "11111111-1111-4111-8111-111111111111";
const NODE_ID = "node-456";
const ARGV = ["node", "validate-variables", WORKFLOW_ID, NODE_ID];

const VALID = {
  nodeId: NODE_ID,
  valid: true,
  references: [{ reference: "{{trigger.body}}", valid: true, strictValid: false }],
  invalidReferences: [],
  // Populated on purpose: the strict rule is report-only, so a strict finding
  // on a node the permissive rule passes must NOT fail the command.
  strictInvalidReferences: [{ reference: "{{trigger.body}}", valid: true, strictValid: false }]
};

const BROKEN = { reference: "{{node-9.output}}", valid: false, strictValid: false };
const INVALID = {
  ...VALID,
  valid: false,
  references: [BROKEN],
  invalidReferences: [BROKEN],
  strictInvalidReferences: [BROKEN]
};

/** Run the real leaf; report what a caller sees: the exit code and stdout. */
async function run(json: boolean): Promise<{ exitCode: number | undefined; stdout: string }> {
  const program = new Command();
  program.name("nexus").exitOverride().option("--json", "Output as JSON");
  registerWorkflowNodeValidateVariablesCommand(program.command("node"), program);

  const before = process.exitCode;
  process.exitCode = undefined;
  if (json) setJsonMode(true);

  const out: string[] = [];
  const log = vi.spyOn(console, "log").mockImplementation((...args: unknown[]) => {
    out.push(args.map((a) => String(a)).join(" "));
  });
  const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
  const write = vi.spyOn(process.stderr, "write").mockImplementation(() => true);

  try {
    await program.parseAsync(["node", "nexus", ...(json ? ["--json"] : []), ...ARGV]);
    return { exitCode: process.exitCode, stdout: out.join("\n") };
  } finally {
    log.mockRestore();
    error.mockRestore();
    write.mockRestore();
    if (json) setJsonMode(false);
    process.exitCode = before;
  }
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("nexus workflow node validate-variables", () => {
  it("asks for the workflow and node it was given", async () => {
    validateNodeVariables.mockResolvedValue(VALID);
    await run(false);
    expect(validateNodeVariables).toHaveBeenCalledWith(WORKFLOW_ID, NODE_ID);
  });

  it("exits NON-ZERO when a reference does not resolve", async () => {
    validateNodeVariables.mockResolvedValue(INVALID);
    expect((await run(false)).exitCode).toBe(EXIT_CODES["remote-error"]);
  });

  it("still exits 0 when every reference resolves", async () => {
    validateNodeVariables.mockResolvedValue(VALID);
    expect((await run(false)).exitCode).toBeUndefined();
  });

  it("does NOT fail on a strict-only finding — the strict rule is report-only", async () => {
    validateNodeVariables.mockResolvedValue(VALID);
    expect(VALID.strictInvalidReferences.length).toBeGreaterThan(0);
    expect((await run(false)).exitCode).toBeUndefined();
  });

  it("puts ONE error document on stdout under --json when it refuses", async () => {
    validateNodeVariables.mockResolvedValue(INVALID);
    const { stdout } = await run(true);
    expect(describeStdout(stdout)).toEqual({ documents: 1, prose: false });
    expect((JSON.parse(stdout) as { error?: { code?: unknown } }).error?.code).toBe(
      "CLI_REMOTE_ERROR"
    );
  });

  it("puts the VERDICT on stdout under --json when the node is valid", async () => {
    validateNodeVariables.mockResolvedValue(VALID);
    const { stdout } = await run(true);
    expect(describeStdout(stdout)).toEqual({ documents: 1, prose: false });
    expect((JSON.parse(stdout) as { valid?: unknown }).valid).toBe(true);
  });
});
