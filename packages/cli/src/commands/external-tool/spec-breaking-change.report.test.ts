import { describe, expect, it } from "vitest";

import { bindingLinesOf } from "./spec-breaking-change.report";

const binding = {
  kind: "workflow" as const,
  id: "wf-1",
  label: "Digest › Delete",
  action: "deleteItem"
};

describe("bindingLinesOf", () => {
  it("explains an empty list instead of counting what follows nothing", () => {
    expect(bindingLinesOf({ total: 1, bindings: [] })).toEqual([
      "  • none in a workflow or agent this key can see"
    ]);
  });

  it("lists what the API named and counts the rest", () => {
    expect(bindingLinesOf({ total: 3, bindings: [binding] })).toEqual([
      "  • [workflow] Digest › Delete  → deleteItem",
      "  • … and 2 more"
    ]);
  });

  it("adds no count when every binding is listed", () => {
    expect(bindingLinesOf({ total: 1, bindings: [binding] })).toEqual([
      "  • [workflow] Digest › Delete  → deleteItem"
    ]);
  });
});
