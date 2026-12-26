/**
 * What the classifier says about what the FLOWS reported: Flow C's declared failure
 * class, and a third-party 5xx in the flow output (UPSTREAM). Every arm drives
 * `scripts/cli-e2e-classify-failure.sh` end to end through `support/cli-e2e-classify.ts`
 * and asserts on the verdict it PRINTS. Each base window carries a MEASURED "no
 * deploy" between-runs axis (`sameBackend`), so a changed tree reaches REPO on a
 * measurement; the deploy-window arms themselves live in
 * `cli-e2e-classify-deploy-window.test.ts`.
 */
import { describe, expect, it } from "vitest";

import {
  classify,
  greenLogFor,
  greenRun,
  OTHER_BACKEND,
  resolvedRead,
  rowOf,
  sameBackend,
  THIS_TREE,
  verdictOf,
  type Window
} from "./support/cli-e2e-classify";

/** The last green run started on another backend: a deploy landed between the runs. */
const deployedBetween = { greenLog: greenLogFor(resolvedRead(OTHER_BACKEND)) };

/**
 * Flow C's own failure class, read only when Flow C is the one red step.
 *
 * `tool-declined` is the one class the flow declares probabilistic, and it is
 * ALSO the shape of a tool-contract regression: Step 7 proves the collection
 * answers a direct query, never that the agent can reach it. So the verdict it
 * earns names both readings. Every other class keeps REPO.
 */
describe("Flow C's failure class decides between REPO and the probabilistic reading", () => {
  const onlyC = {
    OUTCOME_FLOW_A: "success",
    OUTCOME_FLOW_B: "success",
    OUTCOME_FLOW_C: "failure",
    OUTCOME_RESEED: "success"
  };
  const declined = { flow: "C", class: "tool-declined", attempts: 3, toolCalls: 0 };
  const base: Window = { greenRuns: [greenRun], ...sameBackend, env: onlyC };

  it("names BOTH readings for tool-declined when Flow C is the only red", async () => {
    const out = await classify({ ...base, flowClass: declined });
    expect(verdictOf(out)).toBe("NONDETERMINISTIC-OR-CONTRACT");
    expect(out).toContain("the shape of a tool-contract regression");
    expect(rowOf(out, "failure class")).toContain("tool-declined (3 attempt(s), 0 tool call(s))");
  });

  it("CONTROL — keeps REPO for a class the flow does not declare probabilistic", async () => {
    for (const cls of ["retrieval-timeout", "no-reply", "canary-missing-after-tool-call"]) {
      const out = await classify({ ...base, flowClass: { ...declined, class: cls } });
      expect(verdictOf(out), cls).toBe("REPO");
      expect(rowOf(out, "failure class"), cls).toContain(cls);
    }
  });

  it("ignores the class when another step is also red", async () => {
    for (const other of ["OUTCOME_FLOW_A", "OUTCOME_FLOW_B", "OUTCOME_RESEED"]) {
      const env = { ...onlyC, [other]: "failure" };
      const out = await classify({ ...base, env, flowClass: declined });
      expect(verdictOf(out), other).toBe("REPO");
      expect(rowOf(out, "failure class"), other).toContain("not the only red step");
    }
  });

  it("ignores a class file when Flow C itself did not fail", async () => {
    const out = await classify({
      ...base,
      env: { ...onlyC, OUTCOME_FLOW_C: "success", OUTCOME_FLOW_A: "failure" },
      flowClass: declined
    });
    expect(verdictOf(out)).toBe("REPO");
    expect(rowOf(out, "failure class")).toBe("none recorded");
  });

  it("says UNREADABLE for a file that is not a Flow C record, and keeps REPO", async () => {
    const out = await classify({ ...base, flowClass: "not json" });
    expect(verdictOf(out)).toBe("REPO");
    expect(rowOf(out, "failure class")).toContain("UNREADABLE");
  });

  it("says no class was declared when Flow C failed without writing one", async () => {
    const out = await classify(base);
    expect(verdictOf(out)).toBe("REPO");
    expect(rowOf(out, "failure class")).toContain("declares no class");
  });

  it("leaves a MEASURED environment verdict alone — the class only replaces REPO", async () => {
    const out = await classify({ ...base, ...deployedBetween, flowClass: declined });
    expect(verdictOf(out)).toBe("AMBIGUOUS");
    expect(rowOf(out, "failure class")).toContain("tool-declined");
  });
});

