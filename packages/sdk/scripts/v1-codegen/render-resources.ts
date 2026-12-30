import type { DomainPlan, MethodPlan, V1Plan } from "./plan";

/**
 * Render `src/v1/resources.generated.ts`: one class per contract domain, one
 * method per descriptor, and `V1Api`, which mounts them.
 *
 * Every call site is written as a LITERAL `"<VERB>", \`/path/${…}\`` pair. That is
 * not style: `resources/v1-route-scan.conformance.ts` decides whether a route is
 * reached by matching exactly that text, so a path assembled any other way would
 * make every generated method invisible to the route gate.
 */

const RESERVED = new Set([
  "body",
  "params",
  "file",
  "fileName",
  "default",
  "delete",
  "new",
  "class",
  "function",
  "var",
  "let",
  "const",
  "this"
]);

function argName(name: string): string {
  return RESERVED.has(name) ? `${name}Param` : name;
}

interface Arg {
  name: string;
  type: string;
  optional: boolean;
}

/** Optional arguments may only trail; an optional one before a required one takes `| undefined`. */
function signature(args: Arg[]): string {
  let requiredAfter = false;
  const out: string[] = [];
  for (let i = args.length - 1; i >= 0; i--) {
    const a = args[i];
    if (!a.optional) {
      requiredAfter = true;
      out.unshift(`${a.name}: ${a.type}`);
    } else if (requiredAfter) {
      out.unshift(`${a.name}: ${a.type} | undefined`);
    } else {
      out.unshift(`${a.name}?: ${a.type}`);
    }
  }
  return out.join(", ");
}

function pathLiteral(m: MethodPlan): string {
  const relative = m.descriptor.path.replace(/^\/public\/v1/, "");
  if (m.pathParams.length === 0) return JSON.stringify(relative);
  const byName = new Map(m.pathParams.map((p) => [p.name, p]));
  const body = relative.replace(/:([A-Za-z0-9_]+)/g, (_, name: string) => {
    const param = byName.get(name);
    const ref = argName(name);
    return param?.type === "string"
      ? `\${encodeURIComponent(${ref})}`
      : `\${encodeURIComponent(String(${ref}))}`;
  });
  return `\`${body}\``;
}

function renderMethod(m: MethodPlan): string {
  const d = m.descriptor;
  const args: Arg[] = m.pathParams.map((p) => ({
    name: argName(p.name),
    type: p.type,
    optional: false
  }));
  // A route declaring `multipart.multiple` takes a list — possibly empty — and
  // each entry carries its own name; a single-file route keeps `file, fileName?`.
  if (m.multipart?.multiple) {
    args.push({ name: "files", type: "readonly V1UploadFile[]", optional: false });
  } else if (m.multipart) {
    args.push({ name: "file", type: "Blob", optional: false });
  }
  if (m.body) {
    args.push({
      name: m.multipart ? "fields" : "body",
      type: `T.${m.body.alias}`,
      optional: m.body.optional
    });
  }
  if (m.params)
    args.push({ name: "params", type: `T.${m.params.alias}`, optional: m.params.optional });
  if (m.multipart && !m.multipart.multiple) {
    args.push({ name: "fileName", type: "string", optional: true });
  }

  const opts: string[] = [];
  if (m.multipart) {
    opts.push(
      `body: toFormData(${JSON.stringify(m.multipart.field)}, ${m.multipart.multiple ? "files" : "[{ file, fileName }]"}, ${m.body ? "fields" : "undefined"})`
    );
  } else if (m.body) {
    opts.push("body");
  }
  if (m.params) opts.push("query: toQuery(params)");
  // Every call goes through `this.with(…)`, which lays the options bound by
  // `client.v1.withRequestOptions(…)` — a chat-session token, say — underneath. A route
  // that declares `longRunning` goes through `withLongDeadline` instead, and a multipart
  // upload, whose body is the work, through `withUploadDeadline`. Both deadlines are ten
  // minutes today; a route that is both takes the long one, which names why it waits.
  const bind = d.longRunning ? "withLongDeadline" : m.multipart ? "withUploadDeadline" : "with";
  const optsText = `, this.${bind}(${opts.length ? `{ ${opts.join(", ")} }` : ""})`;
  const call = `${JSON.stringify(d.method)}, ${pathLiteral(m)}${optsText}`;

  let result: string;
  let invocation: string;
  const notes: string[] = [];
  if (d.longRunning) {
    notes.push(`Waits up to \`LONG_RUNNING_TIMEOUT_MS\`: ${d.longRunning.because}.`);
  } else if (m.multipart) {
    notes.push(
      "Waits up to `UPLOAD_TIMEOUT_MS`: the multipart body is the work, so its transfer gets the upload deadline."
    );
  }
  switch (m.call.kind) {
    case "json":
      result = `T.${m.call.result}`;
      invocation = `this.http.request<T.${m.call.result}>(${call})`;
      break;
    case "page":
      result = `PageResponse<T.${m.call.item}>`;
      invocation = `this.http.requestPage<T.${m.call.item}>(${call})`;
      break;
    case "raw":
      result = "Response";
      // The route's own media types are what it is asked for: a CSV export, a ZIP or an
      // audio clip requested as `text/event-stream` names a format the route never serves.
      invocation = `this.http.openStream(${call}, ${JSON.stringify((d.rawResponse?.contentTypes ?? []).join(", "))})`;
      notes.push(
        `Returns the undecoded \`Response\` (${(d.rawResponse?.contentTypes ?? []).join(", ")}); the caller owns its body.`
      );
      break;
    case "none":
      result = "void";
      invocation = `this.http.request<void>(${call})`;
      // `request` hands back the `{}` it synthesizes for a 204, so the body awaits
      // it and returns nothing: a `void` method must resolve to `undefined`.
      notes.push(`Resolves with no value: ${m.call.because}`);
      break;
    case "unknown":
      result = "unknown";
      invocation = `this.http.request<unknown>(${call})`;
      notes.push(`The contract publishes no response schema: ${m.call.because}`);
      break;
  }

  const doc = [
    `  /**`,
    `   * \`${d.method} ${d.path}\` — contract route \`${d.name}\`.`,
    ...notes.map((n) => `   *\n   * ${n.replace(/\*\//g, "*\\/")}`),
    `   */`
  ].join("\n");
  const body = m.call.kind === "none" ? `await ${invocation};` : `return ${invocation};`;
  return `${doc}\n  async ${m.methodName}(${signature(args)}): Promise<${result}> {\n    ${body}\n  }`;
}

