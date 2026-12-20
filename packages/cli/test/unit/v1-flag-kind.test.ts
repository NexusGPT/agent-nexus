import { describe, expect, it } from "vitest";

import { flagKindOf } from "../../scripts/v1-commands/flag-kind";

describe("flagKindOf", () => {
  it("a boolean query param's rendering becomes a boolean flag, never json", () => {
    // `BooleanQueryParamSchema` as the SDK renders it. A json flag would accept
    // `null` and drop the parameter; a boolean flag refuses anything but true/false.
    expect(flagKindOf('boolean | "0" | "1" | "true" | "false" | undefined')).toEqual({
      kind: "boolean"
    });
  });

  it("CONTROL: a choice set that is not only boolean spellings stays a choice", () => {
    expect(flagKindOf('"true" | "false" | "maybe"')).toEqual({
      kind: "choice",
      choices: ["true", "false", "maybe"]
    });
  });

  it("CONTROL: boolean beside a non-boolean literal stays json", () => {
    expect(flagKindOf('boolean | "yes"')).toEqual({ kind: "json" });
  });
});
