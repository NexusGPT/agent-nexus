/**
 * `release-version.yml` ADVANCES THE CLI SURFACE BASELINE IN THE SAME COMMIT AS THE VERSION BUMP.
 *
 * `src/deprecation-cycle.test.ts` allows exactly one CLI changelog heading newer than
 * `src/cli-surface.baseline.generated.ts`. A release that skips the advance is green on its own
 * pull request — the count is 1 that day — and reds the NEXT release pull request, which the
 * workflow force-pushes over `release/version-packages`, so a hand commit there is overwritten.
 * The step under test is what makes the advance part of cutting a release.
 *
 * The step's REAL `run:` text executes against a throwaway repository whose `origin` is a local
 * bare repository; only `pnpm` is stubbed (`release-version-step.harness.ts`). Git is real, so
 * "the baseline is in the same commit as the bump" is read off the branch the step PUSHED —
 * one commit over `main`, carrying both — rather than inferred from the order of lines.
 */
import { runsStatement } from "@nexusgpt/types-testing/workflow-steps";
import { afterEach, describe, expect, it } from "vitest";

import { applyStep, removeScratch, runApplyStep } from "./release-version-step.harness";

afterEach(removeScratch);

const GENERATOR =
  'if ! pnpm --filter @agent-nexus/cli run gen:cli-surface-baseline > "$LOG" 2>&1; then';

describe("the release step runs the baseline generator", () => {
  it("invokes the generator at statement position in its run:, not merely in a comment", () => {
    // `runsStatement` reads the shell code with comments and heredocs blanked, so prose that
    // names the script cannot satisfy it.
    expect(runsStatement(applyStep().step.run, GENERATOR)).toBe(true);
  });

  it("is gated on a pending changeset, like every other step that touches the release", () => {
    expect(applyStep().step.if).toBe("steps.pending.outputs.count != '0'");
  });
});

describe("the CLI surface baseline advances with the version bump", () => {
  it("pushes ONE commit over main carrying both the bump and the advanced baseline", async () => {
    const { status, calls, pushed, stderr } = await runApplyStep({
      before: "1.3.0",
      after: "1.3.1"
    });
    expect(status, stderr).toBe(0);
    expect(calls).toContain("--filter @agent-nexus/cli run gen:cli-surface-baseline");
    expect(pushed).toEqual({
      commitsOverMain: 1,
      cliVersion: "1.3.1",
      baseline: 'export const BASELINE = "1.3.1";\n'
    });
  });

  it("builds the CLI's workspace dependencies before it generates", async () => {
    // The generator walks the real command tree from source and needs those packages built.
    const { calls } = await runApplyStep({ before: "1.3.0", after: "1.3.1" });
    const build = calls.indexOf("--filter @agent-nexus/cli^... run build");
    expect(build).toBeGreaterThan(-1);
    expect(build).toBeLessThan(
      calls.indexOf("--filter @agent-nexus/cli run gen:cli-surface-baseline")
    );
  });

  it("does NOTHING to the baseline when the CLI is not part of this release", async () => {
    // The generator refuses when the version has not moved past the baseline's, and that
    // refusal is correct — a release of some other package must not re-promise whatever the
    // CLI tree says today. So the step decides by version, and still cuts the release.
    const { status, calls, pushed, stdout } = await runApplyStep({
      before: "1.3.0",
      after: "1.3.0"
    });
    expect(status).toBe(0);
    expect(calls.filter((call) => call.includes("gen:cli-surface-baseline"))).toEqual([]);
    expect(calls.filter((call) => call.endsWith("run build"))).toEqual([]);
    expect(stdout).toContain("is not in this release");
    expect(pushed).toEqual({ commitsOverMain: 1, cliVersion: "1.3.0", baseline: null });
  });

  it("FAILS and pushes nothing when the generator refuses", async () => {
    // Swallowing the refusal would open a release pull request carrying a baseline nobody wrote.
    const { status, stdout, pushed } = await runApplyStep({
      before: "1.3.0",
      after: "1.3.1",
      generator: "refuses"
    });
    expect(status).toBe(1);
    expect(stdout).toContain("REFUSED");
    expect(stdout).toContain("::error::");
    expect(pushed).toBeNull();
  });

  it("FAILS and pushes nothing when the advance strands a spent deprecation record", async () => {
    // The generator exits 0 here, so only reading its output catches it. `deprecations.ts` is
    // hand-authored: the record and the advance leave in one pull request to main.
    const { status, stdout, pushed } = await runApplyStep({
      before: "1.3.0",
      after: "1.3.1",
      generator: "spent"
    });
    expect(status).toBe(1);
    expect(stdout).toContain("are now SPENT");
    expect(stdout).toContain("::error::");
    expect(pushed).toBeNull();
  });

  it("CONTROL — the shell under test is not empty and the stub is reached", async () => {
    // Every refusal arm above would also pass over an empty `run:`: bash exits 0 and nothing is
    // pushed. This names what the happy path actually did.
    expect((applyStep().step.run ?? "").length).toBeGreaterThan(200);
    const { calls } = await runApplyStep({ before: "1.3.0", after: "1.3.1" });
    expect(calls.length).toBeGreaterThanOrEqual(4);
  });
});
