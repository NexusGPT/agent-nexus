import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { eachOrRefuse } from "@nexus/types-testing/each-or-refuse";
import { shrinkOnlyLedger } from "@nexus/types-testing/shrink-only-ledger";
import { describe, expect, it } from "vitest";

import { listFilesRecursively } from "./util/list-files-recursively";

/**
 * A SHRINK-ONLY LEDGER OF FILE SIZES OVER `packages/cli/src`, SO NO FILE IN THIS
 * PACKAGE CAN GROW WITHOUT SOMEBODY TYPING A BIGGER NUMBER INTO THIS TABLE.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * EVERY ROW IS A CLAIM: "this file is EXACTLY this many lines". Not a budget, not
 * a target — a measurement. A row may only ever go DOWN.
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * ── WHAT THIS IS FOR ────────────────────────────────────────────────────────
 *
 * `commands/role.ts` was one multi-thousand-line file. It was split into one
 * file per subcommand, and the split is held in place by a `max-lines`
 * cap of 150 armed in an override of the root `.oxlintrc.json` — scoped to a
 * NAMED LIST OF GLOBS, which started as `commands/role*` alone and has grown a
 * tree at a time as each was split. No list and no count is written here,
 * because both move the next time a tree joins; read the block itself, from the
 * repo root:
 *
 * ```
 * node -e 'const c=require("./.oxlintrc.json");for(const o of c.overrides)if(o.rules?.["max-lines"]&&o.rules["max-lines"]!=="off")console.log(o.files.join("\n"))'
 * ```
 *
 * That scoping is deliberate and correct: arming the flat rule over the whole
 * package would red
 * 152 files at once, and a gate that reds 152 files on the day it lands gets
 * reverted rather than obeyed.
 *
 * So the rest of the package had NO ceiling at all. `command-universe.ts` is the
 * largest file here by a wide margin — its row below states the live count — and
 * could become 5,000 one "small addition" at a time, with nothing to point at,
 * which is exactly how `role.ts` got to where it was.
 *
 * This table is the ceiling for everything the flat rule cannot yet reach. It
 * absorbs today's sizes so the gate can refuse tomorrow's growth.
 *
 * ── WHY IT CAN ONLY SHRINK ──────────────────────────────────────────────────
 *
 * The four properties below pin each row to its file from BOTH sides: a file
 * bigger than its row reds, and a row bigger than its file reds too. There is no
 * headroom anywhere in this table, and that is the whole design.
 *
 * 🚨 SLACK IS THIS GATE SWITCHED OFF — those are the shipped primitive's own
 * words about its `ceiling`, and they are why this ledger pins each row instead
 * of treating it as an upper bound. A row of 4,204 over a 3,000-line file is not
 * a generous budget; it is 1,204 lines of growth that will never be seen by
 * anybody, because a file that shrinks and keeps its old number has simply
 * banked the difference.
 *
 * ── THE ONE LEGAL WAY TO CHANGE A NUMBER ────────────────────────────────────
 *
 * Make the file smaller, and lower its row in the SAME COMMIT.
 *
 * Split it, delete dead code, move a concern into its own file. When the file
 * drops to 150 lines or fewer, DELETE its row and lower `LEDGER_CEILING` by one
 * in the same diff — at which point the file is also clean under the same
 * `max-lines` 150 the role ratchet enforces, so a file leaves this ledger
 * exactly when it becomes ratchet-clean. That alignment is the point of the
 * number 150: this ledger and that lint rule are the same gate at two
 * granularities.
 *
 * ⚠️ RAISING A ROW IS NOT ON THAT LIST, AND THE FRICTION IS THE FEATURE. Adding
 * 40 lines to `command-universe.ts` reds this spec until somebody raises its row
 * by exactly 40 — a one-line diff that a reviewer sees and can argue with. The gate
 * does not forbid growth; it forbids growth NOBODY DECIDED. If the bigger number
 * is genuinely right, write it, and say in the commit why the file had to grow
 * rather than split.
 *
 * ── HOW THE LINES ARE COUNTED ───────────────────────────────────────────────
 *
 * {@link countLines} is oxlint's `max-lines` algorithm under
 * `skipBlankLines: false, skipComments: false`, reproduced exactly: split on
 * the same line-break pattern, then drop ONE trailing empty line. Verified
 * against the real thing rather than assumed, and RE-DERIVED rather than quoted
 * — from `packages/cli`, redirected because the JSON runs to megabytes:
 *
 * ```
 * D=$(mktemp -d)
 * printf '%s\n' '{ "rules": { "max-lines": ["error", { "max": 1, "skipBlankLines": false, "skipComments": false }] } }' > "$D/max1.json"
 * pnpm exec oxlint src -c "$D/max1.json" -f json > "$D/out.json"
 * ```
 *
 * 🔴 THE OPTIONS ARRIVE THROUGH A CONFIG FILE BECAUSE THERE IS NOWHERE ELSE FOR
 * THEM TO ARRIVE. oxlint has no `--rule`: `-D`/`--deny` takes a rule NAME and
 * carries no options at all, so `max: 1` is reachable only through `-c`, and a
 * command translated flag-for-flag from the ESLint spelling cannot work.
 *
 * ⚠️ READ THE ROWS WHOSE `code` IS `eslint(max-lines)`. oxlint keeps the ESLint
 * plugin name for every rule it inherits, so a filter spelled
 * `oxlint(max-lines)` matches nothing and the zero reads as a clean package. A
 * few rows from oxlint's default plugins ride along in that file and are not
 * `max-lines` rows; no count for either is written here, for the reason the
 * paragraph below gives about this run's population.
 *
 * `max: 1` makes every file exceed the cap and report its own line count in the
 * message — `File has too many lines (51).` — and every count oxlint reports
 * equals the number this function returns. That is what makes "the row reached
 * 150 and the file is now lint-clean" a true statement and not a hopeful one.
 *
 * ⚠️ NO CARDINAL FOR THAT RUN IS WRITTEN HERE, AND THE POPULATION IS WHY. It
 * lints every `.ts` file under `src` — `*.test.ts` and generated files included
 * — which is WIDER than this ledger's own {@link isSource}, so its count is
 * neither `POPULATION.length` nor anything else this spec holds. A figure for it
 * moves with every file anyone adds, sits on a line nothing re-derives, and goes
 * on reading as a checked fact; worse, a reader comparing it against this
 * ledger's population is comparing two different sets and will find a
 * disagreement that was never there.
 *
 * ⚠️ THE DISCRIMINATING CONTROL IS THE TRAILING-EMPTY-LINE POP. Drop it and the
 * agreement falls to ZERO rather than to nearly-all, because every file in this
 * package ends in a newline — so the pop is load-bearing on every single one. An
 * agreement measured without that control is a comparison that would have looked
 * identical whatever this function did.
 *
 * ── WHAT IS DELIBERATELY NOT IN THE POPULATION ──────────────────────────────
 *
 * `*.test.ts` files, which have no size gate anywhere in this repository — a
 * later override of the root `.oxlintrc.json` turns `max-lines` and
 * `max-lines-per-function` `off` for `**\/*.test.ts`. They are LINTED and the
 * size rules do not reach them, which is not the same thing as being ignored:
 * nothing puts them in `ignorePatterns`. This spec is itself a `.test.ts`, so
 * the table does not have to carry a row for the file that holds it, and adding
 * a row cannot change its own number.
 *
 * GENERATED files ARE in the population (`*.generated.ts`, `*.ledger.ts`). A
 * generated file that grows without bound is still a file that grows without
 * bound, and an exclusion list is the hole this gate exists to close.
 *
 * EXACTLY ONE FILE IS EXEMPT, BY PATH: {@link RELEASE_WRITTEN_BASELINE}. Its sole
 * writer is `.github/workflows/release-version.yml`, which regenerates it at every
 * version bump — one line per newly promised CLI leaf — on
 * `release/version-packages`, a branch that workflow force-pushes. No reviewer can
 * raise a row there, and a hand commit onto that branch is overwritten, so a row
 * for this file reds every release pull request by construction and can never be
 * cured where it reds. Every other generated file is regenerated in ordinary pull
 * requests, where a person can raise its row, and stays gated. The exemption is
 * one named constant rather than a list or a glob so that widening it is a
 * rewrite of this paragraph, never an append.
 */

