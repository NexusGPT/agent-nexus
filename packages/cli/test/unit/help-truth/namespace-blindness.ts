import { NO_SDK_CALL } from "./blind-spots";
import { transportCallsIn } from "./calls-in-source";
import { descriptorFor } from "./descriptors";
import type { RouteResolution } from "./resolve-routes";
import type { ScanTally } from "./scan-tally";
import type { TreeNode } from "./walk-tree";

/**
 * Why a namespace had no checkable path id. Two are permanent, two are work.
 *
 * A namespace is blind when it judged nothing and skipped nothing. That one
 * state has four separate causes, and folding them into a single count is what
 * made a reporting artefact read as a contract-coverage programme:
 *
 *   `NO-ROUTE`      no command reaches a v1 route at all. CORRECT, PERMANENT.
 *   `UNREACHED`     routes resolve; none constrains a path operand. CORRECT,
 *                   PERMANENT — `GET /public/v1/models` has no id to check.
 *   `SDK-BYPASS`    the contract EXISTS and the CLI reaches it without the
 *                   SDK, so the arm that reads `client.x.y(` finds nothing.
 *                   Addressable, and not by writing a descriptor.
 *   `NO-DESCRIPTOR` an SDK call whose route the v1 contract does not declare.
 *                   The only one of the four that wants a new descriptor.
 *
 * Ten of the twelve blind namespaces measured on 2026-08-15 were the first two,
 * i.e. correct forever. A total that counts them as a gap overstates the work
 * by ten and cannot be read without subtracting a number nobody prints.
 */
export type NamespaceBlindness = "NO-ROUTE" | "UNREACHED" | "SDK-BYPASS" | "NO-DESCRIPTOR";

const namespaceOf = (command: readonly string[]): string => command[0] ?? "";

/** The raw transport routes in one command's source that the v1 contract declares. */
function bypassedRoutes(node: TreeNode, resolution: RouteResolution): number {
  const slice = resolution.slices.get(node);
  if (slice === undefined) return 0;
  return transportCallsIn(slice).filter(
    (route) => descriptorFor(resolution.descriptors, route) !== undefined
  ).length;
}

/**
 * Counted over EVERY leaf, not only the blind ones, so the floor stays a
 * property of the detector rather than of whichever namespaces are blind today.
 */
export function transportRoutesResolvedIn(resolution: RouteResolution): number {
  return resolution.leafNodes.reduce((total, node) => total + bypassedRoutes(node, resolution), 0);
}

function causeOf(namespace: string, resolution: RouteResolution): NamespaceBlindness {
  const own = resolution.leafNodes.filter((n) => namespaceOf(n.path) === namespace);
  const reasons = resolution.unresolvedCommands
    .filter((u) => namespaceOf(u.command.split(" ")) === namespace)
    .map((u) => u.reason);

  // An SDK call naming a route the contract does not declare is the only cause
  // that a new descriptor fixes, so it wins over everything else.
  if (reasons.some((reason) => reason !== NO_SDK_CALL)) return "NO-DESCRIPTOR";

  // Does any command reach a v1 route WITHOUT the SDK? Resolving the raw
  // transport path against the same index the SDK arm uses is what separates
  // "the contract is there and we walked around it" from "there is no contract".
  if (own.some((node) => bypassedRoutes(node, resolution) > 0)) return "SDK-BYPASS";

  // A namespace is MIXED more often than not: `docs` is a leaf that reaches
  // nothing sitting beside `docs search`, which resolves a route perfectly well.
  // Classifying on "did any command fail to resolve" labels the whole namespace by
  // its least informative member, which is wrong in the direction that hides a real
  // contract.
  //
  // So the question is whether ANY command here reaches a v1 route. If one
  // does, a contract exists and the reason nothing was checked is that the
  // route carries no id — UNREACHED. Only a namespace where nothing resolves
  // at all is genuinely routeless.
  const resolvesSomething = own.some((node) => resolution.routeOf.has(node.path.join(" ")));
  return resolvesSomething ? "UNREACHED" : "NO-ROUTE";
}

/** Every namespace in which R4 judged no path operand and skipped none, with its cause. */
export function blindNamespaces(
  resolution: RouteResolution,
  tally: Pick<ScanTally, "pathOperandsJudged" | "pathOperandsSkipped">
): Record<string, NamespaceBlindness> {
  const seen = new Set(resolution.leafNodes.map((node) => namespaceOf(node.path)));
  const blind = [...seen].filter(
    (namespace) =>
      namespace !== "" &&
      (tally.pathOperandsJudged.get(namespace) ?? 0) === 0 &&
      (tally.pathOperandsSkipped.get(namespace) ?? 0) === 0
  );
  return Object.fromEntries(blind.map((namespace) => [namespace, causeOf(namespace, resolution)]));
}
