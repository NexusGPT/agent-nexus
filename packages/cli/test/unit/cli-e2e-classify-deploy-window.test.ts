/**
 * Did a backend deploy land between the last green run and this one?
 *
 * `scripts/cli-e2e-classify-failure.sh` answers by COMPARING TWO MEASUREMENTS: the
 * backend commit `/api/version` named before the last green run's flows — read back
 * out of that run's job log, the line after "Backend build identity BEFORE the
 * flows" — against the one it named before this run's flows. Different commits are
 * a deploy; equal commits are none. Because both sides are reads of the host itself,
 * the comparison sees a deploy by any route and needs no access to the repository
 * that deployed the backend.
 *
 * 🚨 EITHER SIDE UNRESOLVED IS UNMEASURED, NEVER "NO DEPLOY". An unreadable green
 * log, a green log with no resolved read, and a BEFORE read of this run that is not
 * a resolved commit each leave the axis unread, and the classifier says so on the
 * `deploys before:` row instead of reporting an absence. On a changed tree that
 * abstention is the verdict, because REPO there would rest on an absence nobody
 * measured.
 *
 * Every arm drives the real classifier through `support/cli-e2e-classify.ts`, and
 * each verdict is paired with the window that differs from it in ONE input.
 */
import { describe, expect, it } from "vitest";

import {
  BACKEND,
  classify,
  greenLogFor,
  greenRun,
  lastCurlCalls,
  OTHER_BACKEND,
  resolvedRead,
  rowOf,
  sameBackend,
  THIS_TREE,
  verdictOf,
  type Window
} from "./support/cli-e2e-classify";

/** A changed tree, this run on BACKEND for its whole run, the green run on `green`. */
const greenStartedOn = (green: unknown): Window => ({
  greenRuns: [greenRun],
  bracket: sameBackend.bracket,
  greenLog: greenLogFor(green)
});

const deployedBetween = greenStartedOn(resolvedRead(OTHER_BACKEND));

describe("the two BEFORE reads DIFFER — a backend deploy landed between the runs", () => {
  it("a changed tree is AMBIGUOUS — both inputs moved", async () => {
    expect(verdictOf(await classify(deployedBetween))).toBe("AMBIGUOUS");
  });

  it("an unchanged tree is ENVIRONMENT — only the backend moved", async () => {
    const out = await classify({ ...deployedBetween, greenTree: THIS_TREE });
    expect(verdictOf(out)).toBe("ENVIRONMENT");
    expect(out).toContain("The repository did NOT change and the backend DID");
  });

  it("names BOTH commits on the `deploys before:` row", async () => {
    // Naming both is the deliverable: a verdict that says "a deploy happened"
    // without the two commits sends the reader off to reconstruct them.
    const row = rowOf(await classify(deployedBetween), "deploys before");
    expect(row).toContain("DEPLOYED between the two runs");
    expect(row).toContain(OTHER_BACKEND);
    expect(row).toContain(BACKEND);
  });

  it("reads the green run's log even though the tree changed", async () => {
    // The comparison is needed on every tree, so the log is fetched on every tree.
    await classify(deployedBetween);
    expect(lastCurlCalls()).toContain("/logs");
  });
});

describe("the two BEFORE reads are EQUAL — no backend deploy landed", () => {
  const same = greenStartedOn(resolvedRead(BACKEND));

  it("a changed tree is REPO — the commit is the suspect", async () => {
    const out = await classify(same);
    expect(verdictOf(out)).toBe("REPO");
    expect(rowOf(out, "deploys before")).toContain(`none landed`);
    expect(rowOf(out, "deploys before")).toContain(BACKEND);
  });

  it("an unchanged tree on a stable bracket is NONDETERMINISTIC", async () => {
    const out = await classify({ ...same, greenTree: THIS_TREE });
    expect(verdictOf(out)).toBe("NONDETERMINISTIC");
    expect(rowOf(out, "green backend")).toContain(`resolved ${BACKEND}`);
  });

  it("CONTROL — an unchanged tree whose bracket is unmeasured stays ENVIRONMENT", async () => {
    // Equal BEFORE reads say both runs STARTED on one backend; without the AFTER read
    // nothing says this run ENDED on it, so the inputs are not proven equal.
    const out = await classify({
      ...same,
      greenTree: THIS_TREE,
      bracket: { before: resolvedRead(BACKEND), after: { ok: false, reason: "unreachable" } }
    });
    expect(verdictOf(out)).toBe("ENVIRONMENT");
    expect(out).not.toContain("CLASSIFICATION: NONDETERMINISTIC");
  });
});

