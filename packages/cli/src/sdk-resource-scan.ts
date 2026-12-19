import { readFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";

import { listFilesRecursively } from "./util/list-files-recursively";
import { stripTsComments } from "./util/strip-ts-comments";

/**
 * THE TEXT SCANS behind the two gates that hold an SDK method to a CLI command:
 * `sdk-methods-reach-the-cli.test.ts` (the hand-written resources) and
 * `test/unit/v1-methods-reach-a-hand-written-command.test.ts` (the generated
 * `client.v1`). One copy, because two spellings of "what counts as a caller"
 * would drift and each gate would then be watching a different population.
 *
 * Only specs import this. `src/index.ts` never reaches it, so the published
 * binary carries none of it.
 *
 * It reads TEXT, and that bounds what it proves: a call or a route found in the
 * source is a call site somewhere in `src/`, never proof that a registered
 * command reaches it. What counts as a CALL — a method on its own resource's
 * receiver, never a bare name — is `./sdk-resource-receivers.ts`.
 */

export const CLI_SRC = resolve(__dirname);
export const SDK_RESOURCES = resolve(__dirname, "../../sdk/src/resources");

/**
 * A public instance method, at class-body indentation. `private` / `protected`
 * members do not match: the optional `async` cannot absorb the modifier, so the
 * name capture runs into a space where it needs `(` or `<`.
 */
export const PUBLIC_METHOD = /^ {2}(?:async )?([a-z][A-Za-z0-9]*)\s*[(<]/gm;

/** One public method of one hand-written SDK resource, with the text it owns. */
export interface SdkResourceMethod {
  /** The client property (`tickets`), from the file name. */
  readonly resource: string;
  readonly method: string;
  /**
   * From this method's declaration to the next one's — or to the end of the
   * file for the last, so a module-level helper below the class is read as part
   * of the last method. That is the ceiling of a text scan, and it errs toward
   * REACHED, never toward a phantom gap.
   */
  readonly body: string;
  /**
   * The generated `V1<Name>` classes this resource delegates to, keyed by the field
   * that holds each — `v1 = new V1Workflows(this.http)`, `v1Nodes = new
   * V1WorkflowNodes(this.http)` — and empty when it sends its own requests. A
   * delegating method's body names `this.<field>.<generated>(` rather than a route,
   * so {@link delegatesTo} is how a gate reads which route it sends. A map, because
   * one hand resource can span several generated classes.
   */
  readonly delegates: ReadonlyMap<string, string>;
}

/**
 * A resource's generated-client fields: `v1` or `v1<Suffix>` → the `V1<Name>` class
 * it is constructed with. The `v1` prefix is the convention that marks a delegate
 * field; any other field is not one.
 */
export function readDelegateFields(source: string): ReadonlyMap<string, string> {
  const fields = new Map<string, string>();
  for (const [, field, cls] of source.matchAll(
    /\b(v1[A-Za-z0-9]*)\s*=\s*new\s+(V1[A-Za-z][A-Za-z0-9]*)\s*\(/g
  )) {
    if (field !== undefined && cls !== undefined) fields.set(field, cls);
  }
  return fields;
}

/** `cloud-imports.ts` → `cloudImports`, matching the client's property name. */
export function toResourceName(fileName: string): string {
  return fileName.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
}

/**
 * Every public method of every hand-written SDK resource, in source order. An
 * overload contributes one row per signature.
 *
 * 🚨 `.conformance.` is excluded for the same reason `.test.` is: neither is a
 * RESOURCE, and {@link PUBLIC_METHOD} is a regex over text rather than a parser,
 * so any file in this directory contributes whatever happens to sit at class-body
 * indentation. `resources/v1-route-scan.conformance.ts` has a two-space
 * `for (const entry of …)` inside a helper, which the regex read as a public
 * method — the gate then demanded a CLI caller for `v1RouteScan.conformance.for`,
 * a method that does not exist.
 *
 * That direction is the expensive one: the remedy it prints is "add the command
 * or ledger it", and ledgering a parser artifact would have recorded a phantom as
 * permanent debt while teaching the gate nothing. The suffix is already the
 * house definition of "not part of the library" —
 * `sdk/src/wire-types-bundle.test.ts` matches exactly these two.
 */
export function readSdkResourceMethods(): SdkResourceMethod[] {
  const files = listFilesRecursively(
    SDK_RESOURCES,
    (name) => name.endsWith(".ts") && !name.includes(".test.") && !name.includes(".conformance.")
  );
  return files.flatMap((file) => {
    const source = stripTsComments(readFileSync(join(SDK_RESOURCES, file), "utf-8"));
    const resource = toResourceName(basename(file, ".ts"));
    const delegates = readDelegateFields(source);
    const matches = [...source.matchAll(PUBLIC_METHOD)].filter(
      ([, name]) => name !== "constructor"
    );
    return matches.map((match, index) => ({
      resource,
      method: match[1],
      body: source.slice(match.index, matches[index + 1]?.index ?? source.length),
      delegates
    }));
  });
}

/**
 * This package's hand-written source, comments stripped, one string per file —
 * generated files and specs excluded. `skip` takes the path relative to `src/`.
 */
export function readCliSources(skip: (relative: string) => boolean = () => false): string[] {
  return listFilesRecursively(
    CLI_SRC,
    (name) => name.endsWith(".ts") && !name.includes(".generated.") && !name.endsWith(".test.ts")
  )
    .filter((relative) => !skip(relative))
    .map((relative) => stripTsComments(readFileSync(join(CLI_SRC, relative), "utf-8")));
}

/**
 * A request for this verb at this path, as a hand-written call site spells it:
 * `"GET", \`/agents/${id}\``. Each `:param` becomes one `${…}` expression, and a
 * trailing run of `${…}` is allowed for an appended query string. Literal text
 * is not, so `/agents` cannot match a call to `/agents/${id}`. The same rule as
 * `sdk/src/resources/v1-route-scan.conformance.ts`'s `reachedBySdk`, whose
 * header carries why the trailing clause is that narrow.
 */
export function routeCallPattern(method: string, routePath: string): RegExp {
  const escaped = routePath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const withParams = escaped.replace(/:[A-Za-z0-9_]+/g, "\\$\\{[^}]+\\}");
  return new RegExp(`"${method}",\\s*[\`"]${withParams}(?:\\$\\{[^}]+\\})*[\`"]`);
}
