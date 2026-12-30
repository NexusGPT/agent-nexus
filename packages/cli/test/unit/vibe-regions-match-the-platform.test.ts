import { readFileSync } from "node:fs";
import { join } from "node:path";

import { VIBE_ALLOWED_REGIONS as PLATFORM_REGIONS } from "@nexusgpt/types";
import { describe, expect, it } from "vitest";

/**
 * THE CLI OFFERS EXACTLY THE REGIONS THE PLATFORM ACCEPTS.
 *
 * `src/vibe-regions.ts` re-declares the platform's list by hand, on purpose: importing
 * `@nexusgpt/types` at runtime would drag zod and the generated Prisma enums into a CLI whose
 * only runtime dependency is `commander`. Nothing else holds the two equal, so the copy
 * could drift silently and offer a region the API rejects, or hide one it accepts.
 *
 * It reads the declaration from source rather than importing the module, which also catches
 * a re-export or a computed list that would hide a hand edit. It lives in `test/` because
 * that is where `@nexusgpt/types` may be imported.
 */
const SOURCE_PATH = join(__dirname, "..", "..", "src", "vibe-regions.ts");

function cliRegionsFromSource(): string[] {
  const source = readFileSync(SOURCE_PATH, "utf8");
  const block = /export const VIBE_ALLOWED_REGIONS = \[([\s\S]*?)\] as const;/.exec(source);
  if (!block) {
    throw new Error(
      `VIBE_ALLOWED_REGIONS was not found in ${SOURCE_PATH}: the declaration moved or changed ` +
        `shape, so this gate is reading nothing. Fix the query, do not delete the test.`
    );
  }
  return Array.from(block[1].matchAll(/"([a-z0-9-]+)"/g), (match) => match[1]);
}

const cliRegions = cliRegionsFromSource();

describe("the CLI's hand-copied region list matches the platform's", () => {
  it("CONTROL: both lists carry real AWS region names", () => {
    // An empty extraction is a wrong query, never an absence; an import that resolved to
    // nothing would make the equality below compare two empty lists.
    expect(cliRegions.length).toBeGreaterThan(0);
    expect(PLATFORM_REGIONS.length).toBeGreaterThan(0);
    for (const region of [...cliRegions, ...PLATFORM_REGIONS]) {
      expect(region).toMatch(/^[a-z]{2}-[a-z]+-\d$/);
    }
  });

  it("offers exactly the regions the platform declares", () => {
    expect([...cliRegions].sort()).toEqual([...PLATFORM_REGIONS].sort());
  });
});
