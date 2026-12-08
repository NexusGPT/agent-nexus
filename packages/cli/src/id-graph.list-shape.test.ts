import { describe, expect, it } from "vitest";

import { deriveIdGraph } from "./id-graph";
import { listShapeOf } from "./id-graph.list-shape";
import type { ListShape } from "./id-graph.model";

/**
 * THE DERIVATION, PINNED AGAINST LITERALS IT DID NOT COMPUTE.
 *
 * The spec in `test/id-thread/id-thread-sweep.test.ts` hands the fake each
 * producer's shape FROM this derivation, so there the fake and the reader agree
 * by construction — a round trip that would stay green over a wrong derivation.
 * These pins are what stop that. They read the shape off the REAL graph (the
 * generated `responseListKey` and `JSON_SHAPES`, through the bindings), and each
 * expected value was read off the command's own printer, not out of a contract:
 *
 *   analytics report list  help text: `--json prints {"reports": [...]}`
 *   mcp-server list        renders `result.servers`
 *   external-tool list     help text: `.items`, and `jq '.data[]' … selects nothing`
 *   tracks list            `ListTracksResponse { tracks, total, hasMore, nextCursor }`
 *   agent list             `printList` → `{ data, meta }`
 *   collection list        an `array` printer, though its ROUTE answers `{ items }`
 *
 * The last row proves the printer outranks the route: a derivation reading the
 * Response key first would answer `items` for it, and this arm reds on exactly
 * that mutant.
 */
const shapes = new Map<string, ListShape>();
for (const leaf of deriveIdGraph().threadable) {
  for (const source of leaf.sources) {
    if (source.kind === "producer-leaf") shapes.set(source.leaf, source.rows);
  }
}

describe("where each producer keeps its rows", () => {
  it.each([
    ["analytics report list", { kind: "key", key: "reports" }],
    ["mcp-server list", { kind: "key", key: "servers" }],
    ["external-tool list", { kind: "key", key: "items" }],
    ["tracks list", { kind: "key", key: "tracks" }],
    ["agent list", { kind: "data" }],
    ["collection list", { kind: "bare-array" }]
  ] as const)("%s", (producer: string, shape: unknown) => {
    expect(shapes.get(producer)).toEqual(shape);
  });
});

describe("what it refuses to guess", () => {
  // The mutant that reds this: default the envelope branch to `{ data }` when the
  // binding names no key — the shape the reader used to assume for everything.
  it("refuses a route-document printer whose binding names no list key", () => {
    expect(listShapeOf("analytics report list", undefined).ok).toBe(false);
  });

  it("refuses a leaf with no list-printing shape", () => {
    expect(listShapeOf("no such leaf", "rows").ok).toBe(false);
  });

  // The printer outranks a key: a `{ data }` printer stays `data` even if its
  // route's Response names a list key. The mutant: test the key before the printer.
  it("keeps a printList producer at { data } whatever key its route names", () => {
    expect(listShapeOf("agent list", "agents")).toEqual({ ok: true, shape: { kind: "data" } });
  });
});
