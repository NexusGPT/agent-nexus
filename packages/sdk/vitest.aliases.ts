import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Workspace specifiers this package's vitest suite must resolve to SOURCE.
 *
 * WHY THIS FILE EXISTS. A `workspace:` dependency's `exports` map can put a `node`
 * condition naming `./dist/` ahead of a `default` naming `./src/`, and vitest resolves
 * with the `node` condition, so a spec would read whatever that package last built
 * rather than its source. This table aliases each `workspace:` dependency to source.
 * This package has none today — `@nexus/types` installs from the registry as
 * `npm:@nexusgpt/types@…`, already built — so the table is empty, and it is where a
 * future workspace dependency is aliased.
 *
 * WHY AN ALIAS RATHER THAN THE `exports` MAP. The map is the dependency's own and serves
 * every consumer. The alias is local to this package's test run and changes nothing
 * that is built or published.
 *
 * DERIVED, NOT LISTED. `sourceAliasesFor` (`@nexusgpt/config/lib/source-aliases.cjs`) reads
 * the table off each `workspace:` dependency's `exports`, so a new subpath is aliased here
 * the moment it is exported. `scripts/workspace-imports-stay-aliased.test.ts` asserts every
 * workspace specifier this package imports is in it, and that each imported one resolves,
 * at run time, to the very module it names.
 *
 * WHY THIS SITS AT THE PACKAGE ROOT, and the guard in `scripts/`, when
 * `packages/cli` keeps both in `src/`. Anything in this package's `src/` that is
 * not a `.test.ts` or a `.conformance.ts` is emitted by `tsc -p
 * tsconfig.build.json` into `dist/` — the published tarball — and is classified
 * as PUBLISHABLE by the version-bump gate (`@nexusgpt/config`'s `lib/published-surface.mjs`),
 * so a test-only table there would ship a `.d.ts` to npm and oblige a release.
 * Here it reaches neither: `files` ships `dist` only, and tsup's entries never
 * import it.
 *
 * The public mirror (`NexusGPT/agent-nexus`) copies this whole directory and strips
 * devDependencies, `@nexusgpt/config` among them, so no suite runs there and this module is
 * never loaded.
 *
 * Values are ABSOLUTE paths; `vitest.config.ts`'s `path.resolve(__dirname, source)` leaves
 * them as they are.
 */
const { sourceAliasesFor }: typeof import("@nexusgpt/config/lib/source-aliases.cjs") =
  createRequire(import.meta.url)("@nexusgpt/config/lib/source-aliases.cjs");

export const WORKSPACE_SOURCE_ALIASES: Readonly<Record<string, string>> = sourceAliasesFor(
  path.dirname(fileURLToPath(import.meta.url))
);
