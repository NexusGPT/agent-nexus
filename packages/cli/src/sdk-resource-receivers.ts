import { readFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";

import { SDK_RESOURCES, toResourceName } from "./sdk-resource-scan";
import { listFilesRecursively } from "./util/list-files-recursively";

/**
 * WHERE each hand-written SDK resource hangs off the client, and the call that
 * reaches one of its methods THROUGH that receiver — so a method counts as
 * called only when it is called on ITS resource.
 *
 * Read by the two gates `./sdk-resource-scan.ts` serves. A bare method name
 * cannot carry this: `create`, `list`, `get`, `update` and `delete` are declared
 * on dozens of resources, so a bare-name match lets `client.agents.create(`
 * satisfy `apiKeyConnections.create` with no command calling it. Only specs
 * import this; the published binary carries none of it.
 *
 * The receiver is DERIVED from the SDK's own `this.<prop> = new <X>Resource(`
 * assignments, never written down here: most resources sit at
 * `client.<fileName>`, but `tool-discovery.ts` is `client.tools` and four are
 * nested (`client.agents.tools`, `client.credentials.cards`, …), and a table
 * would drift the first time one moved.
 *
 * Its ceiling: a resource first bound to a local (`const r = client.agents;
 * r.list()`) is not followed, and reads as a GAP — the visible direction, never
 * a phantom reach.
 */

const SDK_SRC = resolve(SDK_RESOURCES, "..");
const RESOURCE_CLASS = /export class (\w+Resource)\b/;
const RESOURCE_PROPERTY = /this\.(\w+)\s*=\s*new (\w+Resource)\(/g;

/** Resource name (`agentTools`) → its receiver chain off the client (`agents.tools`). */
export function readSdkResourceReceivers(): Map<string, string> {
  const files = listFilesRecursively(
    SDK_RESOURCES,
    (name) => name.endsWith(".ts") && !name.includes(".test.") && !name.includes(".conformance.")
  );
  const resourceOfClass = new Map<string, string>();
  // `null` holder = the client itself.
  const holders: { holder: string | null; source: string }[] = [
    { holder: null, source: readFileSync(join(SDK_SRC, "client.ts"), "utf-8") }
  ];
  for (const file of files) {
    const source = readFileSync(join(SDK_RESOURCES, file), "utf-8");
    const resource = toResourceName(basename(file, ".ts"));
    const declared = RESOURCE_CLASS.exec(source);
    if (declared) resourceOfClass.set(declared[1], resource);
    holders.push({ holder: resource, source });
  }

  const parentOf = new Map<string, { holder: string | null; property: string }>();
  for (const { holder, source } of holders) {
    for (const [, property, className] of source.matchAll(RESOURCE_PROPERTY)) {
      const resource = resourceOfClass.get(className);
      if (resource && !parentOf.has(resource)) parentOf.set(resource, { holder, property });
    }
  }

  const receivers = new Map<string, string>();
  const resolveChain = (resource: string, depth: number): string | undefined => {
    const parent = parentOf.get(resource);
    if (!parent || depth > parentOf.size) return undefined;
    if (parent.holder === null) return parent.property;
    const above = resolveChain(parent.holder, depth + 1);
    return above === undefined ? undefined : `${above}.${parent.property}`;
  };
  for (const resource of parentOf.keys()) {
    const chain = resolveChain(resource, 0);
    if (chain !== undefined) receivers.set(resource, chain);
  }
  return receivers;
}

const escape = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** One `.` between segments, as source spells it: optional chaining, a line break. */
const DOT = "\\s*[?!]?\\.\\s*";
const segments = (chain: string): string => chain.split(".").map(escape).join(DOT);

/**
 * A call of `method` on `receiver`: `.agents.list(`, `.agents\n  .list(`,
 * `?.agents.list(`. `others` are every other receiver in play; one that ENDS in
 * this one (`agents.tools` for `tools`) is excluded by look-behind, so
 * `client.agents.tools.list(` never reaches `client.tools.list`.
 */
export function receiverCallPattern(
  receiver: string,
  method: string,
  others: Iterable<string>
): RegExp {
  const longer = [...others]
    .filter((other) => other.endsWith(`.${receiver}`))
    .map((other) => `(?<!${segments(other.slice(0, -receiver.length - 1))}\\s*[?!]?)`);
  return new RegExp(`${longer.join("")}\\.\\s*${segments(receiver)}${DOT}${escape(method)}\\s*\\(`);
}

/**
 * `(receiver, method) → is it called there`, over the given sources. Files are
 * joined on `;` so no match — and no look-behind — spans two of them.
 */
export function calledOnReceiver(
  sources: readonly string[],
  receivers: Iterable<string>
): (receiver: string, method: string) => boolean {
  const text = sources.join("\n;\n");
  const all = [...receivers];
  const memo = new Map<string, boolean>();
  return (receiver, method) => {
    const key = `${receiver}#${method}`;
    let hit = memo.get(key);
    if (hit === undefined) {
      hit = receiverCallPattern(receiver, method, all).test(text);
      memo.set(key, hit);
    }
    return hit;
  };
}
