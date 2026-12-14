/**
 * The instant a CLI release was decided, which is what the release gate measures
 * staleness against — never the instant the gate happens to run.
 *
 * `publish-pin.ts`'s header carries the measurements that make this the question.
 */

import type { GitHubReader } from "./upstream";

/**
 * How long a release may sit between its cut and its arrival on `main` before
 * upstream content it misses counts against it.
 *
 * Bounded from both sides by measurement. Above: 1.3.0's missing fix landed 19h20m
 * before its release merged, so anything at or past that would wave 1.3.0 through.
 * Below: the release is cut on `staging` as the first step of a promotion, so the
 * window covers the version PR's own checks (about 13 minutes, #6931, 2026-10-05)
 * plus the promotion's checks and its approval before `pr promote --land`
 * fast-forwards `main`. `release-version.yml` reads THIS value by text for its
 * hourly re-cut decision, so the name and the `= <n>;` spelling are load-bearing.
 */
export const RELEASE_STALENESS_TOLERANCE_HOURS = 6;

/** When the release under judgement was decided, and why that instant. */
export interface ReleaseDeadline {
  /** ISO-8601. Upstream content that landed at or before this must be in the bundle. */
  at: string;
  /** One line per input, so a reader can re-derive the instant. */
  basis: string[];
}

/**
 * `max(cut, merged − tolerance)`. `merged` is when `main` first held the release
 * commit; it is null for a release that has not reached `main` yet, and `now`
 * stands in for it — the arrival cannot be earlier than now.
 */
export function releaseDeadline(params: {
  cutAt: string;
  cutSha: string;
  mergedAt: string | null;
  mergedBy: string | null;
  now: Date;
}): ReleaseDeadline | null {
  const cut = Date.parse(params.cutAt);
  const merged = params.mergedAt === null ? params.now.getTime() : Date.parse(params.mergedAt);
  if (Number.isNaN(cut) || Number.isNaN(merged)) return null;

  const tolerance = RELEASE_STALENESS_TOLERANCE_HOURS * 3_600_000;
  const at = new Date(Math.max(cut, merged - tolerance)).toISOString();
  return {
    at,
    basis: [
      `release cut   ${params.cutAt}  (${params.cutSha.slice(0, 10)})`,
      params.mergedAt === null
        ? `not merged    now, ${params.now.toISOString()}`
        : `on main       ${params.mergedAt}  (${params.mergedBy ?? "main's activity"})`,
      `tolerance     ${RELEASE_STALENESS_TOLERANCE_HOURS}h after the cut`
    ]
  };
}

/**
 * The subject `release-version.yml` gives the release commit — its `RELEASE_TITLE`.
 * `publish-pin-gate.test.ts` reads that workflow and asserts the two agree, so a
 * renamed title is a red spec rather than a gate that stops finding releases.
 */
export const RELEASE_COMMIT_SUBJECT = "chore(release): version packages";

/** The file only a CLI release commit writes: `changeset version` adds its heading. */
export const CLI_CHANGELOG = "packages/cli/CHANGELOG.md";

/** How far back the search reaches for the release commit. */
const RELEASE_SEARCH_DEPTH = 30;

/**
 * How many moves of `main` the arrival search reads — one page of the activity
 * API. A release that reached `main` more moves ago than this is UNKNOWN rather
 * than guessed; at a handful of promotions a day that is weeks.
 */
export const MAIN_ACTIVITY_WINDOW = 100;

/** The branch whose own ref history says when a release arrived. */
const MAIN_REF = "refs/heads/main";

const SHA = /^[0-9a-f]{40}$/;
const ZERO_SHA = "0".repeat(40);

/** One move of `main`, as the repository activity API records it. */
interface MainMove {
  /** The sha `main` held after this move. */
  after: string;
  timestamp: string;
  /** `pr_merge`, `push`, … and who did it — for the basis line only. */
  how: string;
}

type Contains = "yes" | "no" | { unreadable: string };

