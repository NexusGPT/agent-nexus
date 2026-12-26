/**
 * Flow C records WHY it failed, and the record reaches the classifier.
 *
 * The flow itself needs a live staging host, so this file runs the two pieces
 * that decide the record — `record_failure_class` and the Step 9 block that
 * picks between `tool-declined` and `canary-missing-after-tool-call` — out of
 * the script's own text, under bash and the real `jq`. What only a live run can
 * prove is that Flow C reaches those lines on staging and that the runner keeps
 * the file between its step and the classify step.
 */
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import * as path from "node:path";

import { stripHashComments } from "@nexusgpt/types-testing/hash-comments";
import { type WorkflowStep, workflowSteps } from "@nexusgpt/types-testing/workflow-steps";
import { describe, expect, it } from "vitest";

import { execFileAsync, spawnAsync } from "./support/child-process-async";

const REPO_ROOT = path.resolve(__dirname, "..", "..", "..", "..");
const FLOW = readFileSync(
  path.join(REPO_ROOT, "packages", "cli", "test", "e2e", "03-knowledge-attach.sh"),
  "utf8"
);
const WORKFLOW_FILE = path.join(REPO_ROOT, ".github", "workflows", "cli-e2e.yml");
const WORKFLOW = readFileSync(WORKFLOW_FILE, "utf8");

/** A slice of the flow's text between two literal markers, markers included. */
function slice(from: string, to: string): string {
  const start = FLOW.indexOf(from);
  expect(start, `marker not found: ${from}`).toBeGreaterThan(-1);
  const end = FLOW.indexOf(to, start);
  expect(end, `end marker not found: ${to}`).toBeGreaterThan(start);
  return FLOW.slice(start, end + to.length);
}

const RECORDER = slice("record_failure_class() {", "\n}");

/**
 * Run an extracted block under bash and read what it decided: its exit status
 * (-1 when bash could not be started at all), its stderr, and the class record
 * it left behind, if any.
 */
async function runRecordingBlock(
  script: string,
  classFile: string
): Promise<{ status: number; record: unknown; stderr: string }> {
  const result = await spawnAsync("bash", ["-c", script]);
  const record = existsSync(classFile) ? JSON.parse(readFileSync(classFile, "utf8")) : null;
  return { status: result.status ?? -1, record, stderr: result.stderr };
}
/** Step 9's canary check, from its `jq -e` to the `exit 1` that ends it. */
const STEP9 = slice("  if ! jq -e '", "    exit 1\n  fi");

/**
 * Run Step 9's real block against one session dump. Returns the class record
 * AND the stderr it printed — the record is what the classifier reads, the
 * stderr is what a person reads, and the two are asserted separately because
 * they were allowed to disagree once already.
 */
function step9(
  session: unknown,
  toolRows: number
): Promise<{ status: number; record: unknown; stderr: string }> {
  const dir = mkdtempSync(path.join(tmpdir(), "flow-c-class-"));
  const sessionFile = path.join(dir, "session.json");
  const classFile = path.join(dir, "class.json");
  writeFileSync(sessionFile, JSON.stringify(session));
  const script = [
    "set -euo pipefail",
    `FAILURE_CLASS_FILE=${JSON.stringify(classFile)}`,
    `SESSION_GET_JSON=${JSON.stringify(sessionFile)}`,
    `TOOL_ROWS=${toolRows}`,
    "ASK_USED=3",
    RECORDER,
    STEP9,
    "exit 0"
  ].join("\n");
  return runRecordingBlock(script, classFile);
}

const reply = (text: string): unknown => ({ messages: [{ type: "AI", content: text }] });