/**
 * The size at which a file needs a row. The same 150 the role ratchet enforces,
 * so the two gates hand off to each other exactly.
 */
const CEILING_LINES = 150;

/**
 * EXACT CURRENT LINE COUNT, per non-test file over {@link CEILING_LINES}.
 * Sorted by path so a row moves only when its own file does.
 *
 * 🚨 EVERY NUMBER HERE IS RE-READ FROM THE COMMITTED BYTES, NOT FROM THE BYTES
 * THAT WERE MEASURED. `format-gate` reformats on commit and stages the result,
 * so a count taken before it runs can be stale by the time it lands — it once
 * added 6 lines after a row was written and that row shipped wrong. Rows are
 * pinned to EQUALITY in both directions, so a stale one reds either way.
 */
const LEDGER: Readonly<Record<string, number>> = {
  // GENERATED, RAISED +15: one surface row per hand-written `analytics report`,
  // `agent workspace` and `permissions` leaf. The surface IS the command tree, so
  // the only way to shrink it is to remove a command.
  "cli-surface.generated.ts": 1171,
  // GENERATED from the v1 contract, which carries `reasoningLevel` and the stored-only
  // `none` on every level field. Splitting is not available: the size is a function of
  // the contract it mirrors, and the next generation would undo the split. A SIZE
  // BUDGET, not a violation count. RAISED +30 for the two `agent workspace` routes it
  // now binds.
  "commands/agent.contract.generated.ts": 263,
  // GENERATED, RAISED +238: the five `analytics report` routes it now binds, each
  // carrying the structured query's own enums. Same reason as the agent contract.
  "commands/analytics.contract.generated.ts": 407,
  // +6, RAISED: one import and one `onDeprecation:` line, plus why the raw
  // `nexus api <path>` door needed wiring — it is the only way onto a route with
  // no typed command. The reporting is already its own file, so shrinking back
  // would mean moving an unrelated concern out to make room: the wrong reason.
  // GENERATED, RAISED +1: the contract gained the typed `actions[].type` field of a
  // WhatsApp quick-reply template, and the generator mirrors one row per field.
  "commands/channel.contract.generated.ts": 168,
  // GENERATED, RAISED +2, and likewise conversation (+1), eval (+2), role (+3),
  // tracing (+1) and tracks (+10) below: the generator records, per list route, the
  // key its rows are printed under, so the id-thread sweep reads a producer in the
  // shape it prints. One line per list route, so the size follows the contract.
  "commands/collection.contract.generated.ts": 176,
  "commands/conversation.contract.generated.ts": 169,
  "commands/customer.contract.generated.ts": 151,
  "commands/deployment.contract.generated.ts": 323,
  "commands/eval.contract.generated.ts": 221,
  "commands/help-suggestions.ledger.ts": 2258,
  // GENERATED, RAISED +168: the five `permissions` routes it now binds. Same reason as
  // the agent contract.
  "commands/permissions.contract.generated.ts": 335,
  "commands/role.contract.generated.ts": 556,
  // GENERATED, same reason as the agent contract above.
  "commands/task.contract.generated.ts": 284,
  "commands/tracing.contract.generated.ts": 233,
  "commands/tracks.contract.generated.ts": 591,
  "docs-page.frontmatter.ts": 390,
  "id-graph.leaf-residue.ts": 161,
  // GENERATED, RAISED +6: one row per new leaf the id-graph classifies as not
  // threadable (a write, or a leaf with no provable method), each naming its reason.
  "id-graph.uncovered.generated.ts": 366,
  // GENERATED, RAISED +15: one JSON-shape row per new hand-written leaf.
  "json-shape.generated.ts": 496,
  "probe-barrier.ts": 666
};

