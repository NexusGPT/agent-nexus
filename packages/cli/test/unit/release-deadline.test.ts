/**
 * The deadline the release pin gate judges a bundle against, and how it is read
 * off the monorepo. `scripts/skills-drift/publish-pin.ts` carries why the
 * question is "as of the release" rather than "as of now".
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import {
  MAIN_ACTIVITY_WINDOW,
  RELEASE_COMMIT_SUBJECT,
  RELEASE_STALENESS_TOLERANCE_HOURS,
  releaseDeadline,
  resolveReleaseDeadline
} from "../../scripts/skills-drift/release-deadline";
import { DEADLINE_1_10_0, readerFor } from "./fixtures/publish-pin/recorded";

const FIXTURES = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures", "publish-pin");

describe("the deadline: max(cut, merged − tolerance)", () => {
  const cut = "2026-10-05T02:28:24Z";

  it("is the cut when the merge came within the tolerance", () => {
    const merged = new Date(Date.parse(cut) + 60 * 60_000).toISOString();
    expect(
      releaseDeadline({
        cutAt: cut,
        cutSha: "e56317f1e3",
        mergedAt: merged,
        mergedBy: null,
        now: new Date()
      })?.at
    ).toBe(new Date(cut).toISOString());
  });

  it("is merged − tolerance when the release PR sat longer", () => {
    const merged = "2026-10-06T07:16:48Z";
    const expected = new Date(
      Date.parse(merged) - RELEASE_STALENESS_TOLERANCE_HOURS * 3_600_000
    ).toISOString();
    expect(
      releaseDeadline({
        cutAt: cut,
        cutSha: "e56317f1e3",
        mergedAt: merged,
        mergedBy: null,
        now: new Date()
      })?.at
    ).toBe(expected);
  });

  it("uses now for a release PR that has not merged", () => {
    const now = new Date("2026-10-07T00:00:00Z");
    expect(
      releaseDeadline({ cutAt: cut, cutSha: "e56317f1e3", mergedAt: null, mergedBy: null, now })?.at
    ).toBe(new Date(now.getTime() - RELEASE_STALENESS_TOLERANCE_HOURS * 3_600_000).toISOString());
  });

  it("the tolerance stays under the 19h20m that would let 1.3.0 through", () => {
    // #45 landed 2026-09-04T15:55:54Z; #5257 merged 2026-09-05T11:16:18Z.
    const gapHours =
      (Date.parse("2026-09-05T11:16:18Z") - Date.parse("2026-09-04T15:55:54Z")) / 3_600_000;
    expect(RELEASE_STALENESS_TOLERANCE_HOURS).toBeLessThan(gapHours);
  });
});

describe("resolving the release from the monorepo", () => {
  const HISTORY = JSON.parse(
    fs.readFileSync(path.join(FIXTURES, "1.10.0-changelog-history.json"), "utf-8")
  ) as { sha: string }[];
  const REF = "c259672b55064b1a1eb85e2466b9652fb9025224";
  const HISTORY_PATH = `/commits?sha=${REF}&path=packages%2Fcli%2FCHANGELOG.md&per_page=30`;
  const RELEASE = (HISTORY[0] as { sha: string }).sha;
  const ACTIVITY_PATH = `/activity?ref=refs%2Fheads%2Fmain&per_page=${MAIN_ACTIVITY_WINDOW}`;

  /**
   * Six moves of `main`, newest first, shaped as the activity API answers. The
   * release first arrives at index 3, stamped with #6931's real merge instant, so
   * the resolved deadline must equal the recorded 1.10.0 one. Its neighbours are
   * stamped so that an off-by-one in EITHER direction moves the deadline:
   * index 2 (one too new) is a day later, so `merged − 6h` lands later; index 4
   * (one too old, and not even carrying the release) is within 6h of the cut, so
   * the deadline would collapse to the cut itself.
   */
  const MOVES = [
    { after: "a".repeat(40), timestamp: "2026-10-09T10:00:00Z", holds: true },
    { after: "b".repeat(40), timestamp: "2026-10-08T10:00:00Z", holds: true },
    { after: "c".repeat(40), timestamp: "2026-10-07T07:16:48Z", holds: true },
    { after: "d".repeat(40), timestamp: "2026-10-06T07:16:48Z", holds: true },
    { after: "e".repeat(40), timestamp: "2026-10-05T03:00:00Z", holds: false },
    { after: "f".repeat(40), timestamp: "2026-10-04T10:00:00Z", holds: false }
  ];
  const activity = (moves: typeof MOVES): unknown[] =>
    moves.map((m) => ({
      after: m.after,
      before: "0".repeat(39) + "1",
      timestamp: m.timestamp,
      activity_type: "push",
      actor: { login: "nbstr" }
    }));
  const compares = (moves: typeof MOVES): Record<string, unknown> =>
    Object.fromEntries(
      moves.map((m) => [
        `/compare/${RELEASE}...${m.after}`,
        { status: m.holds ? "ahead" : "behind" }
      ])
    );
  const routes = (moves: typeof MOVES): Record<string, unknown> => ({
    [HISTORY_PATH]: HISTORY,
    [ACTIVITY_PATH]: activity(moves),
    ...compares(moves)
  });

  it("dates the arrival at the EARLIEST move of main that carries the release", async () => {
    // Must-fail: return `moves[hi]` instead of `moves[lo]`, or start the search one
    // entry off, and the deadline moves by a day or collapses to the cut.
    const resolved = await resolveReleaseDeadline({
      read: readerFor(routes(MOVES)),
      ref: REF,
      now: new Date("2026-10-10T00:00:00Z")
    });
    expect(resolved.kind).toBe("ok");
    expect(resolved.kind === "ok" && resolved.deadline.at).toBe(DEADLINE_1_10_0.at);
    expect(resolved.kind === "ok" && resolved.deadline.basis.join("\n")).toContain(
      "main → dddddddddd"
    );
  });

  it("uses now while the release has not reached main", async () => {
    // Must-fail: read the arrival off any move without asking containment, and a
    // release still on staging gets a fixed past deadline instead of now − 6h.
    const notYet = MOVES.map((m) => ({ ...m, holds: false }));
    const now = new Date("2026-10-10T00:00:00Z");
    const resolved = await resolveReleaseDeadline({
      read: readerFor(routes(notYet)),
      ref: REF,
      now
    });
    expect(resolved.kind === "ok" && resolved.deadline.at).toBe(
      new Date(now.getTime() - RELEASE_STALENESS_TOLERANCE_HOURS * 3_600_000).toISOString()
    );
  });

  it("is UNKNOWN, never the oldest move, when main held the release before the window", async () => {
    // Must-fail: drop the oldest-move check and the search returns moves[n-1] as
    // the arrival — a guessed date that can wave a stale bundle through.
    const always = MOVES.map((m) => ({ ...m, holds: true }));
    const resolved = await resolveReleaseDeadline({
      read: readerFor(routes(always)),
      ref: REF,
      now: new Date()
    });
    expect(resolved).toMatchObject({ kind: "unknown", code: "MAIN_ARRIVAL_OUT_OF_WINDOW" });
  });

  it("is UNKNOWN when a containment read mid-search does not answer", async () => {
    // Must-fail: treat an unreadable compare as `no` and the search settles on a
    // wrong move silently. The midpoint of six moves is index 2, unstubbed here.
    const missing = `/compare/${RELEASE}...${"c".repeat(40)}`;
    const route = Object.fromEntries(Object.entries(routes(MOVES)).filter(([k]) => k !== missing));
    const resolved = await resolveReleaseDeadline({
      read: readerFor(route),
      ref: REF,
      now: new Date()
    });
    expect(resolved).toMatchObject({ kind: "unknown", code: "MAIN_CONTAINMENT_UNREADABLE" });
  });

  it("is UNKNOWN when main's activity does not answer", async () => {
    const resolved = await resolveReleaseDeadline({
      read: readerFor({ [HISTORY_PATH]: HISTORY }),
      ref: REF,
      now: new Date()
    });
    expect(resolved).toMatchObject({ kind: "unknown", code: "MAIN_ACTIVITY_UNREADABLE" });
  });

  it("skips a changelog commit that is not a release", async () => {
    const handEdit = {
      sha: "9".repeat(40),
      commit: { message: "docs(cli): fix a typo", committer: { date: "2026-10-06T00:00:00Z" } }
    };
    const resolved = await resolveReleaseDeadline({
      read: readerFor({ ...routes(MOVES), [HISTORY_PATH]: [handEdit, ...HISTORY] }),
      ref: REF,
      now: new Date("2026-10-10T00:00:00Z")
    });
    expect(resolved.kind === "ok" && resolved.deadline.at).toBe(DEADLINE_1_10_0.at);
  });

  it("is UNKNOWN, never a default, when no release commit is found", async () => {
    const resolved = await resolveReleaseDeadline({
      read: readerFor({ [HISTORY_PATH]: [] }),
      ref: REF,
      now: new Date()
    });
    expect(resolved).toMatchObject({ kind: "unknown", code: "RELEASE_NOT_FOUND" });
  });
});

// `resolveReleaseDeadline` finds the release by its commit subject, so the workflow that cuts
// the release must commit under exactly RELEASE_COMMIT_SUBJECT. Read off the workflow's own
// `git commit` lines, never its PR title or prose, which carry the same words.
describe("release-version.yml commits the release under RELEASE_COMMIT_SUBJECT", () => {
  it("names that subject on every `git commit` it runs", () => {
    const workflow = fs.readFileSync(
      path.join(
        path.dirname(fileURLToPath(import.meta.url)),
        "../../../../.github/workflows/release-version.yml"
      ),
      "utf8"
    );
    const subjects = [...workflow.matchAll(/^\s*git commit\b.*?\s-m\s+"([^"]*)"/gm)].map(
      (m) => m[1]
    );
    expect(subjects).toEqual([RELEASE_COMMIT_SUBJECT]);
  });
});