describe("Step 9 records which of its two failures it was", () => {
  it("CONTROL — the extracted pieces are the real ones, not empty text", () => {
    expect(RECORDER).toContain('jq -n --arg class "$1"');
    expect(STEP9).toContain('contains("teal")');
  });

  it("records tool-declined when no attempt called the tool", async () => {
    const { status, record } = await step9(reply("I don't know."), 0);
    expect(status).toBe(1);
    expect(record).toEqual({ flow: "C", class: "tool-declined", attempts: 3, toolCalls: 0 });
  });

  it("records canary-missing-after-tool-call when the tool WAS called", async () => {
    const { status, record } = await step9(reply("It is blue."), 2);
    expect(status).toBe(1);
    expect(record).toEqual({
      flow: "C",
      class: "canary-missing-after-tool-call",
      attempts: 3,
      toolCalls: 2
    });
  });

  it("records nothing when the canary is present", async () => {
    const { status, record } = await step9(reply("The sky is teal."), 1);
    expect(status).toBe(0);
    expect(record).toBeNull();
  });

  /**
   * The class file reaches the classifier; stderr reaches the person. Both
   * Step 9 classes used to print ONE shared sentence, so a reader of the log
   * could not tell "the agent never searched" (the one class this flow calls
   * probabilistic) from "the agent searched and the answer still lost the
   * canary" (a defect no re-run clears). One arm per class, so a failure says
   * WHICH diagnosis regressed rather than one blanket red.
   */
  it("tool-declined tells the reader the agent NEVER SEARCHED", async () => {
    const { stderr } = await step9(reply("I don't know."), 0);
    expect(stderr).toContain("canary token 'teal' missing");
    expect(stderr).toContain("NEVER SEARCHED");
    expect(stderr).not.toContain("DID SEARCH");
  });

  it("canary-missing-after-tool-call tells the reader the agent DID SEARCH", async () => {
    const { stderr } = await step9(reply("It is blue."), 2);
    expect(stderr).toContain("canary token 'teal' missing");
    expect(stderr).toContain("DID SEARCH");
    expect(stderr).not.toContain("NEVER SEARCHED");
  });

  it("CONTROL — the two diagnoses are not the same text", async () => {
    const declined = (await step9(reply("I don't know."), 0)).stderr;
    const afterTool = (await step9(reply("It is blue."), 2)).stderr;
    expect(declined).not.toBe("");
    expect(afterTool).not.toBe("");
    expect(declined).not.toBe(afterTool);
  });

  it("writes nothing when no file is named — a local run", async () => {
    const out = await execFileAsync("bash", [
      "-c",
      [
        "set -euo pipefail",
        'FAILURE_CLASS_FILE=""',
        RECORDER,
        "record_failure_class x 1 0",
        "echo ok"
      ].join("\n")
    ]);
    expect(out.trim()).toBe("ok");
  });
});

/**
 * Step 7's whole block — the probe classifier, the loop and its three FAIL arms —
 * run out of the script's own text against a stubbed `nx`. Budget 0 means one
 * probe and no sleep. The stub stands in for the NETWORK only: what it prints is
 * the CLI's real `--json` error envelope, captured from a staging run, and
 * everything downstream of it is the shipped code.
 */
const STEP7 = slice("retrieval_probe_classify() {", 'continuing"\nfi');

const ZE_503 = JSON.stringify({
  error: {
    message: 'API error (503): Zero Entropy API error: "ZeroEntropy inference is unavailable."',
    hint: null,
    code: "HTTP_503"
  }
});

function step7(stub: { stdout: string; stderr?: string; rc: number }): Promise<{
  status: number;
  record: unknown;
  stderr: string;
}> {
  const dir = mkdtempSync(path.join(tmpdir(), "flow-c-step7-"));
  const classFile = path.join(dir, "class.json");
  writeFileSync(path.join(dir, "out"), stub.stdout);
  writeFileSync(path.join(dir, "err"), stub.stderr ?? "");
  const script = [
    "set -euo pipefail",
    `FAILURE_CLASS_FILE=${JSON.stringify(classFile)}`,
    `QUERY_JSON=${JSON.stringify(path.join(dir, "coll-query.json"))}`,
    `QUERY_ERR=${JSON.stringify(path.join(dir, "coll-query.stderr"))}`,
    "COLL_ID=c1",
    "STRICT_RAG=1",
    "RETRIEVAL_BUDGET_SECONDS=0",
    "stamp() { :; }",
    `nx() { cat ${JSON.stringify(path.join(dir, "out"))}; cat ${JSON.stringify(path.join(dir, "err"))} >&2; return ${stub.rc}; }`,
    RECORDER,
    STEP7,
    "exit 0"
  ].join("\n");
  return runRecordingBlock(script, classFile);
}