function renderDomain(p: DomainPlan): string {
  const methods = p.methods.map(renderMethod).join("\n\n");
  return (
    `/** Generated from \`${p.domain.exportName}\` (\`contract/${p.domain.file}.ts\`). Mounted at \`client.v1.${p.propertyName}\`. */\n` +
    `export class ${p.className} extends V1Resource {\n${methods}\n}`
  );
}

export function renderResourcesModule(plan: V1Plan): string {
  const routes = plan.domains.reduce((n, d) => n + d.methods.length, 0);
  const usesPage = plan.domains.some((d) => d.methods.some((m) => m.call.kind === "page"));
  const usesQuery = plan.domains.some((d) => d.methods.some((m) => m.params));
  const usesForm = plan.domains.some((d) => d.methods.some((m) => m.multipart));
  const usesBatch = plan.domains.some((d) => d.methods.some((m) => m.multipart?.multiple));
  // ONE import per module, type members inline. Two imports from `./runtime` is
  // what `import/no-duplicates` autofixes during the commit's lint-staged run —
  // and a generated file rewritten after its generator ran is stale on arrival.
  const runtime = [
    usesForm ? "toFormData" : null,
    usesQuery ? "toQuery" : null,
    usesBatch ? "type V1UploadFile" : null
  ].filter(Boolean);

  const imports = [
    `import type { HttpClient } from "../http-client";`,
    usesPage ? `import type { PageResponse } from "../types/common";` : null,
    runtime.length ? `import { ${runtime.join(", ")} } from "./runtime";` : null,
    `import type * as T from "./types.generated";`,
    `import { mergeRequestOptions, type V1RequestOptions, V1Resource } from "./v1-resource";`
  ].filter(Boolean);

  const mounts = plan.domains
    .map(
      (d) =>
        `  /** ${d.methods.length} route(s) from \`contract/${d.domain.file}.ts\`. */\n  readonly ${d.propertyName}: ${d.className};`
    )
    .join("\n");
  const constructs = plan.domains
    .map((d) => `    this.${d.propertyName} = new ${d.className}(http, defaults);`)
    .join("\n");

  return `// GENERATED FILE — DO NOT EDIT.
// Regenerate with: pnpm --filter @agent-nexus/sdk run gen:v1
//
// One method per Public API v1 route, ${routes} routes across ${plan.domains.length} contract files,
// generated from the Zod contract in \`@nexusgpt/types\` by \`scripts/v1-codegen/\`.
// \`scripts/v1-sdk.codegen.test.ts\` refuses a stale copy.

${imports.join("\n")}

${plan.domains.map(renderDomain).join("\n\n")}

/**
 * Every Public API v1 route as a typed method, grouped by contract file.
 * Accessed via \`client.v1\`.
 *
 * Generated: a route added to the contract appears here on the next
 * regeneration, with its request and response types, and no hand-written step.
 */
export class V1Api {
${mounts}

  private readonly http: HttpClient;
  private readonly defaults: V1RequestOptions;

  constructor(http: HttpClient, defaults: V1RequestOptions = {}) {
    this.http = http;
    this.defaults = defaults;
${constructs}
  }

  /**
   * The same client with request options bound onto every call it makes —
   * \`client.v1.withRequestOptions({ chatSessionToken }).chat.chatTurnStatus(…)\`.
   * Options already bound stay underneath the new ones; the receiver is not changed.
   */
  withRequestOptions(options: V1RequestOptions): V1Api {
    return new V1Api(this.http, mergeRequestOptions(this.defaults, options));
  }
}
`;
}
