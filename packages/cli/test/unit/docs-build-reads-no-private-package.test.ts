import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

/**
 * `pnpm build` runs `scripts/emit-docs-artifacts.ts`, and the public mirror
 * (NexusGPT/agent-nexus) runs that build to publish the CLI. The mirror installs no
 * private package, so everything the emitter loads at runtime must be public: no
 * `@nexus/types` (the private `@nexusgpt/types`) and no `*.conformance.ts`, which is
 * where that package is allowed to be read. cli 3.15.0's first publish failed exactly
 * here, with MODULE_NOT_FOUND on `@nexus/types/public-api-v1`.
 *
 * The walk follows relative imports from the emitter and skips type-only imports,
 * which esbuild erases, so it sees what runs and nothing else.
 */
const CLI_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const ENTRY = join(CLI_ROOT, "scripts/emit-docs-artifacts.ts");
/** Assembled, so this file does not name the package it forbids. */
const PRIVATE_TYPES = `@nexus${"/"}types`;

const IMPORT =
  /^\s*(import|export)\s+(?!type\b)[^"';]*?\bfrom\s+["']([^"']+)["']|^\s*import\s+["']([^"']+)["']|\bimport\(\s*["']([^"']+)["']\s*\)/gm;

function resolveRelative(from: string, spec: string): string | null {
  const base = resolve(dirname(from), spec);
  for (const candidate of [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts")]) {
    if (candidate.endsWith(".ts") || candidate.endsWith(".tsx")) {
      if (existsSync(candidate)) return candidate;
    }
  }
  return null;
}

function runtimeClosure(entry: string): { files: Set<string>; bare: Map<string, string> } {
  const files = new Set<string>();
  const bare = new Map<string, string>();
  const queue = [entry];
  for (let file = queue.pop(); file !== undefined; file = queue.pop()) {
    if (files.has(file)) continue;
    files.add(file);
    for (const m of readFileSync(file, "utf8").matchAll(IMPORT)) {
      const spec = m[2] ?? m[3] ?? m[4];
      if (spec === undefined) continue;
      if (spec.startsWith(".")) {
        const target = resolveRelative(file, spec);
        if (target !== null) queue.push(target);
      } else if (!bare.has(spec)) {
        bare.set(spec, file);
      }
    }
  }
  return { files, bare };
}

describe("the docs build loads no private package", () => {
  const { files, bare } = runtimeClosure(ENTRY);
  const rel = (f: string) => f.slice(CLI_ROOT.length + 1);

  it("walks the real emitter graph", () => {
    expect(files.size).toBeGreaterThan(20);
    expect([...files].map(rel)).toContain("src/docs-page.render.ts");
    expect([...bare.keys()]).toContain("commander");
  });

  it("reaches no conformance module", () => {
    expect([...files].map(rel).filter((f) => f.endsWith(".conformance.ts"))).toEqual([]);
  });

  it(`imports nothing from ${PRIVATE_TYPES}`, () => {
    const offenders = [...bare]
      .filter(([spec]) => spec === PRIVATE_TYPES || spec.startsWith(`${PRIVATE_TYPES}/`))
      .map(([spec, file]) => `${spec} (from ${rel(file)})`);
    expect(offenders).toEqual([]);
  });

  it("the matcher sees a value import and skips a type-only one", () => {
    const src = [
      `import { a } from "${PRIVATE_TYPES}/x";`,
      `import type { b } from "${PRIVATE_TYPES}/y";`,
      `export { c } from "./c";`
    ].join("\n");
    const specs = [...src.matchAll(IMPORT)].map((m) => m[2] ?? m[3] ?? m[4]);
    expect(specs).toEqual([`${PRIVATE_TYPES}/x`, "./c"]);
  });
});
