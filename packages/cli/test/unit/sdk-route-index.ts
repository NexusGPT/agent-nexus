// Every `!` below follows a regex match already tested for null, or an index
// bounded by the loop above it. `noUncheckedIndexedAccess` types the read as
// possibly undefined regardless; see the same note in `help-truth-scan.ts`.
/* eslint-disable @typescript-eslint/no-non-null-assertion -- see the note above */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { delegateCallPattern, readDelegateFields } from "../../src/sdk-delegates";

/**
 * THE SDK HALF OF THE ROUTE JOIN: `client.<…>` call → the verb and path it sends.
 *
 * `help-truth-scan.ts` re-exports it, so consumers import it from there beside the
 * other half — the contract descriptor a route matches, `descriptorFor`.
 */

const HERE = path.dirname(fileURLToPath(import.meta.url));
/** `packages/sdk/src` — the resource files that carry the verb and path. */
export const SDK_SRC = path.resolve(HERE, "../../../sdk/src");

/**
 * `client.<property>.<method>` → the verb and path the SDK sends.
 *
 * Two literal scans over `packages/sdk/src`: `client.ts` maps the property to its
 * resource class, and each `resources/*.ts` maps a method to the
 * `this.http.request*("VERB", "…/path")` pair inside it. Both are the shape the
 * SDK's own `v1-routes-have-an-sdk-method.test.ts` already relies on, so this
 * fails CLOSED with it — a refactor that assembles paths from fragments turns
 * routes UNRESOLVED here and red there, rather than quietly wrong in either.
 * The generated `client.v1` surface is a third scan, {@link v1RouteIndex}.
 */