/** Does `main` at `after` hold `release`? `compare/<release>...<after>` answers. */
async function holds(read: GitHubReader, release: string, after: string): Promise<Contains> {
  const answer = await read(`/compare/${release}...${after}`);
  if (answer.kind !== "ok") {
    return {
      unreadable:
        answer.kind === "transport" ? answer.message : `${answer.status} ${answer.statusText}`
    };
  }
  const status = (answer.body as { status?: unknown } | null)?.status;
  if (status === "ahead" || status === "identical") return "yes";
  if (status === "behind" || status === "diverged") return "no";
  return { unreadable: `compare status ${JSON.stringify(status)}` };
}

type Arrival =
  | { kind: "arrived"; at: string; by: string }
  | { kind: "not-yet" }
  | { kind: "unknown"; code: string; message: string };

/**
 * When `main` FIRST held `release`, read off `main`'s own ref history.
 *
 * Never the pull request API: once promotions fast-forward `main` to a staging
 * sha, `GET /commits/<release>/pulls` names only the version PR into `staging`,
 * and `main`'s first-parent chain IS `staging`'s, so neither records the moment
 * `main` moved. The repository activity API does — every move of the ref with
 * its `after` sha and timestamp, newest first.
 *
 * Containment is monotone because `main` is never force-pushed: once a move
 * carries the release, every later one does. So the earliest carrying move is a
 * binary search over the window, a handful of compare calls rather than one per
 * move. Every unreadable answer is UNKNOWN.
 */
async function arrivalOnMain(read: GitHubReader, release: string): Promise<Arrival> {
  const activity = await read(
    `/activity?ref=${encodeURIComponent(MAIN_REF)}&per_page=${MAIN_ACTIVITY_WINDOW}`
  );
  if (activity.kind !== "ok" || !Array.isArray(activity.body)) {
    let why = "a body that is not a list";
    if (activity.kind === "transport") why = activity.message;
    else if (activity.kind === "http") why = `${activity.status} ${activity.statusText}`;
    return {
      kind: "unknown",
      code: "MAIN_ACTIVITY_UNREADABLE",
      message:
        `Could not read ${MAIN_REF}'s activity, so when ${release.slice(0, 10)} reached main ` +
        `is unknown (${why}).`
    };
  }
  const moves: MainMove[] = (activity.body as unknown[])
    .map((entry) => {
      const e = entry as {
        after?: unknown;
        timestamp?: unknown;
        activity_type?: unknown;
        actor?: { login?: unknown } | null;
      };
      return {
        after: typeof e.after === "string" ? e.after : "",
        timestamp: typeof e.timestamp === "string" ? e.timestamp : "",
        how:
          `${typeof e.activity_type === "string" ? e.activity_type : "move"}` +
          (typeof e.actor?.login === "string" ? ` by ${e.actor.login}` : "")
      };
    })
    // A deletion's `after` is all zeros and holds nothing.
    .filter((m) => SHA.test(m.after) && m.after !== ZERO_SHA && m.timestamp !== "");
  if (moves.length === 0) {
    return {
      kind: "unknown",
      code: "MAIN_ACTIVITY_EMPTY",
      message: `${MAIN_REF}'s activity listed no move, so when ${release.slice(0, 10)} reached main is unknown.`
    };
  }

  const unreadable = (c: { unreadable: string }, after: string): Arrival => ({
    kind: "unknown",
    code: "MAIN_CONTAINMENT_UNREADABLE",
    message: `Could not tell whether main at ${after.slice(0, 10)} holds ${release.slice(0, 10)} (${c.unreadable}).`
  });

  const newest = moves[0] as MainMove;
  const inNewest = await holds(read, release, newest.after);
  if (typeof inNewest === "object") return unreadable(inNewest, newest.after);
  if (inNewest === "no") return { kind: "not-yet" };

  const oldest = moves[moves.length - 1] as MainMove;
  const inOldest = await holds(read, release, oldest.after);
  if (typeof inOldest === "object") return unreadable(inOldest, oldest.after);
  if (inOldest === "yes") {
    return {
      kind: "unknown",
      code: "MAIN_ARRIVAL_OUT_OF_WINDOW",
      message:
        `main already held ${release.slice(0, 10)} at the oldest of the ${moves.length} moves read ` +
        `(${oldest.timestamp}), so when it arrived is older than the window and not guessed.`
    };
  }

  // moves[lo] holds the release, moves[hi] does not; the arrival is moves[lo].
  let lo = 0;
  let hi = moves.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    const move = moves[mid] as MainMove;
    const answer = await holds(read, release, move.after);
    if (typeof answer === "object") return unreadable(answer, move.after);
    if (answer === "yes") lo = mid;
    else hi = mid;
  }
  const arrival = moves[lo] as MainMove;
  return {
    kind: "arrived",
    at: arrival.timestamp,
    by: `${arrival.how}, main → ${arrival.after.slice(0, 10)}`
  };
}

