/**
 * `CLI: E2E flows` has two inputs and only one of them is this repository.
 *
 * The flows run against the LIVE host api-staging.gpt.nexus, so the system under
 * test changes when a COMMIT lands and equally when a BACKEND DEPLOY lands — and the
 * backend is deployed from another repository, whose runs this workflow cannot see
 * and is not triggered by. This file pins how `.github/workflows/cli-e2e.yml` covers
 * both: `push` re-tests the trunk after a merge, the 6-hourly `schedule` is the
 * backstop for a backend change with no commit here behind it, and the steps that
 * keep a red legible — the build-identity read BEFORE the flows, the classifier on
 * failure, the reaper on every outcome — are where they must be.
 *
 * Every step and value is read off the PARSED workflow
 * (`@nexusgpt/types-testing/workflow-steps` and `/workflow-triggers`), so a YAML
 * comment quoting a step cannot answer for the step.
 *
 * The classifier compares a green run's backend with this run's by reading both
 * runs' BEFORE reads, so it needs no trigger tied to a deploy — the deploy-window
 * behaviour is proven in `cli-e2e-classify-deploy-window.test.ts`. What this file
 * pins on that side is the precondition the classifier rests on: every run tests
 * `github.sha`, with no trigger whose checked-out commit differs from it.
 */
import * as fs from "node:fs";
import * as path from "node:path";

import { hashCodeLines } from "@nexusgpt/types-testing/hash-comments";
import { type WorkflowStep, workflowSteps } from "@nexusgpt/types-testing/workflow-steps";
import {
  parseConcurrencyBlocks,
  parseTriggerList,
  parseTriggers
} from "@nexusgpt/types-testing/workflow-triggers";
import { describe, expect, it } from "vitest";

const REPO_ROOT = path.resolve(__dirname, "..", "..", "..", "..");
const E2E_FILE = path.join(REPO_ROOT, ".github", "workflows", "cli-e2e.yml");
const CLASSIFIER = path.join(REPO_ROOT, "scripts", "cli-e2e-classify-failure.sh");

const read = (file: string): string => fs.readFileSync(file, "utf8");

const SOURCE = read(E2E_FILE);
const STEPS = workflowSteps(SOURCE, E2E_FILE).map(({ step }) => step);

/** Which of `wanted` the workflow's `on:` does NOT declare, in any spelling GitHub accepts. */
const missingTriggers = (source: string, wanted: readonly string[]): string[] => {
  const declared = parseTriggers(source);
  return wanted.filter((name) => !declared.includes(name));
};

/** Where the step whose name STARTS with `prefix` sits in the job. -1 when absent. */
const stepIndex = (prefix: string): number =>
  STEPS.findIndex((step) => step.name?.startsWith(prefix) === true);

/** The ONE step whose name starts with `prefix`. Throws rather than answering with nothing. */
const step = (prefix: string): WorkflowStep => {
  const own = STEPS.filter((s) => s.name?.startsWith(prefix) === true);
  if (own.length !== 1) throw new Error(`step "${prefix}…": ${own.length} matched`);
  return own[0];
};

/**
 * Resolve a `STRICT_RAG` expression for one `github.event_name`.
 *
 * Deliberately models GitHub's ACTUAL `&&`/`||` semantics rather than the ternary a
 * reader intends: `a && b || c` yields `c` whenever `b` is falsy, so a falsy middle
 * operand silently collapses the expression and the fallback wins on both branches.
 *
 * 🚨 THE MODEL AND THE POLICY ARE SEPARATE ON PURPOSE. GitHub casts a non-empty
 * string to true, so `'0'` is TRUTHY and only `''` collapses the expression — that
 * is what this models. Whether the repo is willing to REST on that cast is asserted
 * separately by the middle-operand arm.
 *
 * `null` for anything it cannot read, and every arm treats `null` as a failure.
 */
