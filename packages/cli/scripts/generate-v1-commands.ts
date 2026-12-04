#!/usr/bin/env tsx
/**
 * Write the `nexus v1` route tables: one leaf per Public API v1 route.
 *
 *   pnpm --filter @agent-nexus/cli run gen:v1-commands           write
 *   pnpm --filter @agent-nexus/cli run gen:v1-commands --check   refuse when stale
 *
 * The generator OWNS `src/commands/v1/generated/`: a file there that it no longer
 * renders — a contract file renamed or deleted — is removed, because a stale
 * table left behind is a command for a route that no longer exists.
 */
import fs from "node:fs";
import path from "node:path";

import { renderV1CommandFiles, V1_GENERATED_DIR } from "./v1-commands/render-all";

async function main(): Promise<void> {
  const files = await renderV1CommandFiles();
  const check = process.argv.includes("--check");
  const stale: string[] = [];

  const onDisk = fs.existsSync(V1_GENERATED_DIR)
    ? fs.readdirSync(V1_GENERATED_DIR).map((f) => path.join(V1_GENERATED_DIR, f))
    : [];
  for (const orphan of onDisk.filter((f) => !(f in files))) {
    if (check) stale.push(orphan);
    else {
      fs.rmSync(orphan);
      console.log(`removed ${orphan}`);
    }
  }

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
    console.error("  fix: pnpm --filter @agent-nexus/cli run gen:v1-commands");
    process.exitCode = 1;
    return;
  }
  console.log(
    `${check ? "up to date" : "written"} — ${Object.keys(files).length} v1 command table file(s)`
  );
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