/**
 * A THIRD-PARTY 5xx in the flow output outranks every tree and deploy inference.
 *
 * ── THE DEFECT ──────────────────────────────────────────────────────────────
 *
 * Every other axis keys on run METADATA — tree shas, the /api/version reads — plus
 * ONE single-token enum from Flow C whose vocabulary has no value meaning "an
 * upstream dependency was down", and which is consulted LAST. So without this arm a
 * changed tree with no deploy reaches `REPO` BY CONSTRUCTION, whatever the flows
 * actually received, and tells the reader to bisect a branch over a vendor outage
 * whose own refusal is printed earlier in the same log.
 *
 * ── WHY THE FIXTURE IS VERBATIM ─────────────────────────────────────────────
 *
 * `REAL_DUMP` is the shape `dump_diagnostics` writes, carrying an error envelope a
 * real staging run captured in `coll-query.json` during a ZeroEntropy outage. It is copied, not composed: a
 * fixture invented to match the detector proves the detector matches the fixture.
 *
 * ── BOTH DIRECTIONS, PER VERDICT ────────────────────────────────────────────
 *
 * 🚨 The negative arms are the ones that matter, and there are more of them than
 * positive ones on purpose. An arm that always fired would report UPSTREAM over a
 * real regression and hide it behind "the vendor is down" — strictly worse than
 * the bisect instruction it replaces. Each verdict is produced by an input the
 * other REJECTS: a shared fixture would only prove both arms are blind.
 *
 * The predicate is a CONJUNCTION — a 5xx status AND a named provider, on ONE
 * line — so it gets an arm per half, plus the locality arm that no character
 * window over the surrounding text could pass.
 */
