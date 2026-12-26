/**
 * An EMPTY run listing must reach the shell as nothing, not as an object of nulls.
 *
 * `scripts/cli-e2e-classify-failure.sh` finds the last green run of `cli-e2e.yml`
 * with one "latest matching run" jq query:
 *
 *     [.workflow_runs[] | select(…)] | sort_by(…) | last | {id, head_sha, …}
 *
 * 🚨 `last` OVER AN EMPTY ARRAY YIELDS `null`, AND `null` PIPED INTO AN OBJECT
 * CONSTRUCTION YIELDS AN OBJECT OF NULLS — not `null`, and not empty. So a window
 * with zero matching runs arrives in the shell as `{"id":null,"head_sha":null,…}`,
 * which is non-empty and is not the string `null`, and every `-z` / `!= "null"`
 * guard downstream reads it as A HIT. The classifier then reports a baseline that
 * "carried no head sha" — a bug report against GitHub's payload — where the truth
 * is that there is no earlier green run, which is nobody's bug.
 *
 * ── WHY THIS FILE RUNS THE SCRIPT INSTEAD OF READING IT ─────────────────────
 *
 * The defect is invisible in the filter's text: `| last | {id, …}` is what a
 * correct query looks like too. It is only visible in what the filter EMITS on an
 * empty array. So the executable arms drive the classifier end to end through
 * `support/cli-e2e-classify.ts` — `gh` stubbed to fake the network, the REAL `jq`
 * evaluating the script's own `--jq` argument — and assert on what it PRINTS. The
 * source scan at the end is a floor under them, never a substitute.
 *
 * The baseline it finds is also never a `pull_request` run: cli-e2e.yml's Flow C
 * runs with STRICT_RAG=0 on that event, so such a run asserted less than the run
 * being classified, and its `head_sha` is the PR head rather than the merge ref it
 * tested.
 */
import { readFileSync } from "node:fs";

import { stripHashComments } from "@nexusgpt/types-testing/hash-comments";
import { describe, expect, it } from "vitest";

import {
  classify,
  GREEN_SHA,
  greenRun,
  rowOf,
  SCRIPT,
  THIS_SHA,
  verdictOf
} from "./support/cli-e2e-classify";

const NO_EARLIER_GREEN = "No earlier successful run of cli-e2e.yml to compare against";

/**
 * Each assertion gets its own block on purpose: a failing `expect` throws, so two
 * arms in one block would score only the first.
 */
describe("no earlier successful run of the workflow at all", () => {
  it("says there is nothing to compare against", async () => {
    expect(await classify({ greenRuns: [] })).toContain(NO_EARLIER_GREEN);
  });

  it("does not claim it found a run that carried no head sha", async () => {
    // The object-of-nulls tell. Both outcomes abstain, so the VERDICT TOKEN cannot
    // tell them apart — only the headline can.
    expect(await classify({ greenRuns: [] })).not.toContain("carried no head sha");
  });

  it("abstains rather than picking a side", async () => {
    expect(verdictOf(await classify({ greenRuns: [] }))).toBe("UNMEASURED");
  });

  /**
   * The control, and it is the load-bearing one. Without it, a filter that returned
   * nothing UNCONDITIONALLY satisfies all three arms above — which is the shape of a
   * mistyped `select`.
   */
  it("CONTROL — a real green run is found and named", async () => {
    const out = await classify({ greenRuns: [greenRun] });
    expect(rowOf(out, "last green run")).toContain(GREEN_SHA);
    expect(out).not.toContain(NO_EARLIER_GREEN);
  });
});

describe("the commit this run is classified against", () => {
  it("is GITHUB_SHA — every trigger of cli-e2e.yml checks out and tests github.sha", async () => {
    const out = await classify({ greenRuns: [greenRun] });
    expect(rowOf(out, "this run")).toContain(THIS_SHA);
  });
});

describe("the last green run is never a pull_request run", () => {
  const PR_HEAD = "ffff666666666666666666666666666666666666";

  it("skips a NEWER pull_request green for the older strict one", async () => {
    const out = await classify({
      greenRuns: [
        greenRun,
        {
          ...greenRun,
          id: 112,
          head_sha: PR_HEAD,
          created_at: "2026-08-31T20:00:00Z",
          event: "pull_request"
        }
      ]
    });
    expect(rowOf(out, "last green run")).toContain(GREEN_SHA);
    expect(out).not.toContain(PR_HEAD);
  });

  it("abstains when the only earlier greens are pull_request runs", async () => {
    const out = await classify({ greenRuns: [{ ...greenRun, event: "pull_request" }] });
    expect(verdictOf(out)).toBe("UNMEASURED");
    expect(out).toContain(NO_EARLIER_GREEN);
  });
});

/**
 * The shape, not the site — the half no executable arm above can cover.
 *
 * The arms above prove the query that exists today. This one refuses a FURTHER copy
 * of the same pipeline landing unguarded, which is how this defect arrives: a second
 * query written by copying the first. It matches SOURCE, so it cannot tell a guard
 * that runs from one that is merely present.
 */
describe("every `last` in the script's jq filters is guarded", () => {
  const source = readFileSync(SCRIPT, "utf8");

  /**
   * Comment-stripped, because the block explaining this very defect quotes the
   * pipeline it is about.
   */
  const code = stripHashComments(source);

  const sites = [...code.matchAll(/\|\s*last\b([\s\S]{0,60})/g)].map((m) => m[1]);

  it("finds the site — a scan that matched nothing would pass silently", () => {
    expect(sites.length).toBeGreaterThanOrEqual(1);
  });

  it("requires a null guard immediately after each one", () => {
    const unguarded = sites.filter((tail) => !/select\(\s*\.\s*!=\s*null\s*\)/.test(tail));
    expect(unguarded, `unguarded \`last\` pipelines: ${JSON.stringify(unguarded)}`).toEqual([]);
  });

  it("is anchored tightly enough that prose does not enter the population", () => {
    // This script's comments discuss "the last green run" repeatedly, so a scan for
    // the bare word would return a population of prose. Both halves have to hold:
    // the raw source really does carry that prose, and the population is only the
    // pipeline.
    expect(source).toMatch(/^#.*last green run/m);
    expect(sites).toHaveLength(1);
  });
});
