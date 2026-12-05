import path from "node:path";

/**
 * A relative specifier resolved onto a file this scan actually indexed.
 *
 * Bare specifiers (`node:fs`, `commander`, `typescript`) resolve to nothing on
 * purpose: they are outside the tree, so no walk can continue through them.
 *
 * Its own file because BOTH `index-imports.ts` and `index-reexports.ts` resolve
 * through it, and they are deliberately separate concerns — see `module-index.ts`
 * on why folding a re-export into `imports` would invent edges. A helper two
 * siblings share belongs to neither of them.
 */
export function resolveSpecifier(
  fromFile: string,
  specifier: string,
  known: ReadonlySet<string>
): string | null {
  if (!specifier.startsWith(".")) return null;
  const base = path.resolve(path.dirname(fromFile), specifier);
  for (const candidate of [base, `${base}.ts`, path.join(base, "index.ts")]) {
    if (known.has(candidate)) return candidate;
  }
  return null;
}
