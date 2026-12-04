import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { renderV1CommandFiles, V1_GENERATED_DIR } from "../../scripts/v1-commands/render-all";

/**
 * The `nexus v1` tables are regenerated from the contract on disk and compared
 * BYTE FOR BYTE with what is committed — the same shape as the SDK's
 * `v1-sdk.codegen.test.ts` for `client.v1`. A contract change that nobody
 * regenerated is red here before it is red anywhere else.
 */
describe("the generated nexus v1 tables", () => {
  it("are regenerated from the contract on disk — byte for byte, no orphans", async () => {
    const rendered = await renderV1CommandFiles();
    const stale = Object.keys(rendered).filter(
      (file) => !existsSync(file) || readFileSync(file, "utf8") !== rendered[file]
    );
    const orphans = readdirSync(V1_GENERATED_DIR)
      .map((f) => path.join(V1_GENERATED_DIR, f))
      .filter((file) => !(file in rendered));
    expect(
      { stale, orphans },
      "STALE nexus v1 tables — run: pnpm --filter @agent-nexus/cli run gen:v1-commands"
    ).toEqual({ stale: [], orphans: [] });
  });

  it("read a real contract, so the comparison above is not vacuous", async () => {
    const rendered = Object.values(await renderV1CommandFiles()).join("\n");
    // A floor at the measured size (500 routes), not a target: the contract grows.
    expect(rendered.match(/\{ route: "/g)?.length ?? 0).toBeGreaterThanOrEqual(500);
    expect(rendered).toContain('route: "AnalyticsReportRunNow"');
  });
});
