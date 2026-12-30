import { existsSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";
import { beforeAll, describe, expect, it } from "vitest";

import { type DiscoveryRule, readDiscoveryRule } from "./registrar-discovery-rule.testkit";

/**
 * DOES THE ERASABLE-SYNTAX PROGRAM READ EVERY MODULE THE DISCOVERY HOP LOADS?
 *
 * `tsconfig.strip.json` exists so a parameter property, an `enum` or a runtime
 * `namespace` anywhere in a strip-run script's import graph becomes a typecheck
 * error instead of an `ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX` at spawn time. Static
 * imports do not reach the whole graph: `command-universe/registrar-discovery.ts`
 * loads every command with a specifier computed from `readdirSync`, which
 * TypeScript resolves to nothing, so the config's `include` is what puts that
 * directory into the program.
 *
 * Every arm below reads the two real things that claim is about, and no string
 * this file assembled to compare against itself:
 *
 *   1. THE DISCOVERY SITE. `registrar-discovery.ts` is parsed, and the directory
 *      and the file predicate are DERIVED from its syntax tree, then applied to
 *      the real directory listing. Move the directory, add a second `readdirSync`,
 *      pass it options (`{ recursive: true }`) or change a suffix, and the derived
 *      population changes or the reader refuses by name.
 *   2. THE PROGRAM. `ts.createProgram` over `tsconfig.strip.json` is the compiler's
 *      own answer to "which files does this program read", the same one
 *      `tsc --listFiles` prints. `tsc` and this agree on the file count at the
 *      time of writing; the command that compares them is in the config's header.
 *
 * ⚠️ IT BUILDS A PROGRAM IN-PROCESS AND SPAWNS NOTHING ON PURPOSE. `pr-checks.yml`'s
 * header records `Tests: Vitest` going red on `packages/cli` with every test
 * passing, from a `spawnSync` under a worker whose RPC deadline the suite cannot
 * raise. `createProgram` parses and resolves; it does not typecheck, so it costs
 * a fraction of a second and a turn of the loop is never starved for long.
 *
 * WHAT RUNS IT IN CI: the `Tests: Vitest` context, through `packages/cli`'s own
 * `test` script. The typecheck itself (`pnpm typecheck` in this package, and the
 * root `typecheck:scripts`) is the `Typecheck` context and is what the program
 * exists for; this file only guards what that program is allowed to be blind to.
 *
 * 🔴 WHAT IT STILL CANNOT SEE. Another computed `import()` in a strip-run
 * script's graph, pointing at a directory no `include` covers, re-opens the same
 * hole with every arm here green: the reader below answers for the ONE discovery
 * site. And it reads the TypeScript the spec runs under, which may resolve a
 * module differently from the `tsc` the `typecheck` script runs.
 */

const PACKAGE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DISCOVERY_SOURCE = join(PACKAGE_ROOT, "src/command-universe/registrar-discovery.ts");
const STRIP_CONFIG = join(PACKAGE_ROOT, "tsconfig.strip.json");

const posix = (path: string): string => path.replace(/\\/g, "/");

describe("the strip program covers what registrar-discovery.ts loads", () => {
  let rule: DiscoveryRule;
  /** What discovery would load: the derived predicate over the real directory listing. */
  let loaded: string[];
  /** The compiler's own file list for `tsconfig.strip.json`. */
  let program: Set<string>;

  beforeAll(() => {
    rule = readDiscoveryRule(DISCOVERY_SOURCE);
    loaded = readdirSync(rule.directory)
      .filter((file) => rule.accepts(file))
      .sort()
      .map((file) => posix(join(rule.directory, file)));

    const parsed = ts.getParsedCommandLineOfConfigFile(
      STRIP_CONFIG,
      {},
      {
        ...ts.sys,
        onUnRecoverableConfigFileDiagnostic: (diagnostic) => {
          throw new Error(ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"));
        }
      }
    );
    if (parsed === undefined || parsed.errors.length > 0)
      throw new Error("tsconfig.strip.json did not parse");
    const built = ts.createProgram({
      rootNames: parsed.fileNames,
      options: parsed.options,
      projectReferences: parsed.projectReferences
    });
    program = new Set(built.getSourceFiles().map((file) => posix(file.fileName)));
  }, 60_000);

  const inPackage = (relative: string): string => posix(join(PACKAGE_ROOT, relative));

  it("reads a population that holds a known member and not a coined one", () => {
    // 🔴 THE MEMBERSHIP ASSERTION OVER THE POPULATION, NOT ONLY A CONTROL OVER ITS
    // CONTENT. A resolver built for this question once put the graph at 1,787 files and
    // reported a clean zero with `drive-deps.ts` ABSENT from its own population, where
    // Node's loader reports 1,868 with it present; a live control and a coined control
    // over what was found INSIDE the files both pass over a population missing half its
    // members. So both enumerations are asked for a known member, and for a coined one
    // that must be absent.
    const known = inPackage("src/commands/json-one-document.scan.ts");
    const coined = inPackage("src/commands/zzqq-coined-module.ts");
    expect(existsSync(known)).toBe(true);
    expect(existsSync(coined)).toBe(false);

    expect(loaded).toContain(known);
    expect(loaded).not.toContain(coined);
    expect(program.has(known)).toBe(true);
    expect(program.has(coined)).toBe(false);
  });

  it("reads the two suffixes discovery skips, from discovery", () => {
    // The skips are what keep specs and conformance files out of the loaded set. Were the
    // reader to find none, `loaded` would include them and the narrowness arm below would
    // be the only thing left standing guard.
    expect([...rule.suffixes].sort()).toEqual([".conformance.ts", ".test.ts", ".ts"]);
  });

  it("puts every module discovery loads into the program", () => {
    const outside = loaded.filter((file) => !program.has(file));
    expect(outside).toEqual([]);
  });

  it("reaches the subtree behind the hop through the loaded modules' own imports", () => {
    // `drive-deps.ts` sits in a SUBDIRECTORY discovery never lists — it enters the program
    // only because a loaded module imports it, which is the half of the graph the old
    // `include: []` left unread. In the program and NOT in `loaded` is the shape that
    // proves `include` + static imports is what reaches it.
    const subtree = inPackage("src/commands/json-one-document/drive-deps.ts");
    expect(existsSync(subtree)).toBe(true);
    expect(loaded).not.toContain(subtree);
    expect(program.has(subtree)).toBe(true);
  });

  it("stays narrow: no spec or conformance file the discovery skips, and nothing broad", () => {
    // Inheriting `tsconfig.json`'s own include would pull every file under `src` — and,
    // through their type imports, `@nexusgpt/types`' enums — into a program that answers for
    // these scripts alone. `admin-wire-types.conformance.ts` is a src file nothing a
    // strip-run script imports reaches, so it is in the program only when `include` is wide.
    const broadOnly = inPackage("src/admin-wire-types.conformance.ts");
    expect(existsSync(broadOnly)).toBe(true);
    expect(program.has(broadOnly)).toBe(false);

    const skipped = readdirSync(rule.directory)
      .filter((file) => !rule.accepts(file))
      .map((file) => posix(join(rule.directory, file)));
    expect(skipped.length).toBeGreaterThan(0);
    expect(skipped.filter((file) => program.has(file))).toEqual([]);
  });
});