function resolveStrictRag(expr: string, eventName: string): string | null {
  if (expr === "") return null;

  // A bare literal — `'1'`, `"0"`, `1`, or `${{ '1' }}`. Same on every event.
  const bare = /^(?:\$\{\{\s*'([^']*)'\s*\}\}|["']?([A-Za-z0-9_-]*)["']?)$/.exec(expr);
  if (bare && (bare[1] !== undefined || bare[2] !== undefined)) {
    return bare[1] ?? bare[2];
  }

  const tern =
    /^\$\{\{\s*github\.event_name\s*(!=|==)\s*'([^']+)'\s*&&\s*'([^']*)'\s*\|\|\s*'([^']*)'\s*\}\}$/.exec(
      expr
    );
  if (!tern) return null;

  const [, op, operand, whenTrue, whenFalse] = tern;
  const matches = eventName === operand;
  const cond = op === "!=" ? !matches : matches;
  if (!cond) return whenFalse;
  // The footgun, modelled: an EMPTY middle operand falls through to the fallback on
  // both branches. Non-empty strings — `'0'` included — are truthy.
  return whenTrue === "" ? whenFalse : whenTrue;
}

describe("cli-e2e.yml triggers", () => {
  it("reads the triggers of an inline-form workflow instead of reporting every one missing", () => {
    // `on: [push, schedule]` and `on: push` are legal YAML; a reader that returned
    // `[]` for them would red the arms below naming triggers that are present.
    expect(missingTriggers("on: [push, schedule]\njobs:\n", ["push", "schedule"])).toEqual([]);
    expect(missingTriggers("on: push\njobs:\n", ["push"])).toEqual([]);
    // Control: a trigger the source really lacks is still reported.
    expect(missingTriggers("on: [push]\njobs:\n", ["push", "schedule"])).toEqual(["schedule"]);
  });

  it("fires on push to main, so a merge is re-tested on the trunk", () => {
    expect(missingTriggers(SOURCE, ["push"])).toEqual([]);
    expect(parseTriggerList(SOURCE, "push", "branches")).toEqual(["main"]);
  });

  it("watches the CLI, the SDK and this workflow on push", () => {
    expect([...parseTriggerList(SOURCE, "push", "paths")].sort()).toEqual(
      [".github/workflows/cli-e2e.yml", "packages/cli/**", "packages/sdk/**"].sort()
    );
  });

  it("reads every trigger list when `on:` is re-spelled as a flow mapping", () => {
    // The lists the arms above assert, written back out as one flow mapping, must read
    // back identical — so the reader and the gate agree on the REAL values.
    const LISTS = [
      ["push", "branches"],
      ["push", "paths"]
    ] as const;
    const real = LISTS.map(([t, k]) => parseTriggerList(SOURCE, t, k));
    for (const list of real) expect(list.length).toBeGreaterThan(0);
    const flow = `on: {push: {${LISTS.map(([, k], i) => `${k}: ${JSON.stringify(real[i])}`).join(", ")}}}\njobs:\n`;
    expect(LISTS.map(([t, k]) => parseTriggerList(flow, t, k))).toEqual(real);
  });

  it("never fires on a pull request, which calls no live service", () => {
    // The flows write to api-staging.gpt.nexus. A check on a pull request must be a
    // function of the change alone, so pr-checks.yml judges a PR and this workflow
    // re-tests the trunk.
    expect(missingTriggers(SOURCE, ["pull_request"])).toEqual(["pull_request"]);
    expect(missingTriggers(SOURCE, ["merge_group"])).toEqual(["merge_group"]);
    // CONTROL: the reader does see a pull_request trigger where one exists.
    expect(
      missingTriggers("on:\n  pull_request:\n    types: [opened]\njobs:\n", ["pull_request"])
    ).toEqual([]);
  });

  it("keeps the schedule as the backstop for a backend change, and a manual dispatch", () => {
    // The backend deploys from another repository and triggers nothing here, so the
    // schedule is what re-runs the flows against a backend that moved.
    expect(missingTriggers(SOURCE, ["schedule", "workflow_dispatch"])).toEqual([]);
  });

  it("keys concurrency per commit and never cancels a run mid-flight", () => {
    // These flows MUTATE staging: cancelling one abandons whatever it created.
    const blocks = parseConcurrencyBlocks(SOURCE, E2E_FILE);
    expect(blocks).toHaveLength(1);
    expect(blocks[0].group).toContain("github.sha");
    expect(blocks[0].cancelInProgress).toBe(false);
  });
});

