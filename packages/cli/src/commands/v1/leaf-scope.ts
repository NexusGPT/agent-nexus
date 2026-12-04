/**
 * WHICH `nexus v1` DOMAINS GET THEIR LEAVES REGISTERED IN THE TREE BEING BUILT.
 *
 * ── Why this exists ───────────────────────────────────────────────────────────
 *
 * `nexus v1` is one leaf per Public API v1 route — 500 at the time of writing,
 * as many as the rest of the CLI put together — and commander builds every
 * registered command on every invocation. So without a scope, `nexus agent list`
 * would pay to build 500 commands it can never reach. Measured on a warm process:
 * registering all of them costs about 80 ms per tree. That cost is paid at
 * startup by every command a user runs, and by every throwaway tree a gate builds
 * per example (`test/unit/help-truth-rules.ts` builds one per example it parses).
 *
 * ── The rule ──────────────────────────────────────────────────────────────────
 *
 * The domain groups (`nexus v1 roles`, …) are ALWAYS registered, so `nexus v1
 * --help` lists them. A domain's LEAVES are registered when the scope admits it:
 *
 *   - `"all"` — the DEFAULT. Every walker, generator and gate that builds the tree
 *     gets the whole tree without asking, so no population can shrink because a
 *     caller forgot to opt in. That direction is the safe one on purpose.
 *   - a set of domain names — set ONCE, from an argv, before the tree is built,
 *     by the binary entry point and by a gate's per-example throwaway tree. Only
 *     the domain the command line names after `v1` is built. A command line that
 *     does not mention `v1` builds no v1 leaf at all.
 *
 * Deciding BEFORE the build, rather than registering leaves lazily on dispatch,
 * is what keeps the tree consistent: every root decoration runs over exactly the
 * commands that exist, so a leaf can never miss a decoration its siblings got.
 */

let scope: "all" | ReadonlySet<string> = "all";

/**
 * Admit only the domain(s) the command line names after a `v1` token. Over-matching
 * is harmless — a token that happens to equal a domain name builds that domain's
 * leaves for nothing — and under-matching cannot happen for a parseable `v1`
 * command line, whose domain is the first positional after `v1`.
 */
export function scopeV1LeavesToArgv(argv: readonly string[]): void {
  const at = argv.indexOf("v1");
  scope = new Set(at === -1 ? [] : argv.slice(at + 1).filter((token) => !token.startsWith("-")));
}

/** Back to the default, every domain. */
export function resetV1LeafScope(): void {
  scope = "all";
}

export function v1DomainInScope(domain: string): boolean {
  return scope === "all" || scope.has(domain);
}
