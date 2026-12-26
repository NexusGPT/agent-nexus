import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { V8_WORKAROUND_FLAGS } from "@nexusgpt/config/test-runner/v8-workaround.mjs";
import { describe, expect, it } from "vitest";

/**
 * Every package's test run starts node, and every fork vitest spawns, with `@nexusgpt/config`'s
 * `V8_WORKAROUND_FLAGS`. The packages copied into the public mirror cannot import that list —
 * the mirror strips `@nexusgpt/config` — so their `vitest.config.ts` and their `test` script
 * write it as LITERALS, and this compares each literal with the installed list.
 */
const PACKAGES_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const packageDirs = readdirSync(PACKAGES_DIR).filter((dir) =>
  existsSync(join(PACKAGES_DIR, dir, "vitest.config.ts"))
);

/** The string literals of `execArgv: [ … ]`, or undefined when the config spreads the import. */
function literalExecArgv(dir: string): string[] | undefined {
  const config = readFileSync(join(PACKAGES_DIR, dir, "vitest.config.ts"), "utf8");
  const list = /execArgv:\s*\[([^\]]*)\]/.exec(config)?.[1];
  if (list === undefined || list.includes("...")) return undefined;
  return [...list.matchAll(/"([^"]*)"/g)].map((m) => m[1] ?? "");
}

/** The node flags ahead of the script path in `scripts.test`, or undefined when it names none. */
function literalTestScriptFlags(dir: string): string[] | undefined {
  const manifest = JSON.parse(readFileSync(join(PACKAGES_DIR, dir, "package.json"), "utf8")) as {
    scripts?: { test?: string };
  };
  const [command, ...rest] = (manifest.scripts?.test ?? "").split(/\s+/);
  const end = rest.findIndex((word) => !word.startsWith("--"));
  const flags = rest.slice(0, end === -1 ? rest.length : end);
  return command === "node" && flags.length > 0 ? flags : undefined;
}

describe("the literal V8 workaround flags match @nexusgpt/config's list", () => {
  // The floor: every arm below compares only the literals it found, so a reader that found
  // none would pass over every package.
  it("finds the literal in the mirrored packages", () => {
    const literal = packageDirs.filter((dir) => literalExecArgv(dir) !== undefined);
    expect(literal).toEqual(expect.arrayContaining(["cli", "mcp-server", "sdk"]));
  });

  it.each(packageDirs)("%s: vitest.config.ts execArgv", (dir) => {
    const literal = literalExecArgv(dir);
    if (literal !== undefined) expect(literal).toEqual([...V8_WORKAROUND_FLAGS]);
  });

  it.each(packageDirs)("%s: the test script's node flags", (dir) => {
    const flags = literalTestScriptFlags(dir);
    if (flags !== undefined) expect(flags).toEqual([...V8_WORKAROUND_FLAGS]);
  });
});
