import assert from "node:assert/strict";

import { beforeAll, test } from "vitest";

import { deriveCommandLeaves, deriveCommandNamespaces } from "../../src/command-universe";
import {
  CLEAN_NAMESPACES,
  HELP_TRUTH_LEDGER,
  LEDGER_CEILING,
  NAMESPACE_TOTAL
} from "./help-truth.ledger";
import { buildProgram } from "./help-truth/build-program";
import { sdkCallsIn, transportCallsIn } from "./help-truth/calls-in-source";
import { descriptorFor, descriptorIndex } from "./help-truth/descriptors";
import { exampleParser } from "./help-truth/parse-example";
import { runHelpTruthScan } from "./help-truth/run-scan";
import { type ScanReport } from "./help-truth/scan-report";
import { originCount } from "./help-truth/walk-tree";
import { sdkRouteIndex } from "./sdk-route-index";

/**
 * THE `--help` TRUTH GATE — every namespace, every command, one shrink-only ledger.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * WHAT THIS REPLACES, AND WHY
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * `src/commands/help-completeness.test.ts` policed the same shape against a
 * hand-written `CONVERTED_NAMESPACES` list and reached 6 namespaces of 46. A
 * list beside an evolving CLI is the defect, not the coverage: it goes stale in
 * silence, and a gate over a stale list reads exactly like a gate over a
 * complete one. That file is deleted and its two claims — an Examples block and
 * a Notes block on every leaf — are rules R0 here, over every leaf the CLI
 * registers. The count is printed by the PROGRESS lines at the foot of this file,
 * never written into it.
 *
 * ⚠️ THREE FILES ARE DELIBERATELY LEFT ALONE, against the brief that ordered
 * them subsumed. `src/commands/knowledge-help-completeness.test.ts`,
 * `help-completeness-credentials.test.ts` and `role-coverage-help-is-true.test.ts`
 * do not restate a Zod contract; they pin BEHAVIOURAL warnings measured against
 * the running backend — a 2xx that records nothing, a poll that never
 * terminates, a delete that cascades. No schema encodes any of that, so nothing
 * here can derive it and deleting them would remove protection this gate cannot
 * replace. `test/unit/help-completeness.test.ts` likewise keeps its
 * enum-COVERAGE assertions ("the help must NAME every status"), which are a
 * different claim from "every example is runnable".
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * THE CONTROLS COME FIRST, AND THEY ARE THE POINT
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * Every rule iterates a discovered population, and every assertion over an empty
 * population is VACUOUSLY TRUE. A regex that stops matching, a moved directory,
 * a renamed export — each yields zero commands, zero examples, zero violations,
 * and a green build that proves nothing. So the floors below run first and are
 * as load-bearing as the rules: they make the gate REFUSE where it would
 * otherwise DEGRADE.
 *
 * The counts are floors, not equalities, so ordinary growth does not redden
 * them; each sits far enough below today's measurement that only a broken scan
 * can cross it.
 */

let report: ScanReport;
let derived: string[];
let namespaces: string[];

beforeAll(async () => {
  report = await runHelpTruthScan();
  derived = await deriveCommandLeaves();
  namespaces = (await deriveCommandNamespaces()).map((ns) => ns.name).sort();
});

// ─────────────────────────────────────────────────────────────────────────────
// CONTROLS — a broken scan must refuse, never pass over nothing
// ─────────────────────────────────────────────────────────────────────────────

test("CONTROL: the population is the whole CLI, not a fragment of it", () => {
  assert.ok(report.leafCount > 400, `only ${report.leafCount} leaves — the walk is broken`);
  assert.ok(report.nodeCount > 500, `only ${report.nodeCount} nodes — the walk is broken`);
});

