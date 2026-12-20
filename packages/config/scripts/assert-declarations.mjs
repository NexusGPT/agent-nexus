#!/usr/bin/env node
/**
 * Fail a package build whose output is missing a file its own manifest promises.
 *
 * ── The failure this exists for ─────────────────────────────────────────────
 *
 * `@nexus/types` builds in two halves: tsup writes the JavaScript and cleans
 * `dist/` first, then `tsc -b tsconfig.build.json` writes the declarations. With
 * the buildinfo named `./dist/.tsbuildinfo`, tsup's clean did not match it
 * (tinyglobby, `dot: false`), so it outlived the 1,266 declarations it described.
 * The next `tsc -b` read it, concluded the project was up to date, and emitted
 * NOTHING.
 *
 * The build exited 0. `pnpm build` was green. The package on disk had a complete
 * `dist/` of JavaScript and not one `.d.ts` in it, and the failure surfaced
 * several jobs later as TS6305 in every consumer — a message about the CONSUMER's
 * project references, pointing nowhere near the package that was actually empty.
 *
 * `scripts/typecheck-guards.ts` refuses the dotted filename that caused this. This
 * is the other half, and it is the half that generalises: it does not care WHY the
 * declarations are missing, only that a package which promises them shipped
 * without them. A clean that grows a new glob, a `tsc -b` that skips for some
 * other reason, a botched `outDir` — all of them land here, at the build that
 * produced the empty directory, instead of in a consumer's typecheck.
 *
 * ── Why it judges EVERY target and not only the `types` ones ────────────────
 *
 * It used to collect `types` conditions alone, and that under-reach left the
 * `import` and `require` conditions — the ones a consumer RUNS — judged by
 * nothing at all. The two halves of a package's build are written down
 * separately: `tsup.config.ts` names the entries esbuild bundles into
 * `dist/*.mjs` / `dist/*.js`, and `tsconfig.build.json` emits `dist/*.d.ts` from
 * the whole program. Delete one `entry` line and the declaration still emits, so
 * every `types` target resolves, every other condition of that subpath resolves
 * to nothing, and the package publishes a subpath whose runtime file was never
 * built. A consumer's first `require` of it is MODULE_NOT_FOUND.
 *
 * Measured on `@nexusgpt/types-testing` by removing one `entry` from its tsup
 * config: the whole publish-parity spec arm stayed green (30 tests, exit 0), the
 * `published-inputs.json` census stayed byte-for-byte current — a module that is
 * still in the declaration program never becomes `inert` — and the manifest
 * carried `./dist/<name>.mjs` and `./dist/<name>.js` with nothing behind either.
 *
 * So the rule is now the one a consumer actually depends on: every path this
 * manifest names, under `outDir`, exists after the build. `publishConfig.exports`
 * is read beside `exports` because pnpm packs that map IN PLACE OF `exports`, and
 * `main` / `module` / `types` / `typings` / `bin` are read because a resolver and
 * npm reach those without any exports map at all. A target outside `outDir` is
 * not this gate's business — the workspace `default: "./src/..."` conditions are
 * source, and `packages/config/scripts/assert-published-closure.mjs` is what refuses a target
 * outside `files`.
 *
 * ── Why it is a build step and not a test ──────────────────────────────────
 *
 * It has to run wherever the package is BUILT, and that is four places with
 * nothing in common: a developer's `pnpm build`, the CI `build:packages` inside
 * postinstall, `RUN cd packages/types && pnpm run build` in
 * `deployment/backend/Dockerfile`, and the public mirror's release build. A
 * vitest spec covers none of them. Wired into the build script, the assertion
 * cannot be reached around.
 *
 * ── Why it is a `bin` of `@nexusgpt/config` and not a path ────────────────────
 *
 * Every caller depends on `@nexusgpt/config` and runs `assert-declarations dist`,
 * so the file is found through the dependency rather than through the repository's
 * layout. A caller reaching it as `../config/scripts/...` would stop resolving the
 * moment `@nexusgpt/config` comes from the registry instead of from this workspace.
 * Two build contexts have no installed `@nexusgpt/config` behind that bin, and each
 * carries this one file instead:
 *
 *  - the backend image installs before it copies sources, and pnpm 10 creates NO
 *    bin shim whose target file is absent at install time (a `WARN Failed to create
 *    bin` and exit 0), so `deployment/backend/Dockerfile` copies this file into the
 *    install layer beside `packages/config/package.json`;
 *  - the public mirror strips `@nexusgpt/config`, so `scripts/_lib/mirror-stripped-bins.mjs`
 *    rewrites the mirrored call to `node ../config/scripts/assert-declarations.mjs`
 *    and the sync carries this file (`MIRROR_ROOT_PATHS`).
 *
 * Zero dependencies, plain `node`, on purpose: both of those contexts carry this
 * file ALONE, and anything it imported would be one more thing absent exactly there.
 *
 * Usage, from the package root of a package that depends on `@nexusgpt/config`:
 *   assert-declarations <outDir>
 */
import fs from "node:fs";
import path from "node:path";

