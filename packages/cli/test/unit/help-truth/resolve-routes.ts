import type { Command } from "commander";

import { v1RouteOf } from "../../../src/commands/v1/route-registry";
import { sdkRouteIndex } from "../sdk-route-index";
import { type BlindSpots, blindSpotsIn } from "./blind-spots";
import { buildProgram } from "./build-program";
import { sdkCallsIn } from "./calls-in-source";
import { type Descriptor, descriptorFor, descriptorIndex } from "./descriptors";
import { type PrintedHelp, printedHelpOf } from "./printed-help";
import { sourceSlices } from "./source-slices";
import { type TreeNode, walkTree } from "./walk-tree";
import { yieldToEventLoop } from "./yield-to-event-loop";

type SdkRoutes = Map<string, { method: string; path: string }>;

/** The tree, its source, and the two indexes a route is resolved through. */
interface RouteSources {
  readonly base: Command;
  readonly nodes: readonly TreeNode[];
  readonly leafNodes: readonly TreeNode[];
  readonly slices: Map<TreeNode, string>;
  readonly descriptors: Map<string, Descriptor>;
  readonly sdkRoutes: SdkRoutes;
}

export interface RouteResolution extends RouteSources, PrintedHelp, BlindSpots {
  /** command label → every descriptor its own source slice reaches. */
  readonly routeOf: Map<string, Descriptor[]>;
}

/** Every descriptor the SDK calls in one source slice reach, each once. */
function descriptorsReachedBy(slice: string, sources: RouteSources): Descriptor[] {
  const found: Descriptor[] = [];
  for (const call of sdkCallsIn(slice)) {
    const route = sources.sdkRoutes.get(call);
    if (!route) continue;
    const descriptor = descriptorFor(sources.descriptors, route);
    if (descriptor && !found.some((d) => d.name === descriptor.name)) found.push(descriptor);
  }
  return found;
}

/**
 * Resolve each node's route ONCE — the slice and the SDK scan do not vary per
 * example, and re-resolving per example would make the arm 1000x its cost.
 */
async function routesByLabel(sources: RouteSources): Promise<Map<string, Descriptor[]>> {
  const routeOf = new Map<string, Descriptor[]>();
  const byName = new Map([...sources.descriptors.values()].map((d) => [d.name, d]));
  for (const node of sources.nodes) {
    await yieldToEventLoop();
    const label = node.path.join(" ");
    // A generated `nexus v1` leaf has no `client.<resource>.<method>(` in any
    // source slice — it is registered from a table — but its route is KNOWN
    // exactly: `registerV1Route` records the contract descriptor on the leaf.
    // Reading that is a join, not an inference, and it puts every generated
    // example in front of R3/R4, which judge its sampled ids against the route's
    // own PathVars instead of leaving 500 commands blind.
    const v1Route = v1RouteOf(node.cmd);
    if (v1Route !== undefined) {
      const descriptor = byName.get(v1Route);
      if (descriptor) routeOf.set(label, [descriptor]);
      continue;
    }
    const slice = sources.slices.get(node);
    if (!slice) continue;
    const found = descriptorsReachedBy(slice, sources);
    if (found.length > 0) routeOf.set(label, found);
  }
  return routeOf;
}

/**
 * The ROUTE half of the scan: which command reaches which v1 descriptor, and
 * which reaches none.
 *
 * ── WHY THIS IS ITS OWN FUNCTION ─────────────────────────────────────────────
 * Two suites want two different halves of one answer. `help-truth` needs the
 * rules and calls `runHelpTruthScan`, which continues from this result.
 * `descriptor-match` asks only which commands resolve to a descriptor, and that
 * is decided entirely here — so it stops at this line instead of paying for
 * R1-R4, which cannot change its answer.
 *
 * 🚨 ONE DERIVATION, TWO CONSUMERS, DELIBERATELY. Giving the cheap caller its
 * own copy of this resolution is the obvious way to make it fast and it is the
 * wrong one: the two answers would drift, and the drift would be INVISIBLE —
 * both suites stay green while disagreeing about the same tree. The expensive
 * caller consumes this result rather than recomputing it, so there is no second
 * answer to drift.
 *
 * ── THE COST IS `buildProgram()`, NOT THE PARSING ────────────────────────────
 * A parse is a fraction of a millisecond; a build registers the whole CLI. So the
 * rules parse every example against ONE tree, and `exampleParser` owns why no
 * example's arguments reach the next. A build per example was 98% of
 * `help-truth.test.ts` — 179 s of one hook on a CI shard where this function and
 * its assertions took 3 s — and crossed the 180 s `hookTimeout`.
 * `help-truth.test.ts`'s COST arms pin the number of builds.
 *
 * Both populations are printed by the suite itself rather than pinned here, where
 * they would go stale reading as current: `ScanReport.nodeCount` and
 * `ScanReport.examplesChecked`, with `ScanReport.buildCost` carrying what they
 * cost in trees.
 */
export async function resolveCommandRoutes(): Promise<RouteResolution> {
  const base = buildProgram();
  const nodes = walkTree(base);
  const sources: RouteSources = {
    base,
    nodes,
    leafNodes: nodes.filter((n) => n.isLeaf),
    slices: sourceSlices(nodes),
    descriptors: descriptorIndex(),
    sdkRoutes: sdkRouteIndex()
  };
  const routeOf = await routesByLabel(sources);
  const printed = await printedHelpOf(nodes);
  const blind = blindSpotsIn(nodes, {
    routeOf,
    slices: sources.slices,
    invocationsByLabel: printed.invocationsByLabel
  });
  return { ...sources, routeOf, ...printed, ...blind };
}
