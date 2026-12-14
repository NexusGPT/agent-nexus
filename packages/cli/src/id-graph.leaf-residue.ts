import { LEAF_RESIDUE } from "./id-graph.leaf-residue.rows";

/**
 * LEAVES THAT CANNOT BE SWEPT BLIND FOR A REASON THAT IS NOT ABOUT THEIR IDS.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * WHY THIS IS SEPARATE FROM `id-graph.residue.ts`
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * That file answers "this PARAM has no producer". This one answers "this LEAF
 * cannot be exercised at all", which is a different shape: `workspace search`
 * resolves its `slug` perfectly well and still cannot be called, because it
 * needs a search term nothing can invent.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * 🚨 EVERY ROW HERE WAS MEASURED AGAINST LIVE STAGING, NOT REASONED OUT
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * Each one arrived as a FAILED row in a real CI run of `CLI: Sweep`, and each was
 * a FALSE failure: the route was healthy and the harness had called it wrong. A
 * false FAILED is worse than an honest skip — it sends somebody to debug a
 * working route — and on a gating check it reds every PR in the repository until
 * somebody rips the gate out. That is the cost this file exists to avoid.
 *
 * The `evidence` field carries the refusal VERBATIM, so a reader can tell a row
 * that is still true from one that was fixed upstream.
 *
 * ⚠️ A ROW HERE IS A CLAIM ABOUT A COMMAND THAT MAY CHANGE. If a leaf later
 * declares its requirement in a way commander can see (a `.requiredOption()`),
 * the derivation catches it and this row becomes dead weight. There is no
 * mechanical check for that, which is the honest limit of this table.
 */

export type LeafResidueReason =
  /**
   * The leaf needs an input it does not DECLARE — hand-rolled cross-field
   * validation commander cannot express, typically an OR ("pass A or B").
   *
   * The derivation reads `.requiredOption()` and sees nothing here, because
   * there is nothing to see: commander has no way to say "one of these two".
   */
  | "undeclared-required-input"
  /**
   * 🚨 THE EXIT CODE CARRIES THE RESOURCE'S STATE, NOT THE ROUTE'S HEALTH.
   *
   * This is the general rule, and it is the CLI's own documented contract rather
   * than an inference: `execution poll --help` says "THE EXIT CODE CARRIES
   * status … A COMPLETED run exits 0 and a FAILED one exits non-zero."
   *
   * Such a leaf cannot be swept blind IN EITHER DIRECTION. Its non-zero is not
   * evidence the route is broken — it is evidence the execution failed, which is
   * the command working perfectly. And its ZERO is not evidence the route is
   * healthy either; it only means the resource happened to be in the good state.
   * A sweep of it measures the fixture, never the endpoint.
   *
   * Nothing in the Public API v1 contract declares this property, so it cannot
   * be derived and has to be declared. The alternative — a per-leaf table of
   * "expected" exit codes — would be a second, unchecked opinion about a
   * vocabulary `src/exit-codes.ts` already owns.
   */
  | "exit-carries-resource-state"
  /**
   * 🚨 THE ROUTE IS A READ, AND IT ANSWERS 404 FOR A WHOLE CLASS OF THE IDS ITS
   * OWN PRODUCER LISTS.
   *
   * The leaf is bound, the contract says `GET`, the id threads perfectly, and
   * the call still fails — because success is conditional on a PROPERTY of the
   * resource the id names, and the producer offers no way to select for it. The
   * sweep takes `usable[0]` (`id-graph.thread.ts`), so the verdict is decided by
   * whichever row the list happened to return first.
   *
   * ⚠️ THIS IS NOT `exit-carries-resource-state`, AND CONFLATING THEM LOSES THE
   * DISTINCTION THAT MATTERS. There the command reports a resource's status and
   * is working perfectly when it exits non-zero. Here the ROUTE returns a real
   * 404 that the harness is right to call a failure — the defect is that the
   * harness cannot ask for an id the route can serve.
   *
   * A 404 on an id the producer is STILL LISTING is a `FAILED` row, not a skip,
   * so this shape reds a gating check intermittently on ordinary tenant data.
   * That is strictly worse than the coverage it buys.
   */
  | "route-conditional-on-resource-shape";

export interface LeafResidueEntry {
  readonly leaf: string;
  readonly reason: LeafResidueReason;
  /** The refusal, verbatim, from the run that found it. */
  readonly evidence: string;
  readonly because: string;
}

export { LEAF_RESIDUE };

/** The declared reason a leaf cannot be swept, or `undefined`. */
export function leafResidueFor(leaf: string): LeafResidueEntry | undefined {
  return LEAF_RESIDUE.find((entry) => entry.leaf === leaf);
}