/**
 * How many rows this ledger holds, written out BY HAND.
 *
 * 🚨 It must equal `Object.keys(LEDGER).length` exactly. The primitive THROWS at
 * construction when a ceiling sits above its own ledger, because that gap is
 * slack and slack is the non-growth arm switched off for as many additions as
 * the gap is wide.
 *
 * It is hand-written rather than derived on purpose: `Object.keys(LEDGER).length`
 * would make the arm tautological and prove nothing at all. Adding a row
 * therefore costs a second edit, on this line, in the same diff — which IS the
 * explicit decision this gate exists to buy. Draining rows lowers it in the same
 * change and passes in silence.
 */
const LEDGER_CEILING = 20;

/** The directory this spec lives in, which IS `packages/cli/src`. */
const SRC_ROOT = dirname(fileURLToPath(import.meta.url));

/**
 * The `max-lines` line-break pattern, built from escape sequences so that no
 * source-level line terminator can be introduced here by an editor or a
 * formatter.
 *
 * ⚠️ THE AGREEMENT MEASURED ABOVE IS SCOPED TO THE TERMINATORS THIS PACKAGE
 * ACTUALLY CARRIES, WHICH ARE `\n` ALONE. No file under `src` holds a `\r`, a
 * U+2028 or a U+2029, so the three alternatives past the first are carried from
 * the rule's documented pattern and are UNMEASURED here — not wrong, unmeasured.
 * Nothing in this spec would notice if oxlint disagreed about one of them.
 */
