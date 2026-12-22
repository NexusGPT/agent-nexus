import { describe, expect, expectTypeOf, it } from "vitest";

import {
  isNexusKnownErrorCode,
  NEXUS_ERROR_CODES,
  NexusApiError,
  type NexusErrorCode,
  type NexusKnownErrorCode
} from "./index";

describe("the published error codes", () => {
  it("answers for a listed code, and refuses a code the server may add later", () => {
    expect(isNexusKnownErrorCode("INSUFFICIENT_SCOPE")).toBe(true);
    expect(isNexusKnownErrorCode("A_CODE_FROM_NEXT_YEAR")).toBe(false);
  });

  // Mutant: `code in NEXUS_ERROR_CODES` — an inherited member reads as a listed code, and
  // `NEXUS_ERROR_CODES[code].meaning` is then `undefined` under a type that says string.
  it("does not mistake an inherited object member for a code", () => {
    expect(isNexusKnownErrorCode("toString")).toBe(false);
    expect(isNexusKnownErrorCode("constructor")).toBe(false);
  });

  it("narrows an error's code to the table's own keys", () => {
    const error = new NexusApiError("NO_SCOPES", "refused", 403);
    if (!isNexusKnownErrorCode(error.code)) throw new Error("NO_SCOPES is not listed");
    expect(NEXUS_ERROR_CODES[error.code].status).toBe(error.status);
    expectTypeOf(error.code).toExtend<NexusKnownErrorCode>();
  });

  it("still accepts a code it does not list", () => {
    expectTypeOf<"A_CODE_FROM_NEXT_YEAR">().toExtend<NexusErrorCode>();
    expectTypeOf<string>().toExtend<NexusErrorCode>();
    expect(new NexusApiError("A_CODE_FROM_NEXT_YEAR", "gone", 404).code).toBe(
      "A_CODE_FROM_NEXT_YEAR"
    );
  });
});
