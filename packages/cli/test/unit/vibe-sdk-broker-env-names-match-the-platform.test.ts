import { readFileSync } from "node:fs";
import { join } from "node:path";

import { VIBE_APP_BROKER_URL_ENV, VIBE_APP_ENROLLMENT_COUPON_ENV } from "@nexusgpt/types";
import { describe, expect, it } from "vitest";

/**
 * THE VIBE SDK READS EXACTLY THE BROKER VARIABLES THE PLATFORM WRITES.
 *
 * The Vibe SDK reads `process.env` inside a customer's container; the platform writes the
 * same names into the app's environment from `@nexusgpt/types`'s `container-port`. Nothing
 * type-checks one end against the other and nothing fails at build time, so a name that
 * differs by one character fails only at runtime, only inside a tenant, as an app that
 * cannot reach the broker at all.
 *
 * The contract has two halves in two repositories. The platform's half lives in
 * `NexusGPT/nexus`, which refuses any broker name in `container-port` beyond its two
 * constants. This half pins the SDK to those same two constants, as published.
 *
 * It reads the SDK's source rather than importing it, which is also stricter: it catches a
 * rename a re-export would hide. It lives in the CLI's `test/` because that is where
 * `@nexusgpt/types` may be imported — the SDK itself ships with no dependency at all.
 */
const SDK_ENV = join(__dirname, "..", "..", "..", "vibe-sdk", "src", "env.ts");
const SOURCE = readFileSync(SDK_ENV, "utf8");

const PLATFORM_NAMES = [VIBE_APP_BROKER_URL_ENV, VIBE_APP_ENROLLMENT_COUPON_ENV];

describe("the Vibe SDK's broker variables match the platform's", () => {
  it("CONTROL: the published constants carry real names", () => {
    // An import that resolved to `undefined` would make every arm below compare against
    // nothing; a name without the broker prefix is not the constant this pins.
    for (const name of PLATFORM_NAMES) expect(name).toMatch(/^NEXUS_BROKER_[A-Z_]+$/);
  });

  it("declares the broker origin under the platform's name", () => {
    expect(SOURCE).toContain(`export const BROKER_URL_ENV = "${VIBE_APP_BROKER_URL_ENV}";`);
  });

  it("declares the enrollment coupon under the platform's name", () => {
    expect(SOURCE).toContain(
      `export const ENROLLMENT_COUPON_ENV = "${VIBE_APP_ENROLLMENT_COUPON_ENV}";`
    );
  });

  it("names no broker variable the platform does not write", () => {
    // Raw on purpose: a broker name in a comment is a name somebody will copy.
    const named = [...new Set(SOURCE.match(/NEXUS_BROKER_[A-Z_]+/g) ?? [])].sort();
    expect(named).toEqual([...PLATFORM_NAMES].sort());
  });
});
