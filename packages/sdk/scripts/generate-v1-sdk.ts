#!/usr/bin/env tsx
import fs from "node:fs";
import path from "node:path";

import { renderV1Files } from "./v1-codegen/render-all";

/**
 * Write the generated v1 client.
 *
 *   pnpm --filter @agent-nexus/sdk run gen:v1
 *
 * `--check` writes nothing and exits 1 naming every stale file. The suite runs the
 * same comparison (`v1-sdk.codegen.test.ts`), through the same renderer.
 *
 * ## Why the output is checked in rather than generated at build
 *
 * This package is mirrored to `NexusGPT/agent-nexus` and published from there,
 * and the mirror strips the devDependency `@nexusgpt/types` this generator reads. A
 * build-time generator would have no contract in the one place the package is
 * actually built for npm, so the generated source has to travel with it.
 */

async function main(): Promise<void> {
  const files = await renderV1Files();
  const check = process.argv.includes("--check");
  const stale: string[] = [];

  for (const [file, rendered] of Object.entries(files)) {
    const current = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
    if (current === rendered) continue;
    if (check) {
      stale.push(file);
      continue;
    }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, rendered);
    console.log(`wrote ${file}`);
  }

  if (check && stale.length > 0) {
    for (const file of stale) console.error(`STALE: ${file}`);
    console.error("  fix: pnpm --filter @agent-nexus/sdk run gen:v1");
    process.exitCode = 1;
    return;
  }
  console.log(check ? "up to date — v1 generated client" : "v1 generated client written");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
