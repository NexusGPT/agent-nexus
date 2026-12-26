import type { V1DescriptorView, V1Domain } from "./contract-domains";

const VERSION_PREFIX = "/public/v1";

const spelled = ({ method, path }: V1DescriptorView): string =>
  `${method} ${path.slice(VERSION_PREFIX.length)}`;

/** Whether one concrete URL could match both routes, so the client could not tell them apart. */
function overlap(a: string, b: string): boolean {
  const left = a.split("/");
  const right = b.split("/");
  return (
    left.length === right.length &&
    left.every((part, i) => part === right[i] || part.startsWith(":") || right[i].startsWith(":"))
  );
}

/**
 * Render `src/v1/idempotent-writes.generated.ts`: the writes whose descriptor declares
 * `idempotencyKey: "replayed"`.
 *
 * The client reads them by pattern, so a write that remembers no key and could match one of them
 * would be sent twice. Such a pair is refused here rather than resolved by a rule.
 */
export function renderIdempotentWritesModule(domains: readonly V1Domain[]): string {
  const writes = domains
    .flatMap((domain) => domain.descriptors)
    .filter(({ method }) => method === "POST" || method === "PATCH");
  const kept = writes
    .filter((d) => d.idempotencyKey === "replayed")
    .map(spelled)
    .sort();
  if (kept.length === 0) throw new Error("the v1 contract declares ZERO idempotent writes");

  for (const other of writes.filter((d) => d.idempotencyKey !== "replayed").map(spelled)) {
    const clash = kept.find((route) => overlap(route, other));
    if (clash !== undefined) {
      throw new Error(
        `${other} remembers no idempotency key and a URL of it also matches ${clash}`
      );
    }
  }

  return `// GENERATED FILE — DO NOT EDIT.
// Regenerate with: pnpm --filter @agent-nexus/sdk run gen:v1
//
// The Public API v1 writes that remember an \`Idempotency-Key\`, rendered from the descriptors
// that declare \`idempotencyKey: "replayed"\`.
// \`scripts/v1-sdk.codegen.test.ts\` refuses a stale copy.

export const IDEMPOTENT_WRITES: readonly string[] = [
${kept.map((route) => `  ${JSON.stringify(route)}`).join(",\n")}
];
`;
}
