import { describe, expect, it } from "vitest";

import { EXIT_CODES } from "./exit-codes";
import { isNotFound, raceVerdict, type ThreadedId } from "./id-graph.race";

/**
 * THE RACE VERDICT, OVER EVERY SHAPE A RE-READ CAN COME BACK IN.
 *
 * The end-to-end pair in `test/id-thread/` proves the runner is WIRED to this
 * and that the exit codes follow. This covers what a spawned sweep cannot reach
 * cheaply: the bodies a producer answers with when it is not simply healthy, and
 * the direction each one must fail in.
 *
 * 🚨 EVERY CASE HERE THAT ASSERTS `unmeasured` IS ASSERTING A **RED**. The
 * runner turns anything but `vanished` into FAILED, so a rule that leaked one of
 * these into `vanished` would retire a genuine not-found and reintroduce exactly
 * the false green this module exists to refuse. They are not edge cases; they
 * are the safety property.
 */

const AGENT: ThreadedId = {
  param: "agentId",
  producer: "agent list",
  id: "a-1",
  rows: { kind: "data" }
};

const body = (rows: readonly unknown[]): string => JSON.stringify({ success: true, data: rows });

describe("isNotFound", () => {
  it("is the taxonomy's own not-found code and nothing else", () => {
    expect(isNotFound(EXIT_CODES["not-found"])).toBe(true);
    // Every other category must be excluded, enumerated from the declaration so
    // a new one cannot join silently. A 403 or a 500 says nothing about whether
    // the row exists, and must never reach the re-check.
    for (const [category, code] of Object.entries(EXIT_CODES)) {
      if (category === "not-found") continue;
      expect(isNotFound(code)).toBe(false);
    }
    // An UNDECLARED code is not a not-found either.
    expect(isNotFound(99)).toBe(false);
  });
});

describe("raceVerdict", () => {
  it("says VANISHED when the producer no longer lists the threaded id", () => {
    const verdict = raceVerdict([AGENT], new Map([["agent list", body([{ id: "a-2" }])]]));
    expect(verdict.kind).toBe("vanished");
    expect(verdict.kind === "vanished" && verdict.gone).toEqual([AGENT]);
  });

  it("says VANISHED when the producer is now empty", () => {
    // Parsed and empty PROVES absence. This is the one case where "no rows" is
    // evidence rather than a dead end.
    expect(raceVerdict([AGENT], new Map([["agent list", body([])]])).kind).toBe("vanished");
  });

  it("says STILL-LISTED when the row is right there and the route still 404s", () => {
    const verdict = raceVerdict(
      [AGENT],
      new Map([["agent list", body([{ id: "a-1" }, { id: "a-2" }])]])
    );
    expect(verdict.kind).toBe("still-listed");
  });

  it("prefers the param-named field over `id`, exactly as the threading does", () => {
    // `idsFrom` threads `record[param] ?? record.id`. If this asked a different
    // question it could call an id gone that the next attempt would thread again.
    const bySlug: ThreadedId = {
      param: "slug",
      producer: "workspace list",
      id: "mine",
      rows: { kind: "data" }
    };
    const rows = body([{ id: "not-this", slug: "mine" }]);
    expect(raceVerdict([bySlug], new Map([["workspace list", rows]])).kind).toBe("still-listed");
  });

  it("is UNMEASURED when the re-read did not succeed", () => {
    const verdict = raceVerdict([AGENT], new Map([["agent list", undefined]]));
    expect(verdict.kind).toBe("unmeasured");
  });

  it("is UNMEASURED when the producer was never re-read at all", () => {
    expect(raceVerdict([AGENT], new Map()).kind).toBe("unmeasured");
  });

  it("is UNMEASURED on a body that will not parse", () => {
    // The trap this whole split exists for: `idsFrom` renders an unparseable
    // body and an empty list identically as `[]`, and here they are opposites.
    expect(raceVerdict([AGENT], new Map([["agent list", "<html>502</html>"]])).kind).toBe(
      "unmeasured"
    );
  });

  it("is UNMEASURED on JSON that is not a row list", () => {
    for (const shape of ['{"success":true}', '{"data":{"id":"a-1"}}', '"a-1"', "null"]) {
      expect(raceVerdict([AGENT], new Map([["agent list", shape]])).kind).toBe("unmeasured");
    }
  });

  it("is UNMEASURED when it was handed no threaded id", () => {
    expect(raceVerdict([], new Map()).kind).toBe("unmeasured");
  });

  it("is UNMEASURED as soon as ONE of several producers cannot be read", () => {
    // A leaf can thread more than one id. One unreadable producer means absence
    // was never established for that id, and a partial proof is not a proof -
    // even when the other producer is loudly missing its row.
    const other: ThreadedId = {
      param: "toolId",
      producer: "tool list",
      id: "t-1",
      rows: { kind: "data" }
    };
    const verdict = raceVerdict(
      [AGENT, other],
      new Map([
        ["agent list", body([])],
        ["tool list", undefined]
      ])
    );
    expect(verdict.kind).toBe("unmeasured");
  });

  it("names every id that vanished when several did", () => {
    const other: ThreadedId = {
      param: "toolId",
      producer: "tool list",
      id: "t-1",
      rows: { kind: "data" }
    };
    const verdict = raceVerdict(
      [AGENT, other],
      new Map([
        ["agent list", body([{ id: "a-2" }])],
        ["tool list", body([{ id: "t-2" }])]
      ])
    );
    expect(verdict.kind === "vanished" && verdict.gone.map((entry) => entry.id)).toEqual([
      "a-1",
      "t-1"
    ]);
  });
});

/**
 * A PRODUCER THAT PRINTS THE ROUTE'S OWN DOCUMENT, `{ reports: [...] }`.
 *
 * Before the re-read carried the producer's shape, every such re-read was
 * `unmeasured` whatever it held — the reader only knew `{ data }` — so a race on
 * one of these producers could never be recognised and a real raced not-found
 * stayed FAILED. These two arms pin both directions of the fix: the shape is
 * READ, and a body in someone else's shape is still evidence of nothing.
 */
describe("raceVerdict, for a producer keyed by the route", () => {
  const REPORT: ThreadedId = {
    param: "id",
    producer: "analytics report list",
    id: "r-1",
    rows: { kind: "key", key: "reports" }
  };

  // The mutant that reds this: `rowsFrom` ignoring its shape and reading `data`
  // only — the re-read then has no rows and the verdict falls to `unmeasured`.
  it("says VANISHED when the producer's own key is now empty", () => {
    const reread = JSON.stringify({ reports: [], total: 0 });
    expect(raceVerdict([REPORT], new Map([["analytics report list", reread]])).kind).toBe(
      "vanished"
    );
  });

  // 🚨 A RED, per this file's header. The mutant that reds this: `rowsFrom`
  // accepting `data` as a fallback for every shape — an empty `data` would then
  // PROVE a report gone that this body never mentioned.
  it("stays UNMEASURED when the body holds an empty list under another key", () => {
    const reread = JSON.stringify({ data: [] });
    expect(raceVerdict([REPORT], new Map([["analytics report list", reread]])).kind).toBe(
      "unmeasured"
    );
  });
});
