// Every `!` below follows an explicit bounds or length check, or a regex match already
// tested for null. A widening `?? ""` would turn an impossible index into a SILENTLY
// EMPTY value, the exact false green this scanner exists to prevent.
/* eslint-disable @typescript-eslint/no-non-null-assertion -- see the note above */

/** The `--flag value` pairs an example passes, long names only, `--` stripped. */
export function flagValuesIn(argv: readonly string[]): Map<string, string> {
  const out = new Map<string, string>();
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i]!;
    if (!token.startsWith("--")) continue;
    const eq = token.indexOf("=");
    if (eq > 0) {
      out.set(token.slice(2, eq), token.slice(eq + 1));
      continue;
    }
    const next = argv[i + 1];
    if (next !== undefined && !next.startsWith("--")) out.set(token.slice(2), next);
  }
  return out;
}

/** `--parent-id` → `parentId`, the spelling every body field uses. */
export function camel(flag: string): string {
  return flag.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
}
