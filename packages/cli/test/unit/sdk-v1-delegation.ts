import { readFileSync } from "node:fs";
import path from "node:path";

import { delegateCallPattern } from "../../src/sdk-delegates";
import type { SdkResourceMethod } from "../../src/sdk-resource-scan";
import { SDK_SRC } from "./sdk-route-index";

/**
 * A hand-written SDK resource that DELEGATES to the generated `client.v1` sends no
 * route of its own: it declares `private readonly v1 = new V1<Name>(this.http)` —
 * plus a `v1<Suffix>` field per further generated class it spans — and each method
 * is `return this.<field>.<generated>(…)` — or `this.<helper>(auth).<generated>(…)`
 * where the credential arrives per call (`readDelegateFields`). These two readers let the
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
 * to it: one of its resource's delegate fields holds `v1Class` (the class
 * `client.v1` mounts the route's resource on), and its body calls
 * `this.<that field>.<v1Method>(`. Both halves, because two generated classes may
 * share a method name — the field is what says which class a call reaches.
 */
export function delegatesTo(
  method: SdkResourceMethod,
  v1Class: string | undefined,
  v1Method: string
): boolean {
  if (v1Class === undefined) return false;
  for (const [field, cls] of method.delegates) {
    if (cls === v1Class && delegateCallPattern(field, v1Method).test(method.body)) return true;
  }
  return false;
}
