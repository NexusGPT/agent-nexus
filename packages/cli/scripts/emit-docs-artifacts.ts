#!/usr/bin/env tsx
/**
 * Writes `<dir>/docs-artifacts.json` — the rendered CLI docs pages, their screens and
 * every command's route id — so the published package carries them (`files: ["dist"]`).
 * `pnpm build` runs it after `tsup`; `src/docs-artifacts.ts` owns the content.
 *
 * Usage: tsx scripts/emit-docs-artifacts.ts <dir>
 */
import { existsSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { buildDocsArtifacts, DOCS_ARTIFACTS_FILE } from "../src/docs-artifacts";

async function main(): Promise<void> {
  const [dir, ...extra] = process.argv.slice(2);
  if (dir === undefined || extra.length > 0) {
    console.error("usage: tsx scripts/emit-docs-artifacts.ts <dir>");
    process.exit(2);
  }
  // A directory that is not there is a wrong path (the build has not run, or the
  // working directory is not the package), never one to create.
  if (!existsSync(dir)) {
    console.error(`REFUSED: ${resolve(dir)} does not exist. Run it after tsup, from packages/cli.`);
    process.exit(2);
  }

  let artifacts;
  try {
    artifacts = await buildDocsArtifacts();
  } catch (error) {
    console.error(`REFUSED: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  }

  const target = join(dir, DOCS_ARTIFACTS_FILE);
  // Compact: it is read by code, never diffed by hand, and ships in every install.
  writeFileSync(target, `${JSON.stringify(artifacts)}\n`, "utf8");
  console.log(
    `✓ ${artifacts.pages.length} page(s), ${artifacts.routeIds.length} route id(s) written to ${target}`
  );
}

void main();