test("CONTROL: this gate and command-universe see the SAME command set", () => {
  // Two consumers of one derivation. If they ever disagree, one of them is
  // reading a tree the CLI does not ship, and neither can say which — so the
  // disagreement itself is the finding.
  assert.deepEqual(
    [...report.leaves],
    derived,
    "help-truth and command-universe derived different leaf sets"
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// THE COST GATE — what this hook's budget rests on
//
// The scan builds TWO trees, however many examples the CLI prints: the base tree,
// which records command origins, and one that does not, which every example is
// parsed against. A tree per example instead is correct, invisible in every output,
// and breaks no assertion about the tree — and it took 179 s of a 180 s `hookTimeout`
// on a loaded CI shard, reddening pull requests that touch no file in this package.
//
// 🔴 ONE ARM PER BLOCK ON PURPOSE. A failing assertion throws, so it aborts the rest
// of its own block and every arm below it goes unscored while the block still reds.
//
// ⚠️ COUNTS, NEVER A DURATION. This package's suite runs on a pool whose
// run-to-run spread is wide enough that a duration ceiling is either loose
// enough to guard nothing or tight enough to red on a healthy tree — which is
// the flake this gate exists to prevent, not a gate against it. A build count
// cannot vary with load. `command-universe.test.ts` makes the same call for the
// lazy-help getter, in its own words: guarding the property rather than a
// millisecond budget.
// ─────────────────────────────────────────────────────────────────────────────

test("COST: the scan records command origins for exactly ONE tree", () => {
  // The base tree, which is the only one whose `TreeNode.file`/`.line` anything
  // reads. The tree examples are parsed against reads neither.
  //
  // PINNED EXACTLY, and it stays correct as the CLI grows: this is a property of
  // the algorithm, so adding commands moves `stackCaptures` and cannot move this.
  // There is no ceiling here to be raised unread on a busy afternoon.
  assert.equal(
    report.buildCost.originRecordingBuilds,
    1,
    `\n\nthe scan built ${report.buildCost.originRecordingBuilds} origin-recording trees, ` +
      `of ${report.buildCost.programBuilds} trees in total, taking ` +
      `${report.buildCost.stackCaptures} stack captures.\n` +
      `EXACTLY ONE tree may record origins: the base tree in resolveCommandRoutes(), which is\n` +
      `the only one whose source lines are ever read. The tree examples are parsed against must\n` +
      `pass \`{ recordOrigins: false }\`: capturing a stack per command is most of a build, and\n` +
      `it changes no output at all.\n` +
      `Look for a \`buildProgram()\` in help-truth/ that has lost its option.\n`
  );
});

test("COST: the scan builds exactly TWO trees, whatever the number of examples", () => {
  // Also the ANTI-VACUITY for the pin above: a counter that stopped incrementing
  // reads 0 here, and one that saw only the base tree reads 1.
  assert.equal(
    report.buildCost.programBuilds,
    2,
    `\n\nthe scan built ${report.buildCost.programBuilds} trees to judge ${report.examplesChecked} examples.\n` +
      `TWO is the whole bill: the base tree, and the one tree runHelpTruthScan() hands to\n` +
      `exampleParser(). Near the number of examples means a build per example is back, and that\n` +
      `alone put this file's beforeAll over its hookTimeout. Fewer than two means the counter\n` +
      `stopped counting, so the origin pin above is measuring nothing.\n`
  );
});

// ── ONE TREE IS SOUND ONLY WHILE A PARSE INHERITS NOTHING ────────────────────
//
// Every example is parsed against one tree. If commander stopped putting option
// values back between parses, an example that omits a required flag would pass on the
// value an earlier example supplied: R1 would go quiet over exactly the defect it is
// for, with every count in this file unchanged. Each arm parses a satisfied call and
// then the same call unsatisfied, through the function the scan itself uses, so the
// second is accepted only if the first leaked into it. Two arms, because a required
// field reaches the option store by two different writers.

/** The same id in both calls, so the flag under test is the only difference. */
const PARSED_ID = "11111111-1111-4111-8111-111111111111";

test("CONTROL: a required FLAG one example passes does not satisfy the next example's", async () => {
  const parse = exampleParser(buildProgram({ recordOrigins: false }));
  const unsatisfied = ["external-tool", "test-auth", PARSED_ID];

  const first = await parse([...unsatisfied, "--operation-id", "listItems"]);
  assert.deepEqual(
    [first.kind, first.kind === "ok" ? first.operands : first.message],
    ["ok", [PARSED_ID]],
    "the satisfied call must parse, or the refusal below proves nothing"
  );
  const second = await parse(unsatisfied);
  assert.equal(
    second.kind === "refused" ? second.code : "accepted",
    "commander.missingMandatoryOptionValue",
    "`external-tool test-auth` without --operation-id was not refused as a missing flag after a " +
      "call that passed it. Option values are surviving from one parse to the next, so R1 can no " +
      "longer see a missing required flag."
  );
});

test("CONTROL: a required field one example's --body fills does not satisfy the next example's", async () => {
  const parse = exampleParser(buildProgram({ recordOrigins: false }));
  const body = { name: "Extract", modelName: "gpt-4o", modelProvider: "OPEN_AI" };

  const first = await parse(["task", "create", "--body", JSON.stringify(body)]);
  assert.equal(
    first.kind === "refused" ? first.message : "ok",
    "ok",
    "the satisfied call must parse, or the refusal below proves nothing"
  );
  const second = await parse(["task", "create", "--body", "{}"]);
  assert.equal(
    second.kind === "refused" ? second.code : "accepted",
    "commander.missingMandatoryOptionValue",
    "`task create --body {}` was not refused as missing its fields after a call whose body carried " +
      "them. The values a body backfills are surviving from one parse to the next."
  );
});

test("CONTROL: the origin recorder can be switched both on and off", () => {
  // The other half of the anti-vacuity, and it is about the RECORDER rather than
  // the counter. A tree with no origins because the opt-out works and a tree with
  // no origins because the recorder is broken are the same reading, and the pin
  // above would be green in both. Only asserting that origins DO appear when
  // asked for separates them.
  //
  // ⚠️ THIS CONTROL CANNOT REPLACE THE ARMS ABOVE, and reading it as though it
  // could is the trap: it builds its own trees, so it proves the OPTION behaves
  // and says nothing about which option the scan's call sites pass. That is a
  // different claim, and only the counters can carry it.
  //
  // Two arms in one block is safe HERE and nowhere else in this section: the only
  // change that reds the first also makes the second vacuously true, so the arm
  // the abort costs is one that could not have proved anything anyway.
  const recorded = originCount(buildProgram());
  assert.ok(
    recorded > 0,
    `a tree built with origin recording ON carries ${recorded} located commands. Zero means ` +
      `the recorder is broken, and every origin-count reading in this file is then a zero ` +
      `that measures nothing.`
  );
  assert.equal(
    originCount(buildProgram({ recordOrigins: false })),
    0,
    "a tree built with `recordOrigins: false` still carries origins — the opt-out is a no-op, " +
      "so the scan is paying for the side table on a tree that never reads it while reporting that " +
      "it is not."
  );
});

test("CONTROL: every command was located in its own source file", () => {
  // The route arm reads each command's source slice, keyed on the stack frame of
  // its `.command()` call. A command with no located file is invisible to rules
  // 2-4 — and would be invisible SILENTLY.
  assert.equal(
    report.locatedNodes,
    report.nodeCount,
    `${report.nodeCount - report.locatedNodes} commands could not be tied to a source line`
  );
});

test("CONTROL: the rule that reports zero was proved to have run", () => {
  // R5b — "a required option named in no example" — finds nothing today, and it
  // is RIGHT to: R1 already refuses an example that omits a required option, so
  // on a tree where R1 is clean R5b is entailed. A rule that is entailed and a
  // rule that was never reached print the identical zero, and only one of them
  // is protection. This is the counter that separates them.
  // 98 when this landed. The floor is 50 so ordinary movement does not redden
  // it and only a broken loop can cross it — a threshold set at the measurement
  // is a threshold that fails on the next commit and gets raised without being
  // read.
  assert.ok(
    report.requiredOptionsExamined > 50,
    `R5b examined only ${report.requiredOptionsExamined} required options — it is not running`
  );
  assert.ok(
    report.registrarCount > 40,
    `command-universe discovered only ${report.registrarCount} root registrars`
  );
  assert.ok(
    report.globalOptionCount >= 6,
    `the root program declares only ${report.globalOptionCount} options; without the globals ` +
      `every example using --json reads as a defect`
  );
});

test("CONTROL: R4 was proved to have JUDGED, not merely to have run", () => {
  // The same shape as the R5b counter above, aimed at the rule that decides
  // whether a namespace is clean.
  //
  // R4 declines to judge a path operand on three grounds — a placeholder value,
  // a `name or` argument the CLI resolves client-side, and a route whose
  // PathVars arity does not match. All three produce NO violation, which is
  // byte-for-byte what "asked and found nothing" produces. Measured 2026-08-15,
  // before this counter existed: across the tree R4 skipped 146 operands and the
  // whole gate was green, with one namespace certified clean on 0 judged / 32
  // skipped and `conversation` on 1 / 28.
  //
  // 462 judged against 97 skipped when this landed, tree-wide. The floor is 150
  // so ordinary movement does not redden it and only a broken loop can cross it.
  const judged = Object.values(report.pathOperandsJudged).reduce((a, b) => a + b, 0);
  assert.ok(
    judged > 150,
    `R4 judged only ${judged} path operands — it is not running, or every example ` +
      `stopped naming an id. Skipped: ${Object.values(report.pathOperandsSkipped).reduce((a, b) => a + b, 0)}`
  );
});

test("CONTROL: an example that does not START with `nexus` was parsed too", () => {
  // ⚠️ THE POPULATION'S OWN BLIND SPOT, MEASURED. Until 2026-08-15 an example
  // was collected only when its line began `$ nexus `, so 22 printed invocations
  // were never handed to commander — and the exclusion was not random. TWELVE of
  // them were the `-`-stdin forms, because a document piped into a command puts
  // the pipe on the same line: `cat prompt.md | nexus agent create … --prompt -`.
  // Those are the examples a reader COPIES rather than reads, which is the whole
  // of NEX-3714: a body-carrying example that cannot run as printed.
  //
  // 10 stated documents when this landed (`echo '<doc>' | nexus …`). The floor
  // is 5 so ordinary movement does not redden it and only a collection that has
  // narrowed back can cross it — a gate that stopped seeing this shape would
  // read exactly as green as one that sees all of it.
  assert.ok(
    report.statedStdinDocuments >= 5,
    `only ${report.statedStdinDocuments} piped examples reached the parser — the ` +
      `collection has narrowed back to lines starting with "nexus"`
  );
  // Not a floor: an abstention, printed so it cannot grow in silence. 0 today.
  if (report.unstatedStdinBodies > 0) {
    console.log(
      `    ${report.unstatedStdinBodies} example(s) pipe a --body this scan cannot see, ` +
        `so their parse was not judged`
    );
  }
});

test("CONTROL: R2 was proved to have READ the stated stdin bodies", () => {
  // The other half of the counter above, for the rule that reads the DOCUMENT
  // rather than the invocation. R1 was taught to parse an echoed `--body -`
  // example with the document the line states; R2 went on `JSON.parse`-ing the
  // RAW flag value, which for every one of those examples is the literal `"-"`,
  // so it threw and continued and not one field of a stated payload was ever put
  // to a route's Body. An arm that skips its whole population and an arm that
  // asked and found nothing print the identical empty violation list.
  //
  // 2 when this landed — `role create` and `workflow node update`, the two piped
  // examples whose document is a JSON object on a command with a resolved route.
  // The floor is 1 because it proves the arm is alive, not a number that moves
  // whenever an example is rewritten.
  assert.ok(
    report.stdinBodiesJudged > 0,
    `R2 put no piped --body document to a route's schema — it is reading the "-" ` +
      `marker again rather than the document the example states`
  );
});

test("CONTROL: the examples, the contracts and the SDK routes were all read", () => {
  assert.ok(report.examplesChecked > 800, `only ${report.examplesChecked} examples parsed`);
  assert.ok(report.descriptorCount > 300, `only ${report.descriptorCount} v1 descriptors read`);
  assert.ok(report.sdkRouteCount > 200, `only ${report.sdkRouteCount} SDK routes resolved`);
  assert.ok(
    report.routesResolved > 200,
    `only ${report.routesResolved} commands resolved to a route — rules 2-4 are nearly blind`
  );
});

test("CONTROL: the SDK-call detector still reads a NESTED call", () => {
  // `sdkCallsIn` is how every command's route is found: it reads
  // `client.<resource>.<method>(` out of the command's own source slice, and
  // rules 2-4 see only what it returns. Until this arm existed this file named
  // it nowhere — `sdkCallsIn` and `sdkRouteIndex` appeared here ZERO times — so
  // the whole route arm rested on two functions no assertion touched.
  //
  // 🚨 A CALL THE DETECTOR CANNOT SEE IS NOT A RED. IT IS A NAMESPACE PROMOTED
  // TO "CORRECT AND PERMANENT". An unrecognised call resolves no route, so R4
  // judges nothing AND skips nothing — and PROGRESS 4's abstention arm fires on
  // `judged === 0 && skipped > 0`, which 0 and 0 cannot satisfy. The namespace
  // falls through to the blindness classifier, reaches UNREACHED, and is printed
  // under "NO PATH ID TO CHECK — correct and permanent", the one bucket that is
  // never work. Measured on this tree by narrowing the regex to two segments:
  // 13 blind became 18, five namespaces silently refiled as permanent, and all
  // 19 tests stayed green.
  //
  // A LITERAL, not the tree — the same reasoning that replaced
  // `report.transportRoutesResolved > 0` in PROGRESS 4 below. A fixture stays
  // answerable when the population it describes changes; an assertion about
  // whatever the tree happens to contain goes green on the defect and red on the
  // cure.
  assert.deepEqual(
    sdkCallsIn("await client.agents.versions.list(agentId);"),
    ["agents.versions.list"],
    "`sdkCallsIn` no longer reads the THIRD segment of a sub-resource call, so every " +
      "command reaching v1 through one resolves no route — and is then reported as a " +
      "namespace with no contract rather than as an unchecked one"
  );
  assert.deepEqual(
    sdkCallsIn("await client.agents.get(agentId);"),
    ["agents.get"],
    "`sdkCallsIn` no longer reads a plain two-segment call, which is the arity the whole " +
      "route arm is built on"
  );
});

test("CONTROL: the SDK route index still emits its nested sub-resources", () => {
  // The other half of the pair, and a SEPARATE arm because it fails for a
  // different reason: a mutant that dies on the wrong assertion has measured
  // nothing. `sdkCallsIn` finding `agents.versions.list` is worth nothing unless
  // the index can turn that name into a verb and a path.
  //
  // `this.versions = new VersionsResource(http)` lives INSIDE
  // `resources/agents.ts`, so the `client.ts` pass cannot see it; a second pass
  // over the resource files is the only reason a three-segment key exists at
  // all. Measured on this tree by deleting that pass: the gate printed
  // `CONTRACT GAP (5)` where it prints `CONTRACT GAP: none`, and all 19 tests
  // stayed green — a five-namespace regression the gate reported in a
  // `console.log` and no assertion read.
  const routes = sdkRouteIndex();
  const nested = [...routes.keys()].filter((key) => key.split(".").length === 3).sort();
  const route = routes.get("agents.versions.list");
  assert.ok(
    route,
    `\`sdkRouteIndex\` did not resolve \`agents.versions.list\`. It emitted ${nested.length} ` +
      `three-segment key(s)${nested.length > 0 ? `: ${nested.slice(0, 8).join(", ")}` : ""}.\n` +
      `NONE means the nested-resource pass is gone and no sub-resource route resolves at all;\n` +
      `some, but not this one, means the SDK renamed it and this fixture needs the new name.`
  );
  assert.ok(
    descriptorFor(descriptorIndex(), route) !== undefined,
    "`agents.versions.list` resolves to a route the v1 contract does not declare, so every " +
      "sub-resource command would be reported NO-DESCRIPTOR"
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// THE LEDGER — four directions
// ─────────────────────────────────────────────────────────────────────────────

/** The live scan, folded into the ledger's own shape. */
function observedLedger(): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const v of report.violations) {
    const keys = out.get(v.command) ?? [];
    keys.push(v.key);
    out.set(v.command, keys);
  }
  for (const [k, keys] of out) out.set(k, [...new Set(keys)].sort());
  return out;
}

/** The first lines of detail for one command, so a red is readable. */
function detailFor(command: string): string {
  return report.violations
    .filter((v) => v.command === command)
    .map((v) => `      · ${v.key}\n        ${v.detail.split("\n").join("\n        ")}`)
    .join("\n");
}

test("LEDGER 1: no command fails a rule without being written down", () => {
  const observed = observedLedger();
  const unledgered = [...observed.keys()].filter((c) => HELP_TRUTH_LEDGER[c] === undefined).sort();
  assert.deepEqual(
    unledgered,
    [],
    `\n\n${unledgered.length} command(s) have a --help defect and no ledger entry.\n` +
      `Fix the help. Only if the defect is genuinely being deferred, add the entry AND\n` +
      `raise LEDGER_CEILING in the same change.\n\n` +
      unledgered.map((c) => `  ${c}\n${detailFor(c)}`).join("\n\n")
  );
});

test("LEDGER 2: an entry whose command is now clean must be deleted", () => {
  const observed = observedLedger();
  const stale = Object.keys(HELP_TRUTH_LEDGER)
    .filter((c) => report.leaves.includes(c) || observed.has(c))
    .filter((c) => !observed.has(c))
    .sort();
  assert.deepEqual(
    stale,
    [],
    `\n\n${stale.length} ledger entr(y/ies) record a defect that no longer reproduces.\n` +
      `Delete the line — a stale exemption is as bad as a missing one, because it is\n` +
      `read as "this is known to be broken" by everyone who meets it.\n\n` +
      stale.map((c) => `  ${c}`).join("\n")
  );
});

test("LEDGER 3: a command's recorded defects must equal its actual ones", () => {
  // Both directions in one comparison. A key that APPEARED is a new defect on a
  // command that already had one — the shape a per-command allowlist misses. A
  // key that VANISHED is a fix nobody wrote down, and leaving it recorded
  // re-permits the defect the day it comes back.
  const observed = observedLedger();
  const drifted: string[] = [];
  for (const [command, keys] of observed) {
    const recorded = HELP_TRUTH_LEDGER[command];
    if (recorded === undefined) continue; // LEDGER 1 owns that case
    const want = [...recorded].sort();
    if (JSON.stringify(want) === JSON.stringify(keys)) continue;
    const added = keys.filter((k) => !want.includes(k));
    const gone = want.filter((k) => !keys.includes(k));
    drifted.push(
      `  ${command}\n` +
        (added.length ? `    NEW  (fix these): ${added.join(", ")}\n` : "") +
        (gone.length ? `    FIXED (delete these): ${gone.join(", ")}\n` : "") +
        (added.length ? detailFor(command) : "")
    );
  }
  assert.deepEqual(
    drifted,
    [],
    `\n\n${drifted.length} ledger entr(y/ies) drifted.\n\n${drifted.join("\n")}`
  );
});

test("LEDGER 4: an entry naming a command that no longer exists must be deleted", () => {
  const live = new Set(report.leaves);
  const observed = observedLedger();
  const ghosts = Object.keys(HELP_TRUTH_LEDGER)
    .filter((c) => !live.has(c) && !observed.has(c))
    .sort();
  assert.deepEqual(
    ghosts,
    [],
    `\n\n${ghosts.length} ledger entr(y/ies) name a command the CLI no longer registers.\n` +
      `A renamed command needs its key renamed; a deleted one needs its line deleted.\n\n` +
      ghosts.map((c) => `  ${c}`).join("\n")
  );
});

test("LEDGER 5: the ceiling holds, so adding an entry costs a visible second edit", () => {
  const total = report.violations.length;
  assert.ok(
    total <= LEDGER_CEILING,
    `\n\nthe scan found ${total} violations against a ceiling of ${LEDGER_CEILING}.\n` +
      `Fix the help. Raising the ceiling is the deliberate alternative, and it is\n` +
      `meant to be read in the diff.`
  );
});

test("LEDGER 6: a namespace declared clean holds no entry at all", () => {
  // Written out in the ledger, never derived: derived, this assertion would be
  // true by construction. It is the arm the per-command ones cannot supply —
  // re-opening a closed namespace needs an edit here, where it is conspicuous.
  const dirty = CLEAN_NAMESPACES.filter((ns) =>
    Object.keys(HELP_TRUTH_LEDGER).some((c) => c === ns || c.startsWith(`${ns} `))
  );
  assert.deepEqual(
    dirty,
    [],
    `\n\nnamespace(s) declared clean now hold ledger entries: ${dirty.join(", ")}.\n` +
      `Fix the help rather than removing the name.`
  );

  const observed = observedLedger();
  const regressed = CLEAN_NAMESPACES.filter((ns) =>
    [...observed.keys()].some((c) => c === ns || c.startsWith(`${ns} `))
  );
  assert.deepEqual(
    regressed,
    [],
    `\n\nnamespace(s) declared clean have regressed: ${regressed.join(", ")}.\n\n` +
      regressed.map((ns) => detailFor(ns)).join("\n")
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// PROGRAMME PROGRESS — one place that answers "how far along is this"
//
// The ledger arms above are about DEFECTS: which commands are broken, and is
// every one of them written down. None of them answers the programme's own
// question, and before these two arms nothing did — `CLEAN_NAMESPACES.length`
// was a numerator with no denominator, and `LEDGER 6` only stopped it going
// DOWN, so it was a floor rather than a measurement.
//
// Three arms make the fraction honest, and it takes all three:
//
//   PROGRESS 1 pins the DENOMINATOR to the live commander tree.
//   PROGRESS 2 forces the NUMERATOR to be COMPLETE  — every clean namespace is in.
//   PROGRESS 3 forces the NUMERATOR to be SOUND     — nothing else is.
//
// 2 and 3 are separate because they fail in opposite directions and neither
// implies the other: without 2 the ratio reads LOW, without 3 it reads HIGH, and
// a numerator that can only be bounded on one side is not a measurement.
//
// With all three, `CLEAN_NAMESPACES.length / NAMESPACE_TOTAL` is the progress of
// the `--help` completeness programme, in the repository, checkable by CI.
// ─────────────────────────────────────────────────────────────────────────────

test("PROGRESS 1: the denominator is the live tree, so the ratio cannot rot", () => {
  // A hand-written count beside an evolving CLI is the defect this whole gate
  // was built to delete, and it grew back in prose: a `because:` string in
  // contract-help.namespaces.ts said "64 top-level names are 46 namespaces"
  // while the tree said 65 and 47, and this file's own ledger said "six of the
  // seven" over a six-entry list. Prose cannot go red. This can.
  assert.equal(
    namespaces.length,
    NAMESPACE_TOTAL,
    `\n\nthe CLI registers ${namespaces.length} visible namespaces, NAMESPACE_TOTAL says ${NAMESPACE_TOTAL}.\n` +
      `A namespace was added or removed. Update NAMESPACE_TOTAL in help-truth.ledger.ts\n` +
      `in the same change, so the programme's denominator moves where a reviewer reads it.\n\n` +
      `  live: ${namespaces.join(", ")}`
  );
});

test("PROGRESS 2: a namespace that became clean is recorded as clean", () => {
  // The converse of LEDGER 6, and the arm that turns the list into a
  // measurement. Without it, fixing a namespace's last defect is invisible: the
  // ledger shrinks, no test notices, and the recorded numerator stays behind the
  // real one. That is exactly what had happened to the four names this arm
  // forced into the list.
  //
  // NOT true by construction — CLEAN_NAMESPACES is still hand-written. This
  // makes the edit MANDATORY, it does not make it automatic.
  const observed = observedLedger();
  const hasDefect = (ns: string): boolean =>
    [...observed.keys()].some((c) => c === ns || c.startsWith(`${ns} `));

  const undeclared = namespaces.filter((ns) => !hasDefect(ns) && !CLEAN_NAMESPACES.includes(ns));
  assert.deepEqual(
    undeclared,
    [],
    `\n\n${undeclared.length} namespace(s) have no --help defect and are not recorded as clean:\n` +
      `${undeclared.map((ns) => `  ${ns}`).join("\n")}\n\n` +
      `Add each to CLEAN_NAMESPACES in help-truth.ledger.ts. Until then the programme's\n` +
      `progress reads lower than it is, and nothing else in the repository can tell.`
  );
});

test("PROGRESS 3: every namespace recorded as clean still exists", () => {
  // The third side, and without it the other two do not add up to a ratio.
  //
  // PROGRESS 2 forces live-and-clean INTO the list. Nothing forced the list to
  // hold only live namespaces, and every existing arm is blind to a name that
  // is not one: LEDGER 6 asks whether a declared name holds a ledger entry, and
  // a namespace that does not exist holds none, so it passes as CLEAN. So a
  // deleted namespace left behind here, or a typo that ADDS rather than
  // replaces, inflates the numerator while the whole gate stays green — the
  // ratio reads as measured and is not.
  //
  // (A typo that REPLACES a name is already caught, by PROGRESS 2: the real
  // namespace becomes clean-and-undeclared. Only the additive case gets through,
  // which is exactly why this arm is separate rather than folded in.)
  //
  // This is LEDGER 4's shape applied to the numerator: a ghost name must be
  // deleted, never carried.
  const ghosts = CLEAN_NAMESPACES.filter((ns) => !namespaces.includes(ns));
  assert.deepEqual(
    ghosts,
    [],
    `\n\n${ghosts.length} name(s) in CLEAN_NAMESPACES are not namespaces the CLI registers:\n` +
      `${ghosts.map((ns) => `  ${ns}`).join("\n")}\n\n` +
      `A renamed namespace needs its name changed; a deleted one needs its line deleted.\n` +
      `Until then CLEAN_NAMESPACES.length overstates the programme's progress.`
  );

  // The ratio itself, printed so a CI log carries the answer rather than only
  // (see PROGRESS 4 below for the arm that makes each name in it mean something)
  // the verdict. A gate that proves the number and never shows it makes the
  // reader go and derive it again. Printed HERE, from the last of the three
  // arms, so the number is only ever emitted once all three have held.
  const clean = CLEAN_NAMESPACES.length;
  console.log(
    `    PROGRESS: ${clean}/${NAMESPACE_TOTAL} namespaces clean ` +
      `(${((clean / NAMESPACE_TOTAL) * 100).toFixed(0)}%) — ` +
      `${report.violations.length} violations across ${observedLedger().size} commands, ` +
      `${report.leafCount} leaves`
  );
});

test("PROGRESS 4: a namespace declared clean was MEASURED, not abstained on", () => {
  // The fourth side, and the one that makes CLEAN a result rather than a
  // silence. LEDGER 6 and PROGRESS 2 and 3 all reason about the ABSENCE of a
  // ledger entry. Absence is produced by two completely different events — R4
  // asked its question and the answer was fine, or R4 never asked — and none of
  // the other three arms can tell them apart.
  //
  // So: a namespace that ships path operands in format-constrained slots must
  // have had at least one of them actually put to the route's schema. A
  // namespace with no such operand at all (`model`, `upgrade`, `docs`) is
  // exempt by construction, because there is nothing there to judge and
  // demanding a judgement would be a rule that cannot be satisfied.
  const abstained = CLEAN_NAMESPACES.filter((ns) => {
    const judged = report.pathOperandsJudged[ns] ?? 0;
    const skipped = report.pathOperandsSkipped[ns] ?? 0;
    return judged === 0 && skipped > 0;
  }).sort();

  assert.deepEqual(
    abstained,
    [],
    `\n\n${abstained.length} namespace(s) are recorded CLEAN and R4 never judged one of their\n` +
      `path ids — every operand they ship was waved through:\n` +
      abstained
        .map((ns) => `  ${ns}: 0 judged, ${report.pathOperandsSkipped[ns] ?? 0} skipped`)
        .join("\n") +
      `\n\nThat is a clean result worn by an instrument that read nothing, which is the\n` +
      `failure this whole ledger exists to prevent. Give at least one example per\n` +
      `namespace a real id — then the clean verdict is about the help, not about the\n` +
      `scan declining to look at it.`
  );

  // ⚠️ THE EXEMPTION IS NOT A CLEAN BILL, SO IT IS PRINTED RATHER THAN ASSUMED.
  // A namespace at 0 judged AND 0 skipped had no path id put to a schema, and for
  // those names CLEAN means "R0/R1 found nothing", never "the ids were checked".
  //
  // 🚨 THIS USED TO BE ONE LIST AND ONE NUMBER, AND THAT WAS THE DEFECT. Four
  // unrelated causes produce the identical 0/0 state, and printing their union
  // made a reporting artefact read as a contract-coverage programme: the line
  // said "16 blind" when ten of the sixteen were correct and permanent and no
  // work would ever move them. A reader had to subtract ten from a number nobody
  // printed. The old line also derived blindness from the counters alone, while
  // the scan had recorded the REASON for every unresolved command all along —
  // it simply never consulted it.
  //
  // So the permanent causes are reported as SATISFIED and never counted in a gap
  // total. Only `SDK-BYPASS` and `NO-DESCRIPTOR` are work, and each names what
  // would actually close it.
  const blind = CLEAN_NAMESPACES.filter(
    (ns) =>
      (report.pathOperandsJudged[ns] ?? 0) === 0 && (report.pathOperandsSkipped[ns] ?? 0) === 0
  ).sort();

  const of = (kind: string): string[] =>
    blind.filter((ns) => report.namespaceBlindness[ns] === kind);
  const noRoute = of("NO-ROUTE");
  const unreached = of("UNREACHED");
  const bypass = of("SDK-BYPASS");
  const noDescriptor = of("NO-DESCRIPTOR");
  const permanent = [...noRoute, ...unreached].sort();
  const addressable = [...bypass, ...noDescriptor].sort();

  // Every blind namespace must land in exactly one bucket. An unclassified one
  // would silently vanish from both totals, which is the failure this replaces.
  const unclassified = blind.filter((ns) => report.namespaceBlindness[ns] === undefined);
  assert.deepEqual(
    unclassified,
    [],
    `\n\n${unclassified.length} blind namespace(s) got no classification, so they are in ` +
      `neither total:\n  ${unclassified.join(", ")}\n\n` +
      `Every 0-judged/0-skipped namespace has a cause. A missing one means the ` +
      `classifier stopped covering a shape the tree still contains.`
  );

  // THE POINT OF THE SPLIT, ASSERTED RATHER THAN LEFT TO THE SHAPE OF THE CODE.
  // A permanently blind namespace counted in a gap total is the exact defect this
  // replaces, and two arrays built next to each other is not a guarantee — one
  // careless concat restores it silently and the log still looks organised.
  // CONTROL: the SDK-BYPASS detector RAN. Without this, a regex that stops
  // matching empties the gap bucket and every namespace it held is reported as
  // correct and permanent — the gap total reads 0 and looks like finished work.
  //
  // 🚨 THIS CONTROL USED TO READ `report.transportRoutesResolved > 0`, AND THAT
  // FORM WAS SATISFIED BY THE DEFECT IT EXISTS TO CATCH.
  //
  // Those resolved routes were a property of the TREE, not of the detector. All
  // six of them belonged to one namespace (system B's eval CLI, since deleted)
  // — measured, by breaking the count down per namespace before anything was
  // changed: its six destructive leaves and nothing else in 540 leaves. It was
  // also the only SDK-BYPASS namespace, so CLOSING the gap took the count to 0
  // and turned this assertion red for having succeeded. A control whose green depends on the defect still
  // being there is one that gets deleted the day the defect is fixed, and it
  // takes the real check with it.
  //
  // So it is asserted against a FIXTURE instead. The literal below is not read
  // from any file, and the question it asks is the one this control was always
  // meant to ask: can the raw-transport arm still recognise a call and resolve
  // it to a v1 descriptor? That stays answerable when the tree has zero
  // bypasses left — which is the SUCCESS state and must not read as a broken
  // detector.
  //
  // Same reasoning, and the same fix, as the fixture cases in
  // `packages/sdk/src/resources/v1-routes-have-an-sdk-method.test.ts`: assert
  // about the MATCHER using a literal, not about whatever the tree happens to
  // contain today.
  const detectorFixture = 'http().request("GET", `/agents/${agentId}`)';
  const detectorSawIt = transportCallsIn(detectorFixture);
  const [detectedCall] = detectorSawIt;
  assert.equal(
    detectorSawIt.length,
    1,
    `the raw-transport scan no longer recognises a transport call at all, so ` +
      `SDK-BYPASS cannot be detected and its namespaces would be reported as ` +
      `permanently blind`
  );
  assert.ok(detectedCall, `the raw-transport scan returned no call for the fixture`);
  assert.ok(
    descriptorFor(descriptorIndex(), detectedCall) !== undefined,
    `the raw-transport scan recognised a call but could not resolve it to a v1 ` +
      `descriptor, so every bypass would be misread as a namespace with no contract`
  );

  // The live count is REPORTED rather than asserted. Zero is the goal state, so
  // there is no floor to put under it — but a jump upward is somebody adding a
  // second transport beside the SDK, which is worth seeing in the log.
  console.log(
    `    raw-transport routes resolving to a v1 descriptor: ${report.transportRoutesResolved} ` +
      `(0 is the goal — every namespace reaching v1 through the SDK)`
  );

  const leaked = permanent.filter((ns) => addressable.includes(ns));
  assert.deepEqual(
    leaked,
    [],
    `\n\n${leaked.length} namespace(s) are counted as BOTH permanent and a gap:\n` +
      `  ${leaked.join(", ")}\n\nA namespace with no route, or with routes that carry no ` +
      `id, cannot be "fixed". Counting it as work is what made 16 blind read as 16 to do.`
  );

  if (permanent.length > 0) {
    console.log(
      `    NO PATH ID TO CHECK — correct and permanent (${permanent.length}): ${permanent.join(", ")}`
    );
    if (noRoute.length > 0)
      console.log(`      NO-ROUTE  reaches no v1 route: ${noRoute.join(", ")}`);
    if (unreached.length > 0)
      console.log(`      UNREACHED routes resolve, no id in the path: ${unreached.join(", ")}`);
  }
  if (addressable.length === 0) {
    console.log(`    CONTRACT GAP: none — every blind namespace is blind by construction`);
    return;
  }
  console.log(`    CONTRACT GAP (${addressable.length}) — these could be checked and are not:`);
  if (bypass.length > 0)
    console.log(`      SDK-BYPASS    contract exists, CLI skips the SDK: ${bypass.join(", ")}`);
  if (noDescriptor.length > 0)
    console.log(`      NO-DESCRIPTOR an SDK route the contract omits: ${noDescriptor.join(", ")}`);
});

// ─────────────────────────────────────────────────────────────────────────────
// THE BLIND SPOT, REPORTED RATHER THAN HIDDEN
// ─────────────────────────────────────────────────────────────────────────────

test("the contract arm's reach is bounded and does not silently shrink", () => {
  // Rules 2-4 see only the commands whose route resolves. That number is a
  // property of the CLI and the SDK, not of this gate, and it moving DOWN means
  // the gate went blind somewhere without anything else changing. Reported as a
  // floor so a refactor that breaks resolution is loud.
  const withExamples = report.routesResolved + report.routesUnresolved;
  assert.ok(withExamples > 400, `only ${withExamples} commands carry an example`);
  assert.ok(
    report.routesResolved / withExamples > 0.6,
    `only ${report.routesResolved}/${withExamples} commands resolved to a v1 route ` +
      `(${report.unresolvedNoSdkCall} name no client.<resource>.<method> call, ` +
      `${report.unresolvedNoDescriptor} name one with no v1 descriptor)`
  );
});