/** Every `.d.ts` under `dir`, recursively. */
function declarations(dir) {
  const found = [];
  const walk = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith(".d.ts")) found.push(full);
    }
  };
  walk(dir);
  return found;
}

/** Every file under `dir`, recursively, as a repo-relative POSIX path. */
function filesUnder(cwd, dir) {
  const found = [];
  const abs = path.join(cwd, dir);
  if (!fs.existsSync(abs)) return found;
  const walk = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else found.push(path.relative(cwd, full).split(path.sep).join("/"));
    }
  };
  walk(abs);
  return found;
}

/** Collect every string value under an exports subpath, keyed by its condition. */
function stringsUnder(node, out = []) {
  if (typeof node === "string") {
    out.push(node);
    return out;
  }
  if (typeof node !== "object" || node === null) return out;
  for (const value of Object.values(node)) stringsUnder(value, out);
  return out;
}

const clean = (entry) => entry.replace(/^\.\//, "");

/**
 * The manifest fields whose string value a resolver or npm turns into a file
 * without consulting `exports` at all: the pre-`exports` fallbacks, and `bin`,
 * which npm symlinks onto a consumer's PATH.
 */
const FILE_FIELDS = ["main", "module", "types", "typings"];

/**
 * Every path the manifest promises, that lives under `outDir`.
 *
 * Read from the manifest rather than listed here, because the manifest is what a
 * consumer actually resolves through. A partial emit — the shape a `rootDir`
 * mistake, a half-finished `tsc`, or a deleted tsup `entry` produces — leaves the
 * directory non-empty and one entry point missing, which the count alone would
 * pass.
 *
 * ── Pattern subpaths ("./contracts/*") ─────────────────────────────────────
 *
 * A pattern's target is not a path and never exists on disk, so taking it
 * literally reports every pattern as a missing entry point. Skipping it
 * instead is the failure this whole file exists to prevent, one level down: a
 * pattern is the entry point a consumer resolves through, and an unemitted
 * expansion of it resolves to nothing exactly like an unemitted literal.
 *
 * So a pattern is EXPANDED, from the source side. The same subpath carries a
 * source target (`./src/api/domains/*\/index.ts`); every file that actually
 * matches it is a subpath a consumer can import today, and each one's `*` is
 * substituted into every target of that subpath. One pattern therefore asserts N
 * files rather than one — strictly more than the literal case, and it cannot
 * fall behind the tree, because the expansion is read off the tree.
 *
 * A pattern that expands to NOTHING is reported too: it is a subpath the
 * manifest publishes and nothing can satisfy.
 */
function promisedTargets(manifest, outDir, cwd) {
  const promised = new Set();
  const emptyPatterns = [];

  const record = (entry) => {
    const rel = clean(entry);
    if (rel === outDir || rel.startsWith(`${outDir}/`)) promised.add(rel);
  };

  // BOTH maps. pnpm packs `publishConfig.exports` IN PLACE OF `exports`, so each
  // one is a map some consumer resolves against and a target in either has to be
  // on disk. Keys that appear in both cost nothing — `promised` is a Set.
  const maps = [manifest.exports, manifest.publishConfig?.exports];
  for (const [subpath, node] of maps.flatMap((map) => Object.entries(map ?? {}))) {
    const targets = stringsUnder(node).map(clean);
    if (!subpath.includes("*")) {
      for (const t of targets) record(t);
      continue;
    }
    // Source side of this subpath: the target that is not under outDir.
    const source = targets.find((s) => !s.startsWith(`${outDir}/`));
    if (source === undefined || !source.includes("*")) {
      // No source pattern to expand from — assert the literal and let it fail
      // loudly rather than silently skipping a published subpath.
      for (const t of targets) record(t);
      continue;
    }
    const [srcPrefix, srcSuffix] = source.split("*");
    const candidates = filesUnder(cwd, srcPrefix.split("/")[0]);
    const captures = candidates
      .filter((f) => f.startsWith(srcPrefix) && f.endsWith(srcSuffix))
      .map((f) => f.slice(srcPrefix.length, f.length - srcSuffix.length))
      .filter((c) => c.length > 0 && !c.includes("*"));
    if (captures.length === 0)
      emptyPatterns.push(`${subpath}  (source pattern ${source} matched nothing)`);
    for (const t of targets) for (const c of captures) record(t.replace("*", c));
  }

  for (const field of FILE_FIELDS) {
    if (typeof manifest[field] === "string") record(manifest[field]);
  }
  // `bin` is either one path or a map of command name to path; npm symlinks each.
  const { bin } = manifest;
  if (typeof bin === "string") record(bin);
  else if (bin !== null && typeof bin === "object") {
    for (const value of Object.values(bin)) if (typeof value === "string") record(value);
  }

  return { promised: [...promised], emptyPatterns };
}

function main() {
  const outDir = process.argv[2];
  if (outDir === undefined) {
    console.error("assert-declarations: usage: assert-declarations <outDir>");
    process.exit(2);
  }

  const cwd = process.cwd();
  const manifestPath = path.join(cwd, "package.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const name = manifest.name ?? path.basename(cwd);
  const abs = path.join(cwd, outDir);

  if (!fs.existsSync(abs)) {
    console.error(
      `assert-declarations: ${name} finished its build with no ${outDir}/ at all (${abs}).\n` +
        `  Nothing downstream can resolve this package's types. Check that the build's ` +
        `tsc step ran and wrote where its tsconfig's outDir says.`
    );
    process.exit(1);
  }

  const { promised, emptyPatterns } = promisedTargets(manifest, outDir, cwd);
  const emitted = declarations(abs);
  // Only a package that PROMISES a declaration owes one. `@agent-nexus/cli` builds
  // with `dts: false` and no `tsc` step at all — its manifest names one `bin` target
  // and no `types` anywhere — so a blanket "zero .d.ts is a failure" would refuse a
  // correct build and keep that package's one target judged by nothing. The promise
  // is read off the manifest, so a package that starts promising declarations is
  // held to this the moment it does.
  const promisesDeclarations = promised.some((entry) => /\.d\.[cm]?ts$/.test(entry));
  if (promisesDeclarations && emitted.length === 0) {
    console.error(
      `assert-declarations: ${name} built ${outDir}/ with ZERO .d.ts files in it.\n` +
        `  The build exited 0 and the package is empty of types, so every consumer will fail\n` +
        `  TS6305 ("Output file ... has not been built from source file ...") — a message about\n` +
        `  the CONSUMER's project references that points nowhere near this package.\n` +
        `  The known cause: a tsBuildInfoFile that tsup's clean does not delete (a dotted\n` +
        `  basename — tinyglobby runs with dot:false), so it outlives the declarations, and\n` +
        `  \`tsc -b\` then reports the project up to date and emits nothing. Check\n` +
        `  compilerOptions.tsBuildInfoFile in this package's build tsconfig; it must live\n` +
        `  inside ${outDir}/ and must NOT start with a dot.`
    );
    process.exit(1);
  }

  // BEFORE the empty-population refusal below, because a pattern that expands to
  // nothing produces an empty population BY THAT CAUSE, and the two prescribe
  // different work: one is a manifest naming nothing, the other is a published
  // subpath whose source side matched no file.
  if (emptyPatterns.length > 0) {
    console.error(
      `assert-declarations: ${name} publishes ${emptyPatterns.length} pattern subpath(s) that\n` +
        `  expand to nothing, so every import through them resolves to nothing:\n` +
        emptyPatterns.map((entry) => `    ${entry}`).join("\n")
    );
    process.exit(1);
  }

  // A package whose manifest names NOTHING under outDir gives this gate an empty
  // population, and every assertion below is then vacuously true. That is the one
  // way a green here can mean nothing at all, so it is a refusal rather than a pass.
  if (promised.length === 0) {
    console.error(
      `assert-declarations: ${name} names NOT ONE path under ${outDir}/ in its own\n` +
        `  package.json — no "exports", no "publishConfig.exports", no main/module/types/\n` +
        `  typings and no "bin" target rooted there. So this gate has an EMPTY population\n` +
        `  and every check it runs is vacuously true. Either the manifest should name what\n` +
        `  the build produces, or this package should not be running this gate.`
    );
    process.exit(1);
  }

  const missing = promised.filter((entry) => !fs.existsSync(path.join(cwd, entry)));
  if (missing.length > 0) {
    // Which HALF of the build owes each path, because the two have opposite
    // fixes: a declaration comes from `tsc -p/-b`, everything else from a tsup
    // `entry`, and a missing runtime file with its declaration present is the
    // signature of a deleted entry line.
    const owedBy = (entry) =>
      /\.d\.[cm]?ts$/.test(entry) ? "the declaration build" : "a tsup entry";
    const bundled = missing.filter((entry) => owedBy(entry) === "a tsup entry");
    console.error(
      `assert-declarations: ${name} emitted ${emitted.length} declaration(s) but ${missing.length}\n` +
        `  file(s) named by this package's own manifest are ABSENT from ${outDir}/:\n` +
        missing.map((entry) => `    ${entry}   <- owed by ${owedBy(entry)}`).join("\n") +
        `\n  A consumer resolving one of those gets MODULE_NOT_FOUND. The emit is PARTIAL, which\n` +
        `  a count of files in ${outDir}/ cannot see.\n` +
        (bundled.length > 0
          ? `  ${bundled.length} of them is a bundler output, so check tsup.config.ts's \`entry\`\n` +
            `  list first: deleting an entry still leaves the declaration emitting, so every\n` +
            `  "types" condition of that subpath resolves while its "import"/"require" do not.\n`
          : `  Every one is a declaration, so check the build tsconfig's include/exclude and\n` +
            `  rootDir against the paths above.\n`)
    );
    process.exit(1);
  }

  console.log(
    `assert-declarations: ${name} — ${emitted.length} declarations in ${outDir}/, ` +
      `${promised.length} manifest target(s) resolved (pattern subpaths expanded from source)`
  );
}

main();