describe("Step 7 names WHY the canary was not retrievable", () => {
  it("CONTROL — the extracted block is the real loop, not empty text", () => {
    expect(STEP7).toContain("nx collection query");
    expect(STEP7).toContain("record_failure_class retrieval-provider-5xx");
  });

  it("a retrieval 503 stays RED", async () => {
    expect((await step7({ stdout: ZE_503, stderr: "Error: API error (503)", rc: 1 })).status).toBe(
      1
    );
  });

  it("a retrieval 503 records retrieval-provider-5xx with the server's own line", async () => {
    const { record } = await step7({ stdout: ZE_503, rc: 1 });
    expect(record).toEqual({
      flow: "C",
      class: "retrieval-provider-5xx",
      attempts: 0,
      toolCalls: 0,
      detail:
        'HTTP 503: API error (503): Zero Entropy API error: "ZeroEntropy inference is unavailable."'
    });
  });

  it("a retrieval 503 tells the reader RETRIEVAL PROVIDER DOWN, never 'never became retrievable'", async () => {
    const { stderr } = await step7({ stdout: ZE_503, rc: 1 });
    expect(stderr).toContain("RETRIEVAL PROVIDER DOWN");
    expect(stderr).toContain("ZeroEntropy inference is unavailable.");
    expect(stderr).not.toContain("never became retrievable");
  });

  it("reads the status from the message when the API sent its own code", async () => {
    const internal = JSON.stringify({
      error: { message: "API error (500): Internal server error", hint: null, code: "INTERNAL" }
    });
    const { record } = await step7({ stdout: internal, rc: 1 });
    expect(record).toMatchObject({
      class: "retrieval-provider-5xx",
      detail: expect.stringMatching(/^HTTP 500: /)
    });
  });

  it("an answer WITHOUT the canary stays RED as retrieval-timeout — the indexing verdict", async () => {
    const { status, record, stderr } = await step7({
      stdout: JSON.stringify({ success: true, results: [{ content: "the sky is blue" }] }),
      rc: 0
    });
    expect(status).toBe(1);
    expect(record).toEqual({ flow: "C", class: "retrieval-timeout", attempts: 0, toolCalls: 0 });
    expect(stderr).toContain("never became retrievable");
    expect(stderr).not.toContain("RETRIEVAL PROVIDER DOWN");
  });

  it("a 4xx is a probe ERROR, not a provider outage, and stays RED", async () => {
    const forbidden = JSON.stringify({
      error: { message: "API error (403): nope", hint: null, code: "FORBIDDEN" }
    });
    const { status, record } = await step7({ stdout: forbidden, rc: 1 });
    expect(status).toBe(1);
    expect(record).toMatchObject({
      class: "retrieval-probe-error",
      detail: "HTTP 403, exit 1: API error (403): nope"
    });
  });

  it("a CLI crash with no envelope keeps its first stderr line and stays RED", async () => {
    const { status, record } = await step7({
      stdout: "",
      stderr: "\nTypeError: boom\n  at x.js:1",
      rc: 2
    });
    expect(status).toBe(1);
    expect(record).toMatchObject({
      class: "retrieval-probe-error",
      detail: "HTTP none, exit 2: TypeError: boom"
    });
  });

  it("CONTROL — the canary present passes and records nothing", async () => {
    const { status, record } = await step7({
      stdout: JSON.stringify({ results: [{ content: "The sky is TEAL." }] }),
      rc: 0
    });
    expect(status).toBe(0);
    expect(record).toBeNull();
  });
});

describe("every classified FAIL records its class first", () => {
  const code = stripHashComments(FLOW);

  it("records retrieval-timeout before Step 7's FAIL, and no-reply before the reply FAIL", () => {
    expect(code).toMatch(
      /record_failure_class retrieval-timeout 0 0\n\s+echo "FAIL: STRICT_RAG=1 but the canary never became retrievable/
    );
    expect(code).toMatch(
      /record_failure_class no-reply "\$\{ASK_USED\}" "\$\{TOOL_ROWS\}"\n\s+echo "FAIL: STRICT_RAG=1 but no AI reply/
    );
  });

  it("records Step 7's two never-measured classes before their FAILs", () => {
    expect(code).toMatch(
      /record_failure_class retrieval-provider-5xx 0 0 "[^"\n]*"\n\s+echo "FAIL: STRICT_RAG=1 and RETRIEVAL PROVIDER DOWN/
    );
    expect(code).toMatch(
      /record_failure_class retrieval-probe-error 0 0 "[^\n]*"\n\s+echo "FAIL: STRICT_RAG=1 and the retrieval probe ERRORED/
    );
  });

  it("removes an earlier file before the flow can fail, so a record is always this run's", () => {
    const removeAt = code.indexOf('rm -f "${FAILURE_CLASS_FILE}"');
    expect(removeAt).toBeGreaterThan(-1);
    expect(removeAt).toBeLessThan(code.indexOf("record_failure_class retrieval-timeout"));
    expect(removeAt).toBeLessThan(code.indexOf('echo "FAIL: document create-text'));
  });
});

