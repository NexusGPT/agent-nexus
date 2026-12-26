/**
 * A run listing answers about the page it returned, never about the window asked for.
 *
 * `scripts/cli-e2e-classify-failure.sh` takes its baseline — the last green run of
 * `cli-e2e.yml` — from GitHub's run listing. Two separate things can make what
 * that listing says untrue, and both lead to an older baseline than the real one,
 * which is how an unchanged tree reads as a changed one and lands on `REPO`.
 *
 * ── 1. THE FILTERED LISTING CAN BE STALE ────────────────────────────────────
 *
 * GitHub's `status=success` listing can lag the unfiltered one by days. So the
 * classifier never asks for a filtered page: it tests `conclusion` on the rows the
 * unfiltered listing returns. The harness answers any request carrying
 * `status=success` from a SEPARATE, stale body, so a query that still used the
 * filter would read the stale page and go red here.
 *
 * ── 2. A PAGE IS NOT A WINDOW ───────────────────────────────────────────────
 *
 * One page holds 100 runs. When none of them is an eligible green, "there is no
 * earlier green" is true on a SHORT page — every run before the bound came back —
 * and unproven on a FULL one, where the baseline may sit on page 2. And the read
 * that answers "how many rows came back" can itself fail, in which case the honest
 * answer is to abstain.
 */
import { describe, expect, it } from "vitest";

import { classify, GREEN_SHA, greenRun, type Run, verdictOf } from "./support/cli-e2e-classify";

/** `per_page=100`: a page of 100 rows may have more behind it; one of fewer cannot. */
const PAGE = 100;

const NO_EARLIER_GREEN = "No earlier successful run of cli-e2e.yml to compare against";

describe("a green run the filtered listing cannot see, and the unfiltered one can", () => {
  it("takes the baseline from the unfiltered listing", async () => {
    const out = await classify({ greenRuns: [greenRun], staleGreenRuns: [] });
    expect(out).toContain(GREEN_SHA);
    expect(out).not.toContain(NO_EARLIER_GREEN);
  });

  /**
   * The control. Without it, a classifier that found a baseline UNCONDITIONALLY
   * satisfies the arm above.
   */
  it("CONTROL — an empty window on BOTH pages has no baseline", async () => {
    const out = await classify({ greenRuns: [], staleGreenRuns: [] });
    expect(out).toContain(NO_EARLIER_GREEN);
  });
});

describe("a full page of ineligible green candidates", () => {
  const prRun = (id: number): Run => ({ ...greenRun, id, event: "pull_request" });

  it("abstains instead of claiming there is nothing to compare against", async () => {
    const out = await classify({
      greenRuns: Array.from({ length: PAGE }, (_, i) => prRun(7000 + i))
    });
    expect(verdictOf(out)).toBe("UNMEASURED");
    expect(out).toContain("came back FULL");
    expect(out).not.toContain(NO_EARLIER_GREEN);
  });

  it("CONTROL — a short page of the same rows says there is nothing to compare", async () => {
    // An abstention that fired on every window would satisfy the arm above.
    const out = await classify({ greenRuns: [prRun(7001)] });
    expect(out).toContain(NO_EARLIER_GREEN);
    expect(out).not.toContain("came back FULL");
  });
});

/**
 * What the dropped `status=success` filter used to do server-side. A `skipped` run
 * is the real case — the job's `if: vars.RELEASES_FROM_HERE == 'true'` guard
 * produces them — and a `failure` is the one most expensive to mistake for a
 * baseline.
 */
describe("the success test the filter used to perform server-side", () => {
  it("does not take a skipped run as the last green run", async () => {
    const out = await classify({ greenRuns: [{ ...greenRun, conclusion: "skipped" }] });
    expect(verdictOf(out)).toBe("UNMEASURED");
    expect(out).toContain(NO_EARLIER_GREEN);
  });

  it("does not take a failed run as the last green run", async () => {
    const out = await classify({ greenRuns: [{ ...greenRun, conclusion: "failure" }] });
    expect(verdictOf(out)).toBe("UNMEASURED");
    expect(out).toContain(NO_EARLIER_GREEN);
  });

  it("CONTROL — the identical window with conclusion success finds the baseline", async () => {
    // Without this, both arms above are satisfied by a filter that matches nothing.
    const out = await classify({ greenRuns: [greenRun] });
    expect(out).toContain(GREEN_SHA);
    expect(out).not.toContain(NO_EARLIER_GREEN);
  });
});

/**
 * The guard against an unearned absence, turned on itself.
 *
 * 🔴 A FAILED COMPLETENESS READ DOES NOT EVEN LOOK EMPTY. `(.workflow_runs | length)`
 * over a body with no `workflow_runs` — a 404, a rate-limit payload — is
 * `null | length`, which jq evaluates to 0, not an error; the iterate after it then
 * exits non-zero. So the first line of a failed read is a well-formed number that
 * reads as "a short page". The exit code is the only thing that separates them.
 *
 * An EMPTY array is a different case and must NOT abstain: it is a true zero.
 */
describe("the completeness check itself could not be read", () => {
  it("abstains on the green baseline rather than claiming there is none", async () => {
    const out = await classify({
      greenRuns: [{ ...greenRun, event: "pull_request" }],
      unreadablePageSpan: true
    });
    expect(verdictOf(out)).toBe("UNMEASURED");
    expect(out).toContain("COULD NOT BE READ");
    expect(out).not.toContain(NO_EARLIER_GREEN);
  });

  it("CONTROL — the identical window concludes when the check CAN be read", async () => {
    const out = await classify({ greenRuns: [{ ...greenRun, event: "pull_request" }] });
    expect(out).toContain(NO_EARLIER_GREEN);
    expect(out).not.toContain("COULD NOT BE READ");
  });

  it("CONTROL — an EMPTY page is a true zero, not an unreadable one", async () => {
    const out = await classify({ greenRuns: [] });
    expect(out).toContain(NO_EARLIER_GREEN);
    expect(out).not.toContain("COULD NOT BE READ");
  });
});
