import { sdkCallsIn } from "./calls-in-source";
import type { Descriptor } from "./descriptors";
import type { PrintedHelp } from "./printed-help";
import type { TreeNode } from "./walk-tree";

/** The reason given for a command whose source makes no SDK call at all. */
export const NO_SDK_CALL = "no client.<resource>.<method> call";

/** Every exampled command, split by whether the contract arm can see its route. */
export interface BlindSpots {
  readonly unresolvedCommands: { command: string; reason: string }[];
  readonly routesResolved: number;
  readonly unresolvedNoSdkCall: number;
  readonly unresolvedNoDescriptor: number;
}

interface Resolved extends Pick<PrintedHelp, "invocationsByLabel"> {
  readonly routeOf: Map<string, Descriptor[]>;
  readonly slices: Map<TreeNode, string>;
}

/**
 * The blind spots, counted rather than skipped.
 *
 * Decided from the printed invocations and the resolved routes alone, neither of
 * which any rule can move.
 */
export function blindSpotsIn(nodes: readonly TreeNode[], resolved: Resolved): BlindSpots {
  const unresolvedCommands: { command: string; reason: string }[] = [];
  let routesResolved = 0;
  let unresolvedNoSdkCall = 0;
  let unresolvedNoDescriptor = 0;
  for (const node of nodes) {
    const label = node.path.join(" ");
    if ((resolved.invocationsByLabel.get(label) ?? []).length === 0) continue;
    if ((resolved.routeOf.get(label) ?? []).length > 0) {
      routesResolved++;
      continue;
    }
    const call = sdkCallsIn(resolved.slices.get(node) ?? "")[0];
    if (!call) {
      unresolvedNoSdkCall++;
      unresolvedCommands.push({ command: label, reason: NO_SDK_CALL });
    } else {
      unresolvedNoDescriptor++;
      unresolvedCommands.push({ command: label, reason: `no v1 descriptor for ${call}` });
    }
  }
  return { unresolvedCommands, routesResolved, unresolvedNoSdkCall, unresolvedNoDescriptor };
}
