import { describe, expect, it } from "vitest";

import { EXIT_CODES } from "../../../exit-codes";
import { AdminCliError } from "../../../util/admin-errors";
import { parseCapFlag } from "./parse-cap-flag";

/**
 * THE ARM THAT REFUSES BEFORE THE REQUEST LEAVES.
 *
 * `set.command.ts` builds its PATCH body by hand and posts it through
 * `adminRequest`. It never parses that body against
 * `SetVibeOrgConsumptionCapBodySchema`, and it cannot: this package publishes
 * standalone, so `@nexusgpt/types` is not a runtime dependency here. So the
 * contract's `.max()` refuses at the SERVER with a 400, and `parseCapFlag` is
 * the only layer that can refuse an out-of-range cap without a round trip.
 *
 * The ceiling is written out as a literal below rather than imported, so this
 * file is an independent statement of the bound and not the parser compared
 * with itself.
 */
const CAP_COLUMN_MAX = 2_147_483_647;

/**
 * What `parseCapFlag` threw, flattened to the three fields these arms read, or
 * `null` when it returned instead of throwing.
 *
 * 🔴 NOT `expect(...).toThrow(AdminCliError)`. `AdminCliError`'s constructor is
 * `private` — every instance comes from a static factory — so
 * `typeof AdminCliError` is not vitest's `Constructable` and that spelling is a
 * TS2345. It passes `vitest run`, which transpiles without typechecking, and is
 * caught only by `tsc`.
 *
 * A non-throw returning `null` is what keeps each arm below non-vacuous: every
 * one reads a field through `?.`, so a parser that stopped refusing yields
 * `undefined` and reds, rather than an absence that satisfies the assertion.
 */
function thrownBy(raw: string): { name: string; message: string; exitCode: number } | null {
  try {
    parseCapFlag("--compute", raw);
  } catch (error) {
    if (error instanceof AdminCliError) {
      return { name: error.name, message: error.message, exitCode: error.exitCode };
    }
    return { name: "not-an-AdminCliError", message: String(error), exitCode: -1 };
  }
  return null;
}

describe("parseCapFlag — the cap column's upper bound", () => {
  it("refuses a value one past the column's ceiling", () => {
    expect(thrownBy(String(CAP_COLUMN_MAX + 1))?.name).toBe("AdminCliError");
  });

  /**
   * The arm that excludes a bound set too LOW. "one past the ceiling is
   * refused" on its own is satisfied by a ceiling of 0, which would refuse
   * every cap an operator has ever set — so the pair is what pins the bound
   * rather than its direction.
   */
  it("accepts a value AT the column's ceiling", () => {
    expect(parseCapFlag("--compute", String(CAP_COLUMN_MAX))).toBe(CAP_COLUMN_MAX);
  });

  /**
   * Asserted as EQUALITY, not as the absence of the malformed-input wording.
   * 2147483648 IS a non-negative integer, so reusing that sentence would be
   * false about the operator's input and would prescribe nothing — but an arm
   * spelled `not.toContain("Expected a non-negative integer")` would also pass
   * over a parser that threw nothing at all. Equality excludes both.
   */
  it("names the flag and the ceiling in the refusal", () => {
    expect(thrownBy(String(CAP_COLUMN_MAX + 1))?.message).toBe(
      `--compute value "${CAP_COLUMN_MAX + 1}" is too large. ` +
        `The cap column is a 32-bit integer, so the maximum is ${CAP_COLUMN_MAX}.`
    );
  });

  /**
   * The same category an operator script already keys on for a bad flag value.
   * A new exit code here would be a silent contract change for anyone
   * branching on it.
   */
  it("refuses with the invalid-input exit code", () => {
    expect(thrownBy(String(CAP_COLUMN_MAX + 1))?.exitCode).toBe(EXIT_CODES["invalid-input"]);
  });

  it('still maps "none" to null (control — the tri-state clear)', () => {
    expect(parseCapFlag("--compute", "none")).toBeNull();
  });

  it("still accepts an ordinary override (control)", () => {
    expect(parseCapFlag("--compute", "50000")).toBe(50_000);
  });

  it("still refuses a negative value (control — the pre-existing bound)", () => {
    expect(thrownBy("-1")?.name).toBe("AdminCliError");
  });

  it("still refuses a fractional value (control — the pre-existing bound)", () => {
    expect(thrownBy("1.5")?.name).toBe("AdminCliError");
  });
});