describe("the backend moved DURING this run — the bracket outranks the between-runs axis", () => {
  const midRun: Window = {
    ...greenStartedOn(resolvedRead(BACKEND)),
    bracket: { before: resolvedRead(BACKEND), after: resolvedRead(OTHER_BACKEND) }
  };

  it("an unchanged tree is ENVIRONMENT, named as a mid-run deploy", async () => {
    const out = await classify({ ...midRun, greenTree: THIS_TREE });
    expect(verdictOf(out)).toBe("ENVIRONMENT");
    expect(out).toContain("DEPLOYED while these flows ran");
  });

  it("a changed tree is AMBIGUOUS, even with equal BEFORE reads", async () => {
    expect(verdictOf(await classify(midRun))).toBe("AMBIGUOUS");
  });
});

/**
 * The abstentions. Each window differs from the REPO window above in ONE input, so a
 * classifier that read an unread side as equal would land on REPO and red here.
 */
describe("either side unresolved is UNMEASURED on that axis, never an absence", () => {
  const unmeasuredRow = async (window: Window): Promise<{ out: string; row: string }> => {
    const out = await classify(window);
    return { out, row: rowOf(out, "deploys before") };
  };

  it("a green log carrying no BEFORE read", async () => {
    const { out, row } = await unmeasuredRow({
      ...greenStartedOn(resolvedRead(BACKEND)),
      greenLog: "2026-08-31T12:01:00Z nothing here\n"
    });
    expect(verdictOf(out)).toBe("UNMEASURED");
    expect(row).toContain("UNMEASURED");
    expect(row).not.toContain("none landed");
    expect(rowOf(out, "green backend")).toContain("carries no resolved BEFORE read");
  });

  it("a green log that does not answer 200", async () => {
    const { out, row } = await unmeasuredRow({
      ...greenStartedOn(resolvedRead(BACKEND)),
      greenLog: undefined
    });
    expect(verdictOf(out)).toBe("UNMEASURED");
    expect(row).toContain("last green run's BEFORE read could not be read");
    expect(rowOf(out, "green backend")).toContain("HTTP 404");
  });

  it("a green run with no `CLI: E2E flows` job", async () => {
    const { out } = await unmeasuredRow({
      ...greenStartedOn(resolvedRead(BACKEND)),
      noGreenJob: true
    });
    expect(verdictOf(out)).toBe("UNMEASURED");
    expect(rowOf(out, "green backend")).toContain("job was not found");
  });

  it("a green BEFORE read that answered and is not a resolved commit", async () => {
    const { out, row } = await unmeasuredRow(
      greenStartedOn({ ok: true, commitStatus: "unset", commit: null })
    );
    expect(verdictOf(out)).toBe("UNMEASURED");
    expect(row).toContain("UNMEASURED");
  });

  it("this run's BEFORE read is not a resolved commit — and the green log is not fetched", async () => {
    const { out, row } = await unmeasuredRow({
      ...greenStartedOn(resolvedRead(BACKEND)),
      bracket: {
        before: { ok: true, commitStatus: "malformed", commit: null },
        after: resolvedRead(BACKEND)
      }
    });
    expect(verdictOf(out)).toBe("UNMEASURED");
    expect(row).toContain("this run's BEFORE read is not a resolved commit");
    expect(rowOf(out, "green backend")).toContain("not read");
    expect(lastCurlCalls()).not.toContain("/logs");
  });

  it("this run's BEFORE read is missing — one AFTER read cannot carry the comparison", async () => {
    const { out } = await unmeasuredRow({
      ...greenStartedOn(resolvedRead(BACKEND)),
      greenTree: THIS_TREE,
      bracket: { after: resolvedRead(BACKEND) }
    });
    expect(verdictOf(out)).toBe("ENVIRONMENT");
    expect(rowOf(out, "deploys before")).toContain("UNMEASURED");
  });

  it("an unchanged tree with the axis unread stays ENVIRONMENT, and says the axis is unread", async () => {
    // The tree alone exonerates the branch, so the verdict holds; what it may not do
    // is claim the backend held still.
    const out = await classify({
      ...greenStartedOn(resolvedRead(BACKEND)),
      greenTree: THIS_TREE,
      greenLog: undefined
    });
    expect(verdictOf(out)).toBe("ENVIRONMENT");
    expect(out).toContain("Whether the backend changed since that green run is UNMEASURED");
  });
});