const LINE_BREAK = new RegExp("\\r\\n|[\\r\\n\\u2028\\u2029]", "u");

/**
 * oxlint's `max-lines` count under `skipBlankLines: false, skipComments: false`,
 * reproduced exactly.
 *
 * The trailing-empty-line pop is the rule's own, including its `length > 1`
 * guard: a file ending in a newline splits into one extra empty entry that is
 * not a real line, while a wholly empty file still counts as one.
 */
function countLines(text: string): number {
  const lines = text.split(LINE_BREAK);
  if (lines.length > 1 && lines[lines.length - 1] === "") lines.pop();
  return lines.length;
}

const isSource = (name: string): boolean => name.endsWith(".ts") && !name.endsWith(".test.ts");

/**
 * The one file this ledger does not measure, matched by its full path under
 * `src` so a same-named file anywhere else is still gated. Its only writer is
 * `release-version.yml`, on a force-pushed bot branch where no row can be
 * raised — see "WHAT IS DELIBERATELY NOT IN THE POPULATION" above.
 */
const RELEASE_WRITTEN_BASELINE = "cli-surface.baseline.generated.ts";

/**
 * Every non-test source file under `src`, at any depth, before the exemption.
 *
 * `listFilesRecursively` rather than a walker written here: it filters FILES by
 * base name and filters no DIRECTORY at all, so `_`- and `.`-prefixed
 * directories are walked. Its own spec pins that, and a walker that skipped them
 * would quietly drop gated source out of this population while every arm below
 * stayed green.
 */
const WALKED = listFilesRecursively(SRC_ROOT, isSource);

/** What this ledger gates: the walk, minus {@link RELEASE_WRITTEN_BASELINE}. */
const POPULATION = WALKED.filter((path) => path !== RELEASE_WRITTEN_BASELINE);

interface SourceFile {
  readonly path: string;
  readonly lines: number;
}

const MEASURED: readonly SourceFile[] = POPULATION.map((path) => ({
  path,
  lines: countLines(readFileSync(join(SRC_ROOT, path), "utf8"))
}));

const MEASURED_BY_PATH = new Map(MEASURED.map((file) => [file.path, file.lines] as const));

/** The findings: every file that needs a row right now. */
const OVERSIZED = MEASURED.filter((file) => file.lines > CEILING_LINES);

interface LiveRow {
  readonly path: string;
  /** What the ledger claims. */
  readonly row: number;
  /** What the file is. */
  readonly actual: number;
}

const LIVE_ROWS: LiveRow[] = [];
/** Rows naming a path the walk no longer finds. */
const ROWS_NAMING_NOTHING: string[] = [];

for (const [path, row] of Object.entries(LEDGER)) {
  const actual = MEASURED_BY_PATH.get(path);
  if (actual === undefined) ROWS_NAMING_NOTHING.push(path);
  else LIVE_ROWS.push({ path, row, actual });
}