describe("a third-party 5xx in the flow output outranks the tree and deploy inference", () => {
  const onlyC = {
    OUTCOME_FLOW_A: "success",
    OUTCOME_FLOW_B: "success",
    OUTCOME_FLOW_C: "failure",
    OUTCOME_RESEED: "success"
  };
  // A CHANGED tree and no deploy between the runs: the exact window that reaches the
  // `REPO` else-arm.
  const base: Window = { greenRuns: [greenRun], ...sameBackend, env: onlyC };

  /** Verbatim from a real run's dump of `coll-query.json`. */
  const REAL_DUMP = `
=== DIAGNOSTIC DUMP (03-knowledge-attach.sh) ===
--- collection create (/tmp/nexus_e2e_knowledge.Tu1efm/coll-create.json) ---
{
  "success": true,
  "message": "Collection created.",
  "id": "67c8632e-3a17-47ab-af0f-6b91998f1dc7"
}
--- collection query (retrieval) (/tmp/nexus_e2e_knowledge.Tu1efm/coll-query.json) ---
{
  "error": {
    "message": "API error (503): Zero Entropy API error: \\"ZeroEntropy inference is unavailable.\\"",
    "hint": null,
    "code": "HTTP_503"
  }
}
--- emulator session create (/tmp/nexus_e2e_knowledge.Tu1efm/session.json) ---
(missing)
`;

  /**
   * A genuine repo breakage: the flow asserted and lost, with no provider 5xx
   * anywhere. This is the input the UPSTREAM arm must REJECT.
   */
  const REPO_DUMP = `
=== DIAGNOSTIC DUMP (03-knowledge-attach.sh) ===
--- collection query (retrieval) (/tmp/nexus_e2e_knowledge.Xy9abc/coll-query.json) ---
{
  "results": [
    { "content": "Sky color fact sheet: the sky is azure." }
  ]
}
--- emulator send (/tmp/nexus_e2e_knowledge.Xy9abc/send.json) ---
{
  "error": {
    "message": "API error (400): deployment id is required",
    "code": "BAD_REQUEST"
  }
}
`;

  it("classifies the ZeroEntropy outage as UPSTREAM, not REPO", async () => {
    expect(verdictOf(await classify({ ...base, upstreamDump: REAL_DUMP }))).toBe("UPSTREAM");
  });

  it("names the provider and the status on the `upstream:` row", async () => {
    const row = rowOf(await classify({ ...base, upstreamDump: REAL_DUMP }), "upstream");
    expect(row).toContain("ZeroEntropy answered HTTP 503");
  });

  it("does NOT tell the reader to bisect", async () => {
    // The whole cost of the old verdict, and the one sentence that must be gone.
    expect(await classify({ ...base, upstreamDump: REAL_DUMP })).not.toContain(
      "Bisect this branch"
    );
  });

  it("says outright that there is nothing to change here", async () => {
    expect(await classify({ ...base, upstreamDump: REAL_DUMP })).toContain(
      "There is nothing to change"
    );
  });

  it("fires on the envelope's `HTTP_5xx` code as well as the rendered status", async () => {
    // Same fact, second spelling. Both must reach the arm, or a caller that
    // renders only one of them silently stops being covered.
    const dump = '{"error":{"code":"HTTP_502","message":"ZeroEntropy upstream refused"}}';
    expect(verdictOf(await classify({ ...base, upstreamDump: dump }))).toBe("UPSTREAM");
  });

  // ── the negative direction ────────────────────────────────────────────────

  it("CONTROL — keeps REPO on a genuine breakage with no provider 5xx", async () => {
    expect(verdictOf(await classify({ ...base, upstreamDump: REPO_DUMP }))).toBe("REPO");
  });

  it("CONTROL — still tells the reader to bisect a genuine breakage", async () => {
    // The paired positive for the negative arm above. Without it, "does not say
    // bisect" would be satisfied by a verdict block that says nothing at all.
    expect(await classify({ ...base, upstreamDump: REPO_DUMP })).toContain("Bisect this branch");
  });

  it("CONTROL — a 5xx with NO provider named stays REPO", async () => {
    // 🔴 THE MASKING GUARD. `API error (500)` out of our own backend is the
    // ordinary shape of a backend regression — exactly what this suite exists to
    // catch — so a bare status must never reach the UPSTREAM arm.
    const dump = '{"error":{"message":"API error (500): Internal server error","code":"HTTP_500"}}';
    expect(verdictOf(await classify({ ...base, upstreamDump: dump }))).toBe("REPO");
  });

  it("CONTROL — a named provider with a 4xx stays REPO", async () => {
    // The conjunction's other half. A 401 from ZeroEntropy is OUR key, a 404 is
    // OUR endpoint, and both need action in this repository.
    const dump = '{"error":{"message":"API error (401): Zero Entropy API error: bad key"}}';
    expect(verdictOf(await classify({ ...base, upstreamDump: dump }))).toBe("REPO");
  });

  it("CONTROL — a 5xx and a provider name on DIFFERENT lines stay REPO", async () => {
    // 🔴 THE LOCALITY ARM, and the one a character window over the surrounding
    // text cannot pass. Both tokens are present in the dump and they describe
    // two different calls: our own backend 500ed, and a neighbouring entry
    // mentions the provider. Reading them as one finding reports a vendor outage
    // for a call that never made one.
    const dump = [
      "--- agent create (/tmp/x/agent.json) ---",
      '{"error":{"message":"API error (500): Internal server error"}}',
      "--- collection query (/tmp/x/coll.json) ---",
      '{"results":[{"content":"Zero Entropy indexed this page"}]}'
    ].join("\n");
    expect(verdictOf(await classify({ ...base, upstreamDump: dump }))).toBe("REPO");
  });

  it("CONTROL — an EMPTY dump file stays REPO", async () => {
    expect(verdictOf(await classify({ ...base, upstreamDump: "" }))).toBe("REPO");
  });

  it("CONTROL — NO dump file at all stays REPO, and the row says so", async () => {
    // Distinct from the empty case: no flow reached a dump. The row must not
    // read the same as "we looked and found nothing", because one of them means
    // the plumbing did not run.
    const out = await classify(base);
    expect(verdictOf(out)).toBe("REPO");
    expect(rowOf(out, "upstream")).toContain("no diagnostic dump was written");
  });

  // ── a SECOND red step is a second cause ───────────────────────────────────
  //
  // 🔴 The outage explains Flow C. It explains nothing about Flow A, Flow B or
  // the reseed, so on a run where one of those ALSO failed the verdict must stop
  // prescribing. `DO NOT BISECT` over a live regression in another flow is the
  // old `REPO` verdict's cost pointing the other way: that one sent a reader
  // bisecting for a vendor outage, this would send them home past a real one.
  //
  // The script computes `OTHER_FLOW_RED` once and `FLOW_CLASS_LINE` reads the
  // same variable — one spelling of one condition, because two was the drift
  // that produced this hole.

  const alsoA = { ...onlyC, OUTCOME_FLOW_A: "failure" };

  it("still says UPSTREAM when another flow also failed — the outage is the actionable fact", async () => {
    const out = await classify({ ...base, env: alsoA, upstreamDump: REAL_DUMP });
    expect(verdictOf(out)).toBe("UPSTREAM");
  });

  it("names the OTHER red step in the headline", async () => {
    const out = await classify({ ...base, env: alsoA, upstreamDump: REAL_DUMP });
    expect(out).toContain("Flow A");
    expect(out).toContain("also failed, which that outage does not explain");
  });

  it("WITHDRAWS the three claims that are false when a second step is red", async () => {
    // Each of these is correct on a Flow-C-only run and false here. The arm
    // above asserts they are PRESENT in that case, so this pair is two-sided.
    const out = await classify({ ...base, env: alsoA, upstreamDump: REAL_DUMP });
    expect(out).not.toContain("nothing in this repository is implicated");
    expect(out).not.toContain("DO NOT BISECT");
    expect(out).not.toContain("There is nothing to change here");
  });

  it("tells the reader to go and read that step", async () => {
    const out = await classify({ ...base, env: alsoA, upstreamDump: REAL_DUMP });
    expect(out).toContain("Read those step(s) before concluding");
  });

  it("CONTROL — on a Flow-C-only run it still makes all three claims", async () => {
    // The positive half. Without it, the withdrawal arm above is satisfied by a
    // verdict block that never carried those sentences at all.
    const out = await classify({ ...base, upstreamDump: REAL_DUMP });
    expect(out).toContain("nothing in this repository is implicated");
    expect(out).toContain("DO NOT BISECT");
    expect(out).toContain("There is nothing to change here");
  });

  it.each([
    ["OUTCOME_FLOW_B", "Flow B"],
    ["OUTCOME_RESEED", "the reseed"]
  ])("%s red withdraws the prescription too, and is named", async (key, label) => {
    // Flow A is not special. A guard that reads one of the three and not the
    // others is the same hole with a smaller mouth.
    const out = await classify({
      ...base,
      env: { ...onlyC, [key]: "failure" },
      upstreamDump: REAL_DUMP
    });
    expect(verdictOf(out)).toBe("UPSTREAM");
    expect(out).toContain(label);
    expect(out).not.toContain("DO NOT BISECT");
  });

  // ── precedence ────────────────────────────────────────────────────────────

  it("outranks a REAL deploy in the window, which would otherwise be AMBIGUOUS", async () => {
    // Both facts are true and they prescribe different acts. AMBIGUOUS sends the
    // reader to diff backend commits; on a vendor outage that is an hour spent
    // on a correlation. UPSTREAM's prescription stays correct either way.
    const out = await classify({ ...base, ...deployedBetween, upstreamDump: REAL_DUMP });
    expect(verdictOf(out)).toBe("UPSTREAM");
  });

  it("outranks an unchanged tree, which would otherwise be ENVIRONMENT", async () => {
    // ENVIRONMENT is also "not your commit", so this changes no reader's next
    // act — but it names the CAUSE rather than the absence of one, and the
    // `upstream:` row is the evidence for it.
    const out = await classify({ ...base, greenTree: THIS_TREE, upstreamDump: REAL_DUMP });
    expect(verdictOf(out)).toBe("UPSTREAM");
  });

  it("outranks Flow C's tool-declined class", async () => {
    const out = await classify({
      ...base,
      flowClass: { flow: "C", class: "tool-declined", attempts: 3, toolCalls: 0 },
      upstreamDump: REAL_DUMP
    });
    expect(verdictOf(out)).toBe("UPSTREAM");
  });

  it("reports the row on every OTHER verdict too, so its absence is readable", async () => {
    // The row is in COMMON, not in the UPSTREAM arm — a verdict that omitted it
    // would leave a reader unable to tell "we checked" from "we never looked".
    expect(rowOf(await classify({ ...base, upstreamDump: REPO_DUMP }), "upstream")).toContain(
      "no third-party 5xx in the diagnostic dump"
    );
  });
});