describe("every run tests github.sha — the commit the classifier compares", () => {
  it("has no trigger whose checked-out commit differs from github.sha", () => {
    // A `workflow_run` run is stamped with the default branch's head while the commit
    // worth testing is the deploy's — the classifier would compare the wrong tree.
    expect(missingTriggers(SOURCE, ["workflow_run"])).toEqual(["workflow_run"]);
  });

  it("checks out the triggering commit, with no `ref` override", () => {
    const checkout = STEPS.filter((s) => s.uses?.startsWith("actions/checkout@") === true);
    expect(checkout).toHaveLength(1);
    expect(checkout[0].with?.ref).toBeUndefined();
  });

  it("classifies against GITHUB_SHA, with nothing in the workflow overriding it", () => {
    const exec = hashCodeLines(read(CLASSIFIER)).join("\n");
    expect(exec).toMatch(/^THIS_SHA="\$\{GITHUB_SHA:\?/m);
    // CONTROL on the reader: the line the arm above matches is CODE, not a comment.
    expect(exec).not.toMatch(/^#/m);
    expect(hashCodeLines(SOURCE).join("\n")).not.toContain("CLI_E2E_SHA");
  });
});

describe("a red says WHICH cause it was, and the org gets vacuumed either way", () => {
  it("classifies a failure, only on failure, and cannot itself turn the run red", () => {
    const classify = step("Classify the failure");
    expect(classify.if).toMatch(/^\$\{\{\s*failure\(\)\s*\}\}$/);
    expect(classify["continue-on-error"]).toBe(true);
    expect(classify.run?.trim()).toBe("bash scripts/cli-e2e-classify-failure.sh");
  });

  it("hands the classifier a token that can read this repository's run history", () => {
    expect(step("Classify the failure").env?.GH_TOKEN).toBe("${{ github.token }}");
  });

  it("reads the backend build identity BEFORE the flows — a bracket, not a sample", () => {
    // Equal shas on both sides mean one backend served the whole run; unequal shas
    // ARE the deploy. The BEFORE read is also what a LATER failure reads back out of
    // this run's log, to compare backends across runs.
    const record = step("Record the backend build identity");
    expect(record.run?.trim()).toBe("bash scripts/cli-e2e-classify-failure.sh --record");
    // It runs on a green run too, and must not be able to red it.
    expect(record["continue-on-error"]).toBe(true);
    expect(record.if).toMatch(/^\$\{\{\s*!cancelled\(\)\s*\}\}$/);
  });

  it("keeps that read ABOVE the flows — below them it is a fake bracket that reads green", () => {
    // 🚨 THE ORDER IS THE ASSERTION. Moved below the flows the step still runs and
    // still exits 0 — and the classifier then compares two POST-suite reads, which
    // agree, and reports that the environment held still.
    const preflight = stepIndex("Record the backend build identity");
    const flowA = stepIndex("Flow A");
    const classify = stepIndex("Classify the failure");

    // The control: the resolver found all three rather than returning -1.
    expect(preflight).toBeGreaterThan(-1);
    expect(flowA).toBeGreaterThan(-1);
    expect(classify).toBeGreaterThan(-1);

    expect(preflight).toBeLessThan(flowA);
    expect(flowA).toBeLessThan(classify);
  });

  it("reaps orphans on EVERY outcome — the run that leaked is usually the run that failed", () => {
    const reap = step("Reap stale");
    expect(reap.if).toMatch(/^\$\{\{\s*always\(\)/);
    expect(reap.run).toContain("scripts/cli-e2e-reap-orphans.mjs");
    expect(reap.run).toContain("--apply");
  });

  it("both scripts exist", () => {
    // A step naming a missing script fails at run time, in a job that only runs on a
    // merge or a schedule — where nobody is watching.
    for (const rel of ["scripts/cli-e2e-classify-failure.sh", "scripts/cli-e2e-reap-orphans.mjs"]) {
      expect(fs.existsSync(path.join(REPO_ROOT, rel)), `${rel} is missing`).toBe(true);
    }
  });
});

/**
 * Flow C's canary is the only assertion in this suite about what the product
 * ANSWERED rather than whether the contract chain round-trips, and
 * 03-knowledge-attach.sh leaves it behind `${STRICT_RAG:-0}` — opt-in, so unset means
 * the retrieval half is asserted NOWHERE. Where the switch is ARMED is a property of
 * the workflow, and that is what these arms pin.
 *
 * 🚨 THE TWO DIRECTIONS ARE SEPARATE ASSERTIONS ON PURPOSE, because one mutant kills
 * each and neither kills both: an arm reading only "STRICT_RAG is set" survives
 * arming it on `pull_request` too; an arm reading only "off on pull_request" survives
 * setting it to '0' everywhere.
 *
 * The expression is read off the Flow C STEP, so moving it to the job's `env:` reds
 * these arms: the switch has exactly one reader, and a job-level value would also
 * reach the reseed, classifier and reaper steps.
 */
describe("Flow C's retrieval canary is armed where a red is actionable", () => {
  const expr = step("Flow C").env?.STRICT_RAG ?? "";

  it("arms the canary on every event that is not a pull_request", () => {
    for (const event of ["schedule", "push", "workflow_dispatch"]) {
      expect(resolveStrictRag(expr, event), `STRICT_RAG on ${event}`).toBe("1");
    }
    // A trigger nobody has added yet must arm too — what a negative condition buys.
    expect(resolveStrictRag(expr, "merge_group"), "a future trigger must arm").toBe("1");
  });

  it("leaves it OFF on pull_request, where a flaky red costs the check itself", () => {
    expect(resolveStrictRag(expr, "pull_request")).toBe("0");
  });

  it("keeps the TRUTHY literal in the middle operand — `a && b || c` collapses", () => {
    // A POLICY arm. `== 'pull_request' && '0' || '1'` is the same rule written
    // inside-out: correct if — and only if — `'0'` casts to true. Keep the literal
    // that is truthy under every reading in the position that decides.
    const tern =
      /^\$\{\{\s*github\.event_name\s*(?:!=|==)\s*'[^']+'\s*&&\s*'([^']*)'\s*\|\|\s*'[^']*'\s*\}\}$/.exec(
        expr
      );
    if (tern === null) {
      expect(
        resolveStrictRag(expr, "push"),
        `STRICT_RAG is neither a ternary nor a readable literal: ${expr}`
      ).not.toBeNull();
      return;
    }
    expect(tern[1], "the truthy literal must be the MIDDLE operand").not.toBe("");
    expect(tern[1], "the truthy literal must be the MIDDLE operand").not.toBe("0");
  });

  it("resolves to a value the shell gate can actually read", () => {
    // The flow compares `${STRICT_RAG:-0}` against "1"; anything else is silently OFF.
    for (const event of ["pull_request", "schedule", "push"]) {
      expect(["0", "1"]).toContain(resolveStrictRag(expr, event));
    }
    const gate = read(path.join(REPO_ROOT, "packages/cli/test/e2e/03-knowledge-attach.sh"));
    expect(gate, "the gate this variable feeds must still read it").toContain(
      '"${STRICT_RAG:-0}" == "1"'
    );
  });

  it("the resolver BRANCHES, collapses and can say no — controls, on coined input", () => {
    // 🚨 EVERY ASSERTION HERE IS ON SYNTHETIC INPUT, so this arm's kill set cannot
    // swallow the arms above.
    expect(resolveStrictRag("${{ github.event_name != 'push' && '1' || '0' }}", "push")).toBe("0");
    expect(resolveStrictRag("${{ github.event_name != 'push' && '1' || '0' }}", "schedule")).toBe(
      "1"
    );
    expect(resolveStrictRag("${{ github.event_name == 'push' && '1' || '0' }}", "push")).toBe("1");
    expect(resolveStrictRag("${{ github.event_name == 'push' && '' || '9' }}", "push")).toBe("9");
    expect(resolveStrictRag("${{ github.event_name == 'push' && '0' || '9' }}", "push")).toBe("0");
    expect(resolveStrictRag("", "push")).toBeNull();
    expect(resolveStrictRag("${{ github.actor != 'nobody' }}", "push")).toBeNull();
    // The extractor found a real expression rather than "".
    expect(expr, "STRICT_RAG must be present in the Flow C step").not.toBe("");
  });
});