describe("the record survives into the classify step", () => {
  /**
   * Read off the PARSED workflow, so a YAML comment quoting a value cannot answer
   * for the value, and a step's `env:` is exactly the mapping GitHub hands it.
   */
  const steps = workflowSteps(WORKFLOW, WORKFLOW_FILE).map(({ step }) => step);

  /**
   * The ONE step whose `name:` is `name`, WHOLE. It throws on zero matches rather
   * than answering with nothing: every `toBe(classify)` comparison below would pass
   * as `undefined === undefined` over a renamed step. It throws on two for the same
   * reason pointed the other way.
   */
  const stepNamed = (name: string): WorkflowStep => {
    const own = steps.filter((step) => step.name === name);
    if (own.length !== 1) {
      throw new Error(
        `the step "${name}" is gone, or is declared more than once: ${own.length} matched`
      );
    }
    return own[0];
  };
  const fileOf = (step: WorkflowStep, key = "CLI_E2E_FLOW_C_CLASS_FILE"): string =>
    step.env?.[key] ?? "";

  const FLOW_A = "Flow A — hello-agent";
  const FLOW_B = "Flow B — workflow-attach";
  const FLOW_C = "Flow C — knowledge-attach";
  const CLASSIFY = "Classify the failure — repo change or environment change";

  it("names the SAME file on Flow C's step and on the classify step", () => {
    const flow = fileOf(stepNamed(FLOW_C));
    const classify = fileOf(stepNamed(CLASSIFY));
    expect(flow).toContain("runner.temp");
    expect(classify).toBe(flow);
  });

  /**
   * The diagnostic dump is the classifier's ONLY input that says what the flows
   * actually received, as opposed to what the run's metadata says — it is what
   * separates a third-party outage from "the commit is the suspect".
   *
   * 🔴 IT IS WIRED BY A PATH REPEATED IN FOUR PLACES, AND A DRIFT BETWEEN THEM
   * FAILS SILENTLY IN THE WORST DIRECTION. The classifier finds no dump, reports
   * `no diagnostic dump was written`, and falls through to the tree-and-backend
   * comparison — the REPO verdict the mechanism exists to stop, arrived at with
   * nothing red. `runner.temp` does not resolve at job level, so one shared
   * declaration is not available; this is what holds the four together instead.
   */
  it("names the SAME dump file on every flow step and on the classify step", () => {
    const KEY = "CLI_E2E_DIAGNOSTIC_DUMP_FILE";
    const classify = fileOf(stepNamed(CLASSIFY), KEY);

    expect(classify).toContain("runner.temp");
    for (const flow of [FLOW_A, FLOW_B, FLOW_C]) {
      expect(fileOf(stepNamed(flow), KEY), flow).toBe(classify);
    }
  });

  it("hands the classifier every step outcome it gates the class on", () => {
    const env = stepNamed(CLASSIFY).env ?? {};
    for (const [key, id] of [
      ["OUTCOME_FLOW_A", "flow_a"],
      ["OUTCOME_FLOW_B", "flow_b"],
      ["OUTCOME_FLOW_C", "flow_c"],
      ["OUTCOME_RESEED", "reseed"]
    ]) {
      expect(env[key], key).toBe(`\${{ steps.${id}.outcome }}`);
      expect(
        steps.filter((step) => step.id === id),
        `step id ${id} must exist exactly once`
      ).toHaveLength(1);
    }
  });

  it("refuses a step name that is not there, rather than answering with nothing", () => {
    expect(() => stepNamed(`${CLASSIFY} (renamed)`)).toThrow(/is gone/);
    // A whole-name match: a prefix of a real step's name is not that step.
    expect(() => stepNamed("Flow A")).toThrow(/is gone/);
  });
});
