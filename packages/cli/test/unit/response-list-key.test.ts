import { describe, expect, it } from "vitest";
import { z } from "zod";

import { arrayKeysOf, responseListKeyOf } from "../../scripts/response-list-key";

/**
 * The generation-time reader behind each descriptor's `responseListKey`. The
 * id-thread sweep reads a route-document producer's rows under this key, so a
 * wrong answer here threads ids out of the wrong list or none.
 */
describe("which Response key holds the rows", () => {
  it("finds the one array among the document's other fields", () => {
    const tracks = z.object({
      tracks: z.array(z.object({ id: z.string() })),
      total: z.number(),
      hasMore: z.boolean(),
      nextCursor: z.string().nullable()
    });
    expect(responseListKeyOf(tracks)).toBe("tracks");
  });

  it("reads through the wrappers that do not change an object's keys", () => {
    const wrapped = z.object({ rows: z.array(z.string()).optional() }).nullable();
    expect(responseListKeyOf(wrapped)).toBe("rows");
  });

  // Two lists is ambiguity. The mutant that reds this: accept `keys.length >= 1`
  // and take the first, which would thread ids out of `a` for a leaf about `b`.
  it("names no key when the document carries two lists", () => {
    const two = z.object({ a: z.array(z.string()), b: z.array(z.string()) });
    expect(arrayKeysOf(two)).toEqual(["a", "b"]);
    expect(responseListKeyOf(two)).toBeUndefined();
  });

  it("names no key when the document carries no list", () => {
    const single = z.object({ id: z.string() });
    expect(responseListKeyOf(single)).toBeUndefined();
  });

  it("names no key for a schema that is not an object", () => {
    const list = z.array(z.string());
    expect(responseListKeyOf(list)).toBeUndefined();
    expect(responseListKeyOf(undefined)).toBeUndefined();
  });
});