export type ReleaseDeadlineResult =
  | { kind: "ok"; deadline: ReleaseDeadline }
  | { kind: "unknown"; code: string; message: string };

/**
 * Find the CLI release that `ref` publishes, and from it the deadline.
 *
 * The release is the newest commit reachable from `ref` that wrote the CLI
 * changelog under {@link RELEASE_COMMIT_SUBJECT}. `release-version.yml` cuts it on
 * `staging`, and the version PR merges into `staging` WITH A MERGE COMMIT, which
 * keeps the release commit itself in history: GitHub's path history follows a
 * merge to the side that changed the file, so the search answers with the
 * release commit, whose committer date is when the workflow built it — the cut. A
 * squash would mint a new commit dated at the merge and move the cut later.
 * `main` then fast-forwards to a staging sha that contains it, and `main`'s own
 * ref history ({@link arrivalOnMain}) supplies `merged`.
 *
 * Every failure here is UNKNOWN, never a default: a deadline guessed is a
 * deadline that can wave a stale bundle through.
 */
export async function resolveReleaseDeadline(params: {
  read: GitHubReader;
  ref: string;
  now: Date;
}): Promise<ReleaseDeadlineResult> {
  const { read, ref, now } = params;
  const history = await read(
    `/commits?sha=${ref}&path=${encodeURIComponent(CLI_CHANGELOG)}&per_page=${RELEASE_SEARCH_DEPTH}`
  );
  if (history.kind !== "ok" || !Array.isArray(history.body)) {
    const why =
      history.kind === "ok"
        ? "a body that is not a list"
        : history.kind === "transport"
          ? history.message
          : `${history.status} ${history.statusText}`;
    return {
      kind: "unknown",
      code: "RELEASE_UNREADABLE",
      message: `Could not read ${CLI_CHANGELOG}'s history at ${ref.slice(0, 10)} (${why}).`
    };
  }

  const release = (history.body as unknown[])
    .map((entry) => {
      const e = entry as {
        sha?: unknown;
        commit?: { message?: unknown; committer?: { date?: unknown } };
      };
      return {
        sha: typeof e.sha === "string" ? e.sha : "",
        subject:
          typeof e.commit?.message === "string" ? (e.commit.message.split("\n")[0] ?? "") : "",
        date: typeof e.commit?.committer?.date === "string" ? e.commit.committer.date : ""
      };
    })
    .find((c) => c.sha !== "" && c.subject.includes(RELEASE_COMMIT_SUBJECT));
  if (release === undefined || release.date === "") {
    return {
      kind: "unknown",
      code: "RELEASE_NOT_FOUND",
      message:
        `No "${RELEASE_COMMIT_SUBJECT}" commit wrote ${CLI_CHANGELOG} in the last ` +
        `${RELEASE_SEARCH_DEPTH} changes reachable from ${ref.slice(0, 10)}.`
    };
  }

  const arrival = await arrivalOnMain(read, release.sha);
  if (arrival.kind === "unknown") {
    return { kind: "unknown", code: arrival.code, message: arrival.message };
  }

  const deadline = releaseDeadline({
    cutAt: release.date,
    cutSha: release.sha,
    mergedAt: arrival.kind === "arrived" ? arrival.at : null,
    mergedBy: arrival.kind === "arrived" ? arrival.by : null,
    now
  });
  if (deadline === null) {
    return {
      kind: "unknown",
      code: "RELEASE_DATES_UNREADABLE",
      message: `${release.sha.slice(0, 10)}'s dates did not parse.`
    };
  }
  return { kind: "ok", deadline };
}