/**
 * The shipped primitive carries four of this gate's arms: the SUBSET arm
 * (property 3 — a file over the ceiling with no row), the non-growth ceiling,
 * the duplicate-key check, and the drain-proof control that gives this spec its
 * denominator floor.
 *
 * 🔴 IT CANNOT CARRY THE TWO NUMERIC ARMS, AND `ledgerCounts` IS NOT THE ANSWER.
 * A `ledgerCounts` row bounds "the most FINDINGS that key may report" — a COUNT
 * of findings, not a magnitude carried by one finding — so expressing a line
 * count that way means emitting one finding PER LINE, and the subset arm's
 * refusal would then print one entry PER LINE of `command-universe.ts` when it
 * loses its row.
 * And even then it only reaches property 1: the primitive states outright that a
 * count ABOVE what the tree reports is "LEGAL AND SILENT", because for a DEBT
 * count the gap is transient and ends when the row drains to nothing.
 *
 * A file never drains to nothing. Its row never goes away, so the gap is
 * PERMANENT HEADROOM — the gate switched off for that file until it regrows past
 * its old size. That is the same thing the primitive refuses for its `ceiling`,
 * one granularity down, which is why properties 1 and 2 are written out below.
 */
const GATE = shrinkOnlyLedger({
  population: `non-test .ts files under packages/cli/src over ${CEILING_LINES} lines`,
  findings: OVERSIZED,
  keyOf: (file) => file.path,
  locate: (file) => `${file.path} (${file.lines} lines)`,
  ledgerKeys: Object.keys(LEDGER),
  ceiling: LEDGER_CEILING,
  remedy:
    "SPLIT IT. A NEW file over 150 lines is the thing this ledger exists to stop — it is " +
    "how commands/apps.ts reached 4,204 lines, one reasonable addition at a time. Move a " +
    "concern into its own file until every part is 150 lines or fewer, and no row is needed " +
    "at all. Writing a row instead is the option of last resort, and it costs a +1 on " +
    "LEDGER_CEILING in the same diff.",
  drainProofControl: {
    // Not the findings, deliberately: the findings are meant to reach zero. A
    // file that drops under the ceiling STAYS in this population, so this floor
    // cannot be tripped by fixing anything — and splitting a file, the cure this
    // gate drives, only ever ADDS members. It moves away from the floor, never
    // toward it. 200 against the 359 present when this landed.
    name: "every non-test .ts file under packages/cli/src, whatever its size",
    keys: POPULATION,
    floor: 200
  },
  rowCheck: {
    // A row at or below the ceiling could never BE a finding, so it exempts
    // nothing while still counting against LEDGER_CEILING. The staleness arm
    // below cannot see it — that file exists and is perfectly healthy.
    name: `every row is an integer ABOVE ${CEILING_LINES}`,
    offender: (key) => {
      const row = LEDGER[key];
      if (Number.isInteger(row) && row > CEILING_LINES) return null;
      return `${key} -> ${JSON.stringify(row)}`;
    }
  }
});

const SHRINK_ONLY =
  "\nThis ledger is SHRINK-ONLY. The one legal way to change a number is to make the file " +
  "smaller and lower its row in the SAME COMMIT.\n";

