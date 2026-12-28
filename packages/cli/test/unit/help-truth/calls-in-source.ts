// Every `!` below follows an explicit bounds or length check, or a regex match already
// tested for null. A widening `?? ""` would turn an impossible index into a SILENTLY
// EMPTY value, the exact false green this scanner exists to prevent.
/* eslint-disable @typescript-eslint/no-non-null-assertion -- see the note above */

/**
 * WHY THE CONTRACT ARM IS STATIC, AND WHY IT MUST BE.
 *
 * The obvious way to learn which route an example hits is to RUN it against a
 * stubbed transport. That was built, and it is unshippable: `auth login` blocks
 * on `readline` against stdin, `auth` and `channel` shell out to `xdg-open`, and
 * `upgrade` — plus 18 HIDDEN aliases of it — calls `execSync` on a global npm
 * install. A test that executes arbitrary command actions installs packages and
 * hangs. Measured: the run wedged on the second command it reached.
 *
 * So the route is resolved by reading source, through two hops that both carry a
 * literal and are both floored:
 *
 *   1. Each `Command` is tied to the FILE AND LINE that created it, by wrapping
 *      `Command.prototype.command` and reading the stack — exact, and it needs no
 *      assumption that source order matches registration order.
 *   2. Its source slice names SDK calls, `client.<resource>.<method>(…)`, and the
 *      SDK's own resource files carry the verb and path as literals
 *      (`this.http.request("POST", "/folders")`). That pair keys the Public API
 *      v1 descriptor, which owns the Body, Params and PathVars schemas.
 *
 * A command whose route does not resolve is COUNTED and reported, never skipped —
 * it is the honest measure of how far this arm can see.
 */

/**
 * EVERY `client.<prop>.<method>(` a command's own source slice performs.
 *
 * All of them, not the first: `agent delete` reads the agent before deleting it,
 * so the first call is `agents.get` and a gate keyed on it reports a DELETE
 * example against a GET descriptor. The rules take the CONSENSUS of the set and
 * abstain when it disagrees, which is the only answer a text scan has earned.
 */
export function sdkCallsIn(slice: string): string[] {
  return [
    ...new Set(
      [
        ...slice.matchAll(/\bclient\.([A-Za-z][\w]*)\.([A-Za-z][\w]*)(?:\.([A-Za-z][\w]*))?\s*\(/g)
      ].map((m) => (m[3] ? `${m[1]}.${m[2]}.${m[3]}` : `${m[1]}.${m[2]}`))
    )
  ];
}

/**
 * EVERY raw transport call a command's own source slice performs, in the two
 * spellings the CLI actually uses.
 *
 * This is the DELIBERATE COMPLEMENT to {@link sdkCallsIn}: it finds the commands
 * that reach the API without going through an SDK resource at all. Both spellings
 * are real and neither is a hypothetical —
 *
 *   http().request("DELETE", `/agents/${id}`)             // positional
 *   { method: "GET", path: "/api/vibe/cluster" }          // object literal
 *
 * — and the DIFFERENCE between them is the whole reason this exists. A route
 * found here that RESOLVES to a v1 descriptor means the contract is present and
 * the CLI is bypassing its own SDK, which is fixable. A route that resolves to
 * nothing means the command talks to a surface the v1 contract does not describe,
 * which is correct and permanent. Without this function both look identical to
 * `sdkCallsIn` — it finds no `client.x.y(` either way — and a namespace with a
 * fully specified contract reads exactly like one with no API at all.
 */
export function transportCallsIn(slice: string): { method: string; path: string }[] {
  const out: { method: string; path: string }[] = [];
  const seen = new Set<string>();
  const push = (method: string, path: string): void => {
    const key = `${method} ${path}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ method, path });
  };

  for (const m of slice.matchAll(
    /\.request\w*(?:<[\s\S]*?>)?\s*\(\s*"([A-Z]+)"\s*,\s*[`"]([^`"]*)[`"]/g
  )) {
    push(m[1]!, m[2]!);
  }
  // The object form names its two keys in either order, so both are matched
  // rather than assuming the one this codebase happens to write today.
  for (const m of slice.matchAll(/method:\s*"([A-Z]+)"\s*,\s*path:\s*[`"]([^`"]*)[`"]/g)) {
    push(m[1]!, m[2]!);
  }
  for (const m of slice.matchAll(/path:\s*[`"]([^`"]*)[`"]\s*,\s*method:\s*"([A-Z]+)"/g)) {
    push(m[2]!, m[1]!);
  }
  return out;
}
