/**
 * THE ROOT `.oxlintrc.json`'s `_hidden` FENCE FIRES ON `packages/cli`, UNDER OXLINT, RUN THE WAY
 * THIS PACKAGE'S OWN `lint` SCRIPT RUNS IT.
 *
 * The fence is a `nexus/restricted-syntax` entry in an `overrides` block whose `files` glob is
 * `packages/cli/**\/*.ts`. `pnpm lint` runs `oxlint .` from `packages/cli`, which has no
 * `.oxlintrc.json` of its own, so the fence is reached only through the root config — and a
 * fence whose glob is matched against the wrong directory, or whose selector oxlint's esquery
 * parses differently, fires nowhere and says nothing. So it is asked of oxlint itself.
 *
 * The question is put in a scratch MIRROR rather than the checkout, so no planted file is ever
 * seen by another run: the root config is copied to the mirror's root with its `options` dropped
 * (`typeAware` would start a type checker the fence does not need), `node_modules` is a symlink
 * to the real one so the shipped `nexus` plugin and presets load, and the only sources are the
 * planted ones. oxlint then runs from the mirror's `packages/cli` with the arguments read off
 * this package's `lint` script.
 *
 * The scope carries three controls beside its violations:
 *   - a CLEAN file at the fenced path, which must not fire — a fence that fires on everything
 *     would pass the violation arms;
 *   - the file count equal to what was planted, so the clean file's silence is a file oxlint
 *     READ rather than one it skipped;
 *   - the same plants under the config with the fence's override removed, which must report
 *     nothing — so the hits are the fence's, and not some other rule's with the same code.
 *
 * The message is read off the root config rather than retyped, so the assertion follows an edit
 * to it instead of pinning its old text.
 */
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import ts from "typescript";
import { describe, expect, it } from "vitest";

import { spawnAsync } from "./support/child-process-async";

const REPO_ROOT = join(__dirname, "..", "..", "..", "..");
const CWD = "packages/cli";
const FENCE = "nexus(restricted-syntax)";
const OXLINT_BIN = join(
  dirname(createRequire(join(REPO_ROOT, "package.json")).resolve("oxlint/package.json")),
  "bin",
  "oxlint"
);

interface Override {
  readonly files?: readonly string[];
  readonly rules?: Record<string, unknown>;
}
interface OxlintConfig {
  options?: unknown;
  overrides?: Override[];
}

/** The root config, read as oxlint reads it: JSONC, `//` comments allowed. */
async function rootConfig(): Promise<OxlintConfig> {
  const path = join(REPO_ROOT, ".oxlintrc.json");
  const parsed = ts.parseConfigFileTextToJson(path, await readFile(path, "utf8"));
  if (parsed.error !== undefined) throw new Error("the root .oxlintrc.json does not parse");
  return parsed.config as OxlintConfig;
}

/** Does this override hold a restricted-syntax entry whose selector names `_hidden`? */
const isHiddenFence = (block: Override): boolean => {
  const setting = block.rules?.["nexus/restricted-syntax"];
  return (
    Array.isArray(setting) &&
    setting
      .slice(1)
      .some((entry: { selector?: unknown }) => String(entry.selector).includes("_hidden"))
  );
};

/** The `_hidden` fence's message, refusing zero or several fences. */
function fenceMessage(config: OxlintConfig): string {
  const messages = (config.overrides ?? []).filter(isHiddenFence).flatMap((block) =>
    ((block.rules?.["nexus/restricted-syntax"] ?? []) as { selector?: string; message?: string }[])
      .slice(1)
      .filter((entry) => String(entry.selector).includes("_hidden"))
      .map((entry) => String(entry.message))
  );
  if (messages.length !== 1)
    throw new Error(`expected one _hidden fence, found ${messages.length}`);
  return messages[0];
}