describe("packages/cli/src file sizes are ledgered and can only shrink", () => {
  // The primitive's own arms, one `it` each so a red names the property it broke
  // rather than the first arm above it in a shared block.
  //
  // 🚨 `eachOrRefuse` RATHER THAN A ROW IN `scripts/each-table-refusal.ledger.ts`,
  // AND THE DIFFERENCE IS NOT COSMETIC. `shrinkOnlyLedger`'s header says `checks`
  // holds a fixed number of rows whatever the ledger holds, so this table cannot
  // vanish when the ledger drains — but that is a fact about ANOTHER FILE, and
  // `scripts/each-table-scan.ts` stops resolving at the file boundary on purpose:
  // following imports would make the verdict depend on a resolver, and a resolver
  // that quietly stops resolving changes the gate's demands with no diff. So this
  // file genuinely cannot PROVE its table has rows, and the honest disposition is
  // to assert it at collect time rather than to write the claim down and be
  // believed.
  //
  // It costs nothing on the cure path this gate drives: `GATE.checks` never
  // drains, so the refusal can only fire if the primitive stops emitting arms —
  // which would silently delete the subset arm, the non-growth ceiling, the
  // duplicate-key check AND the drain-proof control in one go, with this spec
  // still reporting PASSED. That is exactly the failure `eachOrRefuse` exists
  // for, one layer up from the ledger it guards.
  it.each(
    eachOrRefuse(
      GATE.checks.map((check) => [check.name, check] as const),
      "the arms shrinkOnlyLedger emits for this file-size ledger"
    )
  )("%s", (_name, check) => {
    expect(check.actual, check.message).toEqual(check.expected);
  });

  /**
   * PROPERTY 1 — the arm that refuses growth. A file that has outgrown the row
   * naming it, with both numbers in the refusal.
   */
  it("reports no listed file that has GROWN past its row", () => {
    const grown = LIVE_ROWS.filter((live) => live.actual > live.row).map(
      (live) =>
        `${live.path}: the ledger claims ${live.row} lines, the file is ${live.actual} ` +
        `(+${live.actual - live.row})`
    );

    expect(
      grown,
      `${grown.length} file(s) grew past the size this ledger records for them.${SHRINK_ONLY}` +
        "Split the file back under its row. If the growth is genuinely right, raise the row " +
        "to the number printed above and say in the commit why the file had to grow instead " +
        "of split — that one-line diff is the whole point of this gate.\n"
    ).toEqual([]);
  });

  /**
   * PROPERTY 2 — the arm that refuses SLACK, and the one the shipped primitive
   * deliberately does not carry for a debt count. A row above its file is
   * banked growth: the file may regrow to that number with nothing going red.
   */
  it("reports no row LARGER than the file it names", () => {
    const slack = LIVE_ROWS.filter((live) => live.actual < live.row).map(
      (live) =>
        `${live.path}: the ledger claims ${live.row} lines, the file is ${live.actual} ` +
        `(${live.row - live.actual} line(s) of unclaimed headroom)`
    );

    expect(
      slack,
      `${slack.length} row(s) sit ABOVE the file they name, which is this gate switched off ` +
        `for exactly that many lines of regrowth.${SHRINK_ONLY}` +
        "Somebody made these files smaller without lowering their rows — good work, finish " +
        "it: write the real number printed above. A row at or below 150 should be DELETED " +
        "instead, with LEDGER_CEILING lowered by one in the same diff.\n"
    ).toEqual([]);
  });

  /**
   * PROPERTY 4 — a staleness arm, which the meta-gate in
   * `@nexus/types-testing/ledger-assertion-scan` reports as an ADVISORY and
   * never refuses, because it stays quiet under a complete cure: the file goes
   * and its row goes in one change.
   *
   * It earns its place because these rows are not exemptions, they are CLAIMS
   * about a measurable fact. A row naming a deleted file is a claim that has
   * quietly become uncheckable, and it still counts against LEDGER_CEILING — so
   * the ledger's own cardinality stops describing the tree.
   */
  it("reports no row naming a file that no longer exists", () => {
    expect(
      ROWS_NAMING_NOTHING,
      `${ROWS_NAMING_NOTHING.length} row(s) name a path this walk no longer finds — deleted, ` +
        `renamed, or split away.${SHRINK_ONLY}` +
        "Delete each row and lower LEDGER_CEILING by that many in the same diff. If the file " +
        "was RENAMED, add the new path as its own row. A row nothing can be measured against " +
        "is a number no reader can check.\n"
    ).toEqual([]);
  });

  /**
   * The exemption names a file that exists. Renamed or moved, the constant would
   * exempt nothing while still reading as a live decision in the docblock above.
   */
  it("exempts a file the walk actually finds", () => {
    expect(
      WALKED.includes(RELEASE_WRITTEN_BASELINE),
      `${RELEASE_WRITTEN_BASELINE} is exempt from this ledger but the walk under src no longer ` +
        "finds it. Point RELEASE_WRITTEN_BASELINE at the file release-version.yml regenerates, " +
        "or delete the exemption and its docblock paragraph if that step is gone.\n"
    ).toBe(true);
  });
});
