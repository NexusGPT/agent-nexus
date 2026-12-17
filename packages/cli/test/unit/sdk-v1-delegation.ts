import { readFileSync } from "node:fs";
import path from "node:path";

import type { SdkResourceMethod } from "../../src/sdk-resource-scan";
import { SDK_SRC } from "./sdk-route-index";

/**
 * A hand-written SDK resource that DELEGATES to the generated `client.v1` sends no
 * route of its own: it declares `private readonly v1 = new V1<Name>(this.http)`
 * and each method is `return this.v1.<generated>(…)`. These two readers let the
 * text gates over `src/sdk-resource-scan.ts` follow that call to the generated
 * method, and through it to the route. Only specs import this.
 */

/** Resolved off `SDK_SRC`, the one declared reach into `packages/sdk` this directory owns. */
export const SDK_V1_GENERATED = path.join(SDK_SRC, "v1", "resources.generated.ts");

/**
 * `client.v1.<property>` → the generated `V1<Name>` class mounted there, read off
 * `V1Api`'s constructor (`this.phoneNumbers = new V1PhoneNumbers(http, defaults)`).
 * Throws on an empty read, so a moved `V1Api` fails closed rather than reaching nothing.
 */
export function readV1Mounts(): Map<string, string> {
  const source = readFileSync(SDK_V1_GENERATED, "utf-8");
  const mounts = new Map<string, string>();
  for (const [, prop, cls] of source.matchAll(
    /this\.([A-Za-z][A-Za-z0-9]*)\s*=\s*new\s+(V1[A-Za-z][A-Za-z0-9]*)\s*\(/g
  )) {
    if (prop !== undefined && cls !== undefined) mounts.set(prop, cls);
  }
  if (mounts.size === 0) throw new Error(`no \`this.x = new V1X(\` mounts in ${SDK_V1_GENERATED}`);
  return mounts;
}

/**
 * Whether a hand-written SDK method sends a generated method's route by DELEGATING
 * to it: its resource's `v1` field holds `v1Class` (the class `client.v1` mounts the route's resource on), and its
 * body calls `this.v1.<v1Method>(`. Both halves, because two generated classes may
 * share a method name.
 */
export function delegatesTo(
  method: SdkResourceMethod,
  v1Class: string | undefined,
  v1Method: string
): boolean {
  return (
    v1Class !== undefined &&
    method.delegate === v1Class &&
    new RegExp(`this\\.v1\\.${v1Method}\\s*\\(`).test(method.body)
  );
}