export function sdkRouteIndex(): Map<string, { method: string; path: string }> {
  const clientText = readFileSync(path.join(SDK_SRC, "client.ts"), "utf8");
  const classOf = new Map<string, string>();
  for (const [, prop, cls] of clientText.matchAll(
    /this\.([A-Za-z][\w]*)\s*=\s*new\s+([A-Za-z][\w]*Resource)\s*\(/g
  )) {
    classOf.set(prop!, cls!);
  }
  if (classOf.size === 0) throw new Error("no `this.x = new XResource(` assignments in client.ts");

  const generated = generatedClassRoutes();
  const routes = new Map<string, Map<string, { method: string; path: string }>>();
  const dir = path.join(SDK_SRC, "resources");
  for (const file of readdirSync(dir)) {
    if (!file.endsWith(".ts") || file.endsWith(".test.ts")) continue;
    const text = readFileSync(path.join(dir, file), "utf8");
    for (const [cls, bodyText] of classBodies(text)) {
      const methods = routes.get(cls) ?? new Map<string, { method: string; path: string }>();
      for (const [name, route] of methodRoutes(bodyText)) methods.set(name, route);
      for (const [name, route] of delegatedRoutes(bodyText, generated)) {
        if (!methods.has(name)) methods.set(name, route);
      }
      routes.set(cls, methods);
    }
  }

  // A resource can own SUB-RESOURCES, and they are not declared in `client.ts`.
  // `this.versions = new VersionsResource(http)` lives inside
  // `resources/agents.ts`, so the `client.ts` pass above cannot see it and
  // `client.agents.versions.list` resolves to nothing. Four namespaces read as
  // contract-blind for exactly this reason while their descriptors existed.
  const nestedOf = new Map<string, Map<string, string>>();
  for (const file of readdirSync(dir)) {
    if (!file.endsWith(".ts") || file.endsWith(".test.ts")) continue;
    const text = readFileSync(path.join(dir, file), "utf8");
    for (const [cls, bodyText] of classBodies(text)) {
      const subs = nestedOf.get(cls) ?? new Map<string, string>();
      for (const [, prop, sub] of bodyText.matchAll(
        /this\.([A-Za-z][\w]*)\s*=\s*new\s+([A-Za-z][\w]*Resource)\s*\(/g
      )) {
        subs.set(prop!, sub!);
      }
      nestedOf.set(cls, subs);
    }
  }

  const out = new Map<string, { method: string; path: string }>();
  for (const [prop, cls] of classOf) {
    for (const [name, route] of routes.get(cls) ?? []) out.set(`${prop}.${name}`, route);
    for (const [subProp, subCls] of nestedOf.get(cls) ?? []) {
      for (const [name, route] of routes.get(subCls) ?? [])
        out.set(`${prop}.${subProp}.${name}`, route);
    }
  }
  if (out.size === 0) throw new Error("the SDK route scan resolved no `client.x.y` calls");
  for (const [key, route] of v1RouteIndex(clientText)) out.set(key, route);
  return out;
}

/**
 * `client.v1.<contract file>.<route>` → the verb and path the SDK sends.
 *
 * The SDK carries a SECOND surface beside the hand-written resources: one method
 * per Public API v1 route, generated from the contract into
 * `v1/resources.generated.ts` as `V1<Name>` classes, which `V1Api` mounts and
 * `client.ts` mounts at `client.v1`. Neither `*Resource` pass above can see it —
 * the classes are not named `…Resource` and do not live in `resources/` — so every
 * command calling `client.v1.analyticsReports.analyticsReportList()` read as having
 * NO DESCRIPTOR while its route was declared in the contract it was generated from.
 *
 * Same literal shape as the resource files (`this.http.request*("VERB", path)`), so
 * the same matcher reads it, and it fails CLOSED the same way: a `V1Api` that moved
 * or stopped mounting anything throws rather than resolving nothing in silence.
 */
function v1RouteIndex(clientText: string): Map<string, { method: string; path: string }> {
  const mount = /this\.([A-Za-z][\w]*)\s*=\s*new\s+V1Api\s*\(/.exec(clientText);
  if (!mount) throw new Error("no `this.x = new V1Api(` assignment in client.ts");
  const bodies = generatedClassBodies();
  const api = bodies.get("V1Api");
  if (api === undefined) throw new Error("no `class V1Api` in v1/resources.generated.ts");

  const out = new Map<string, { method: string; path: string }>();
  for (const [, prop, cls] of api.matchAll(
    /this\.([A-Za-z][\w]*)\s*=\s*new\s+(V1[A-Za-z][\w]*)\s*\(/g
  )) {
    for (const [name, route] of methodRoutes(bodies.get(cls!) ?? "")) {
      out.set(`${mount[1]}.${prop}.${name}`, route);
    }
  }
  if (out.size === 0) throw new Error("the generated `client.v1` surface resolved no routes");
  return out;
}

/** `V1<Name>` class → its body, out of `v1/resources.generated.ts`. */
function generatedClassBodies(): Map<string, string> {
  const text = readFileSync(path.join(SDK_SRC, "v1", "resources.generated.ts"), "utf8");
  return new Map(classBodies(text, /class\s+(V1[A-Za-z][\w]*)\b[^{]*\{/g));
}

/** `V1<Name>` class → method → the `(VERB, path)` it sends. */
function generatedClassRoutes(): Map<string, Map<string, { method: string; path: string }>> {
  const out = new Map<string, Map<string, { method: string; path: string }>>();
  for (const [cls, body] of generatedClassBodies()) out.set(cls, new Map(methodRoutes(body)));
  return out;
}

/**
 * Each method of a hand-written resource that DELEGATES to the generated client →
 * the route the generated method sends.
 *
 * A resource that delegates declares `private readonly v1 = new V1<Name>(this.http)`
 * — plus a `v1<Suffix>` field per further generated class it spans — and each
 * method body is `return this.<field>.<generated>(…)` — or `this.<helper>(auth)
 * .<generated>(…)` where the credential arrives per call. It sends no
 * `this.http.request*` of its own, so {@link methodRoutes} finds nothing and the
 * method read as UNRESOLVED. The route is the generated method's, read off the
 * CLASS the named field holds — never by name across every class, because two
 * generated classes may share a method name.
 */
function* delegatedRoutes(
  bodyText: string,
  generated: Map<string, Map<string, { method: string; path: string }>>
): Generator<[string, { method: string; path: string }]> {
  const fields = readDelegateFields(bodyText);
  for (const cls of fields.values()) {
    if (!generated.has(cls))
      throw new Error(`delegate class ${cls} is not in resources.generated.ts`);
  }
  if (fields.size === 0) return;
  for (const [name, from, to] of methodRanges(bodyText)) {
    const call = delegateCallPattern().exec(bodyText.slice(from, to));
    if (!call) continue;
    const cls = fields.get(call[1]!);
    if (cls === undefined) throw new Error(`this.${call[1]} is not a delegate field`);
    const route = generated.get(cls)!.get(call[2]!);
    if (route === undefined) throw new Error(`${cls} has no method ${call[2]}`);
    yield [name, route];
  }
}

/** Each method of one class body → the `(VERB, path)` its `this.http.request*` sends. */
function* methodRoutes(bodyText: string): Generator<[string, { method: string; path: string }]> {
  for (const [name, from, to] of methodRanges(bodyText)) {
    // The WHOLE template, `${…}` slots included. Cutting at the first `$`
    // left `/folders/` for `/folders/${folderId}`, and the prefix fallback
    // that needed then resolved `deployment embed-config-update` onto
    // `DeploymentUpdate` — a descriptor for a different route, whose schema
    // then judged the example. A wrong descriptor is worse than none.
    //
    // `openStream` is the second verb that sends a `(VERB, path)` pair: a route
    // whose body the caller reads itself (a CSV export, an SSE stream) is
    // generated as `this.http.openStream("GET", "…")`. Matching `request*` alone
    // left every such method unresolved, so `tracing export-attribution` read as
    // having NO DESCRIPTOR while `TracingAnalyticsExport` was bound to it.
    const call =
      /this\.http\.(?:request\w*|openStream)(?:<[\s\S]*?>)?\s*\(\s*"([A-Z]+)"\s*,\s*[`"]([^`"]*)[`"]/.exec(
        bodyText.slice(from, to)
      );
    if (call) yield [name, { method: call[1]!, path: call[2]! }];
  }
}

/** `class XResource … { … }` bodies, brace-matched rather than regex-terminated. */
function* classBodies(
  text: string,
  header: RegExp = /class\s+([A-Za-z][\w]*Resource)\b[^{]*\{/g
): Generator<[string, string]> {
  for (const m of text.matchAll(header)) {
    const open = m.index! + m[0].length - 1;
    let depth = 0;
    let end = text.length;
    for (let i = open; i < text.length; i++) {
      if (text[i] === "{") depth++;
      else if (text[i] === "}" && --depth === 0) {
        end = i;
        break;
      }
    }
    yield [m[1]!, text.slice(open + 1, end)];
  }
}

/** `async name(…)` / `name(…)` members of a class body, and where each ends. */
function* methodRanges(body: string): Generator<[string, number, number]> {
  const starts: { name: string; at: number }[] = [];
  for (const m of body.matchAll(
    /^\s{2}(?:public\s+|private\s+|protected\s+)?(?:async\s+)?([a-z][\w]*)\s*(?:<[^>]*>)?\s*\(/gm
  )) {
    starts.push({ name: m[1]!, at: m.index! });
  }
  for (let i = 0; i < starts.length; i++) {
    yield [starts[i]!.name, starts[i]!.at, i + 1 < starts.length ? starts[i + 1]!.at : body.length];
  }
}