/** This package's own `lint` script, split into oxlint's arguments. Refuses anything else. */
async function lintArgs(): Promise<string[]> {
  const manifest = JSON.parse(await readFile(join(REPO_ROOT, CWD, "package.json"), "utf8")) as {
    scripts?: { lint?: string };
  };
  const words = (manifest.scripts?.lint ?? "").split(/\s+/).filter((word) => word !== "");
  if (words[0] !== "oxlint") throw new Error(`${CWD}'s lint script is not a bare oxlint run`);
  return words.slice(1);
}

const PLANTED = {
  "src/__fence_probe__/hidden-dot.ts":
    "declare const c: { _hidden: boolean };\nexport const h = c._hidden;\n",
  "src/__fence_probe__/hidden-computed.ts":
    'declare const c: Record<string, boolean>;\nexport const h = c["_hidden"];\n',
  // CONTROL — the public property, at the fenced path. Must not fire.
  "src/__fence_probe__/clean.ts":
    "declare const c: { hidden: boolean };\nexport const h = c.hidden;\n"
} as const;

/** Lint the planted files under `config`, in a scratch mirror; fence messages per file. */
async function lintPlanted(
  config: OxlintConfig
): Promise<{ files: number; hits: Map<string, string[]> }> {
  const mirror = await mkdtemp(join(tmpdir(), "fence-probe-"));
  try {
    await symlink(join(REPO_ROOT, "node_modules"), join(mirror, "node_modules"));
    await writeFile(
      join(mirror, ".oxlintrc.json"),
      JSON.stringify({ ...config, options: undefined })
    );
    await mkdir(join(mirror, CWD, "src", "__fence_probe__"), { recursive: true });
    await writeFile(
      join(mirror, CWD, "package.json"),
      await readFile(join(REPO_ROOT, CWD, "package.json"))
    );
    for (const [path, source] of Object.entries(PLANTED))
      await writeFile(join(mirror, CWD, path), source);
    const run = await spawnAsync(
      process.execPath,
      [OXLINT_BIN, "--format", "json", ...(await lintArgs())],
      {
        cwd: join(mirror, CWD)
      }
    );
    // Exit 1 is a reported error, which is the answer here; anything else is a run that never
    // linted, and an empty report off it would read as a fence that does not fire.
    if (run.status !== 0 && run.status !== 1)
      throw new Error(`oxlint exit ${String(run.status)}: ${run.stderr}`);
    const report = JSON.parse(run.stdout) as {
      number_of_files: number;
      diagnostics: { code?: string; filename: string; message: string }[];
    };
    const hits = new Map<string, string[]>();
    for (const { code, filename, message } of report.diagnostics) {
      if (code === FENCE) hits.set(filename, [...(hits.get(filename) ?? []), message]);
    }
    return { files: report.number_of_files, hits };
  } finally {
    await rm(mirror, { recursive: true, force: true });
  }
}

describe("the root config's `_hidden` fence fires on packages/cli", () => {
  it("reports both spellings with the root config's message, and not the clean file", async () => {
    const config = await rootConfig();
    const message = fenceMessage(config);
    const { files, hits } = await lintPlanted(config);
    expect({
      files,
      dot: hits.get("src/__fence_probe__/hidden-dot.ts"),
      computed: hits.get("src/__fence_probe__/hidden-computed.ts"),
      clean: hits.get("src/__fence_probe__/clean.ts") ?? []
    }).toEqual({
      files: Object.keys(PLANTED).length,
      dot: [message],
      computed: [message],
      clean: []
    });
  }, 60_000);

  it("CONTROL — without the fence's override the same files report nothing", async () => {
    const config = await rootConfig();
    const unfenced = {
      ...config,
      overrides: (config.overrides ?? []).filter((block) => !isHiddenFence(block))
    };
    expect(unfenced.overrides.length).toBe((config.overrides ?? []).length - 1);
    const { files, hits } = await lintPlanted(unfenced);
    expect({ files, hits: [...hits] }).toEqual({ files: Object.keys(PLANTED).length, hits: [] });
  }, 60_000);
});
