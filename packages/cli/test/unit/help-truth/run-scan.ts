import { buildCounters, countersSince } from "./build-counters";
import { buildProgram, registrarCount } from "./build-program";
import { judgeCommand } from "./judge-command";
import { blindNamespaces, transportRoutesResolvedIn } from "./namespace-blindness";
import { exampleParser } from "./parse-example";
import { resolveCommandRoutes, type RouteResolution } from "./resolve-routes";
import type { ScanReport } from "./scan-report";
import { newScanTally, type ScanTally } from "./scan-tally";
import { dedupe, type Violation } from "./violation";
import { yieldToEventLoop } from "./yield-to-event-loop";

async function judgeEveryCommand(
  resolution: RouteResolution,
  tally: ScanTally
): Promise<Violation[]> {
  // One tree for every example: `exampleParser` owns why that is sound, and the COST
  // arms in `help-truth.test.ts` red if a build per example comes back. It records no
  // origins, because a parse never reads `TreeNode.file`/`.line`, and it carries every
  // `nexus v1` domain, so no example depends on which domain its argv names.
  const parse = exampleParser(buildProgram({ recordOrigins: false }));
  const violations: Violation[] = [];
  for (const node of resolution.nodes) {
    await yieldToEventLoop();
    const label = node.path.join(" ");
    const command = {
      node,
      label,
      help: resolution.helpByLabel.get(label) ?? "",
      routes: resolution.routeOf.get(label) ?? [],
      invocations: resolution.invocationsByLabel.get(label) ?? []
    };
    violations.push(...(await judgeCommand(command, parse, tally)));
  }
  return dedupe(violations);
}

export async function runHelpTruthScan(): Promise<ScanReport> {
  // BEFORE `resolveCommandRoutes`, because the base tree it builds is the one
  // origin-recording build this scan is entitled to and has to be inside the window.
  const costBefore = buildCounters();
  const resolution = await resolveCommandRoutes();
  const tally = newScanTally();
  const violations = await judgeEveryCommand(resolution, tally);
  const buildCost = countersSince(costBefore);
  const { base, nodes, leafNodes, unresolvedNoSdkCall, unresolvedNoDescriptor } = resolution;

  return {
    ...tally,
    violations,
    buildCost,
    nodeCount: nodes.length,
    leafCount: leafNodes.length,
    routesResolved: resolution.routesResolved,
    routesUnresolved: unresolvedNoSdkCall + unresolvedNoDescriptor,
    unresolvedNoSdkCall,
    unresolvedNoDescriptor,
    unresolvedCommands: resolution.unresolvedCommands,
    leaves: [...new Set(leafNodes.map((n) => n.path.join(" ")))].sort(),
    globalOptionCount: base.options.length,
    registrarCount: await registrarCount(),
    descriptorCount: resolution.descriptors.size,
    sdkRouteCount: resolution.sdkRoutes.size,
    locatedNodes: nodes.filter((n) => n.file !== undefined).length,
    pathOperandsJudged: Object.fromEntries(tally.pathOperandsJudged),
    pathOperandsSkipped: Object.fromEntries(tally.pathOperandsSkipped),
    namespaceBlindness: blindNamespaces(resolution, tally),
    transportRoutesResolved: transportRoutesResolvedIn(resolution)
  };
}
