/**
 * BOTH STEPS THAT ACT ON A FAILED PIN GATE CARRY THE WHOLE GUARD, EACH ON ITS OWN.
 *
 * `.github/workflows/mirror-public-packages.yml` decides a CLI release's fate in two steps
 * that read the same verdict:
 *
 *   - "Withhold the CLI release tag…" drops the `cli-v` tag before the push, so an
 *     unverified pin is not published;
 *   - "Fail the run when the CLI release…" turns the withheld release into a red run, so
 *     somebody is told.
 *
 * Each step's `if:` is written as a NEGATIVE — the verdict is neither `current` nor
 * `not-applicable` — so an ABSENT verdict (the gate step killed, or never reached)
 * withholds and pages too. A `toContain` over the whole file is satisfied while EITHER
 * step still spells both negatives, so a withhold guard rewritten to `== 'behind'` would
 * pass it and publish a release whose verdict is `unchecked`.
 *
 * So this reads each step off the PARSED workflow (`@nexusgpt/types-testing/workflow-steps`,
 * on js-yaml), by name, and requires every conjunct in each step's own `if:`. The gate step
 * itself (`id: publish_pin`) is read the same way: its skip and its invocation at statement
 * position in its `run:` shell code, its token as a parsed `env` value, and the job outputs
 * the alert job reads as parsed values. A `#` comment that keeps the old text beside a broken
 * line satisfies none of these reads.
 *
 * `publish-pin-gate.test.ts` owns what `check-publish-pin.ts` decides; this file owns where
 * the workflow acts on that decision.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  parseWorkflow,
  runsStatement,
  workflowSteps
} from "@nexusgpt/types-testing/workflow-steps";
import { describe, expect, it } from "vitest";

const REPO_ROOT = join(__dirname, "..", "..", "..", "..");
const WORKFLOW_PATH = ".github/workflows/mirror-public-packages.yml";

/** The two steps that act on the verdict. Each must exist exactly once. */
const GUARDED_STEPS = [
  "Withhold the CLI release tag when the pin gate did not pass",
  "Fail the run when the CLI release did not pass the pin gate"
] as const;

/**
 * The conjuncts every guarded step's `if:` must hold, each as a top-level `&&` term.
 * A term inside an `||` is not one, so a guard loosened that way reds too.
 */
const REQUIRED_CONJUNCTS = [
  "inputs.dry_run != true",
  "steps.publish_pin.outputs.verdict != 'current'",
  "steps.publish_pin.outputs.verdict != 'not-applicable'"
] as const;

/** An `if:` as its top-level `&&` terms, whitespace-normalised, `${{ }}` unwrapped. */
const conjunctsOf = (condition: string): string[] =>
  condition
    .trim()
    .replace(/^\$\{\{([\s\S]*)\}\}$/, "$1")
    .split("&&")
    .map((term) => term.replace(/\s+/g, " ").trim())
    .filter((term) => term.length > 0);

const workflowText = readFileSync(join(REPO_ROOT, WORKFLOW_PATH), "utf8");
const steps = workflowSteps(workflowText, WORKFLOW_PATH);

describe("the CLI publish-pin guard holds on each step that acts on it", () => {
  it("finds each guarded step exactly once", () => {
    const counts = GUARDED_STEPS.map(
      (name) => `${name}: ${steps.filter(({ step }) => step.name === name).length}`
    );
    expect(counts).toEqual(GUARDED_STEPS.map((name) => `${name}: 1`));
  });

  it("requires every conjunct of the guard in EACH step's own if:", () => {
    const guarded = steps.filter(({ step }) =>
      (GUARDED_STEPS as readonly string[]).includes(step.name ?? "")
    );
    expect(guarded.length).toBe(GUARDED_STEPS.length);

    const missing = guarded.flatMap(({ job, step }) => {
      const terms = conjunctsOf(step.if ?? "");
      return REQUIRED_CONJUNCTS.filter((required) => !terms.includes(required)).map(
        (required) => `${job} / "${step.name}": if: lacks \`${required}\``
      );
    });
    expect(missing).toEqual([]);
  });
});

/** Steps whose `id` is `id`, wherever they sit. */
const stepsWithId = (id: string) => steps.filter(({ step }) => step.id === id);

describe("the publish-pin gate step runs the gate, and only on a CLI release", () => {
  const gate = stepsWithId("publish_pin");

  it("finds exactly one step whose id is publish_pin", () => {
    expect(gate.map(({ job, index }) => `${job} / step ${index}`)).toHaveLength(1);
  });

  it("skips the gate on a sync that carries no cli-v tag, at statement position in its run:", () => {
    expect(
      runsStatement(
        gate[0]?.step.run,
        `if ! grep -q '^cli-v' "\${GITHUB_WORKSPACE}/tags-to-push.txt"; then`
      )
    ).toBe(true);
  });

  it("invokes check-publish-pin against the release commit, at statement position in its run:", () => {
    expect(
      runsStatement(
        gate[0]?.step.run,
        'pnpm dlx tsx "${GITHUB_WORKSPACE}/source/packages/cli/scripts/check-publish-pin.ts" --release-ref "${GITHUB_SHA}"'
      )
    ).toBe(true);
  });

  it("hands the gate the Actions token as NEXUS_REPO_READ_TOKEN, as a parsed env value", () => {
    expect(gate[0]?.step.env?.NEXUS_REPO_READ_TOKEN).toBe("${{ github.token }}");
  });

  it("publishes the verdict and the withheld flag as parsed job outputs", () => {
    const job = gate[0]?.job ?? "";
    const outputs = parseWorkflow(workflowText, WORKFLOW_PATH).jobs[job]?.outputs ?? {};
    expect({
      publish_pin_verdict: outputs.publish_pin_verdict,
      release_withheld: outputs.release_withheld
    }).toEqual({
      publish_pin_verdict: "${{ steps.publish_pin.outputs.verdict }}",
      release_withheld: "${{ steps.withhold_decl.outputs.release_withheld }}"
    });
  });

  it("declares the withheld flag in a step whose id is withhold_decl, in the gate's job", () => {
    expect(stepsWithId("withhold_decl").map(({ job }) => job)).toEqual([gate[0]?.job]);
  });
});
