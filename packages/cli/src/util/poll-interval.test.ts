import { InvalidArgumentError } from "commander";
import { describe, expect, it } from "vitest";

import { MIN_POLL_INTERVAL_MS, parsePollInterval } from "./poll-interval";

describe("parsePollInterval", () => {
  it("keeps the wait it was asked for", () => {
    expect(parsePollInterval("3000")).toBe(3000);
  });

  it.each(["0", "1", "499"])("raises %s to the floor, and never to a default", (raw) => {
    expect(parsePollInterval(raw)).toBe(MIN_POLL_INTERVAL_MS);
  });

  it.each(["", " ", "fast", "2s", "-1", "Infinity"])("refuses %j", (raw) => {
    expect(() => parsePollInterval(raw)).toThrow(InvalidArgumentError);
  });
});
