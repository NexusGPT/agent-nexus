import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { eachOrRefuse } from "@nexusgpt/types-testing/each-or-refuse";
import { beforeAll, describe, expect, it } from "vitest";

import { CLI_SURFACE_BASELINE } from "./cli-surface.baseline.generated";
import {
  COMMAND_CLASSIFICATION,
  deriveCommandLeaves,
  deriveCommandNodes,
  isHiddenCommand
} from "./command-universe";
import { EXEMPT_LEAVES } from "./commands/json-one-document.scan";
import { DEPRECATIONS } from "./deprecations";
import { JSON_SHAPES } from "./json-shape.generated";
import { buildRootProgram, VERSION } from "./root-program";
import { isConfirmable } from "./util/confirm";
import { buildCommandTree } from "./util/global-option-shadowing";

/**
 * EVERY NUMBER `COMPATIBILITY.md` ASSERTS ABOUT THIS PACKAGE, DERIVED.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * WHAT WENT WRONG
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * `COMPATIBILITY.md` is the stability contract this package asks people to hold
 * it to, and it shipped with claims that were false on the day they were
 * written. Two of them contradicted figures the SAME FILE quotes correctly
 * twelve paragraphs away — it said "around forty commands build their own
 * document" beside its own "103 write their own document", and "drives every
 * leaf" for a gate that exempts seven.
 *
 * ── WHY IT ROTTED, WHICH IS THE ONLY THING WORTH FIXING ──────────────────────
 *
 * Nothing read the file. Every figure in it was typed by hand beside a package
 * that derives the same figures in code, and the only reference to it anywhere
 * was a link in `README.md`. A contract nothing checks is a contract that is
 * wrong again by the next release, and being wrong is worse than being absent:
 * a documented promise nobody enforces reads exactly like an enforced one.
 *
 * ── HOW A CLAIM IS PINNED ────────────────────────────────────────────────────
 *
 * Each row below is a REGEX with capture groups plus the derivation those
 * captures must equal. The regex is what anchors a number to its sentence —
 * asserting the file "contains 44" would pass on any 44 anywhere, including the
 * one in a different claim.
 *
 * 🚨 A REGEX THAT STOPS MATCHING IS A FAILURE, NEVER A SKIP. Reword a sentence
 * and its number goes unchecked forever, silently, which is the same rot in a
 * new place. {@link CLAIMS} is driven through `eachOrRefuse`, every row asserts
 * it matched EXACTLY ONCE, and a row that matches zero times fails naming
 * itself.
 *
 * ── WHAT THIS CANNOT DO ──────────────────────────────────────────────────────
 *
 *  - It checks NUMBERS, not prose. "38 of the 44 declare the flag through
 *    `confirmable()`" is pinned on both numerals and on nothing else; if the
 *    helper is renamed the sentence goes stale and this gate stays green.
 *  - It cannot notice a claim nobody pinned. A new paragraph asserting a new
 *    figure is unprotected until someone adds a row here, exactly as the
 *    `--yes` population was unprotected until someone counted it.
 *  - Whitespace is normalized before matching, because the file wraps at ~80
 *    columns and every one of these sentences spans a line break.
 */

const DOC = join(dirname(fileURLToPath(import.meta.url)), "..", "COMPATIBILITY.md");

/** The file as one line, so a wrapped sentence is matchable. */
let doc = "";

/** Everything derived once, because several rows share a walk. */
let derived: Record<string, number> = {};

beforeAll(async () => {
  doc = readFileSync(DOC, "utf-8").replace(/\s+/g, " ");

  const root = buildRootProgram(VERSION);
  const tops = root.commands.filter((command) => command.name() !== "help");
  const nodes = await deriveCommandNodes();
  const leaves = await deriveCommandLeaves();

  const everyCommand = (
    parent: ReturnType<typeof buildCommandTree>,
    trail: string[] = []
  ): Array<[string, (typeof parent.commands)[number]]> =>
    parent.commands.flatMap((child) => {
      const path = [...trail, child.name()];
      return [
        [path.join(" "), child] as [string, (typeof parent.commands)[number]],
        ...everyCommand(child, path)
      ];
    });

  const withYes = everyCommand(buildCommandTree()).filter(([, command]) =>
    command.options.some((option) => option.long === "--yes")
  );
  const scan = await import("./util/destructive-confirmation.scan");
  const candidates = scan.destructiveCandidates(buildCommandTree());

  // The `writes-its-own-json` total is generated into `json-shape.generated.ts`
  // and `json-shape.codegen.test.ts` recomputes that file and fails on any
  // difference, so reading it here is reading a derived artifact rather than a
  // number somebody typed.
  const generated = readFileSync(join(dirname(DOC), "src", "json-shape.generated.ts"), "utf-8");

  /**
   * One term of the generated file's unclassified breakdown.
   *
   * Anchored to its own line — ` *     10  no-registration` — rather than
   * matched loosely, because a loose `(\d+)\s+ambiguous` would happily take the
   * first such pair anywhere in that header's prose and report a number from a
   * sentence instead of from the table.
   *
   * Returns -1, never 0, when the line is gone: the control above treats a
   * negative as "the derivation failed" and 0 as data, and 0 is a legitimate
   * value for every one of these terms.
   */
  const breakdown = (term: string): number => {
    const hit = new RegExp(`^\\s*\\*\\s+(\\d+)\\s+${term}\\s*$`, "m").exec(generated);
    return hit === null ? -1 : Number(hit[1]);
  };

  derived = {
    topLevel: tops.length,
    // `isHiddenCommand`, never a `_hidden` read. That field is private and
    // undeclared, so a rename upstream yields `undefined`, `undefined === true`
    // is false, and every hidden command would report itself VISIBLE with no
    // compiler error — which is the defect `command-universe.ts` exists to
    // prevent. It asks commander's own help filter what it would render.
    // `hidden` is 0 today, so a broken read and the truth agree; that is
    // precisely when a silent-failing detector stops being noticed.
    visible: tops.filter((command) => !isHiddenCommand(command)).length,
    hidden: tops.filter((command) => isHiddenCommand(command)).length,
    rootOptions: root.options.length,
    nodes: nodes.length,
    leaves: leaves.length,
    classified: Object.keys(COMMAND_CLASSIFICATION).length,
    safe: Object.values(COMMAND_CLASSIFICATION).filter((d) => d === "safe").length,
    declaresYes: withYes.length,
    viaConfirmable: withYes.filter(([, command]) => isConfirmable(command)).length,
    handRolled: withYes.filter(([, command]) => !isConfirmable(command)).length,
    destructiveCandidates: candidates.length,
    confirmsBeforeActing: scan.CONFIRMS_BEFORE_ACTING.length,
    notDestructive: Object.keys(scan.NOT_DESTRUCTIVE).length,
    unconfirmedDestructive: Object.keys(scan.UNCONFIRMED_DESTRUCTIVE).length,
    destructiveVerbs: scan.DESTRUCTIVE_VERBS.length,
    shapeLines: Object.keys(JSON_SHAPES).length,
    exempt: EXEMPT_LEAVES.length,
    driven: leaves.length - EXEMPT_LEAVES.length,
    writesItsOwnJson: breakdown("writes-its-own-json"),
    noPrinter: breakdown("no-printer"),
    branches: breakdown("branches"),
    noRegistration: breakdown("no-registration"),
    ambiguousShape: breakdown("ambiguous"),
    // The headline of the abstain sentence, derived INDEPENDENTLY of the
    // breakdown above: every leaf the shape map does not answer for. The doc has
    // to satisfy both, so a tree where the two disagree cannot be documented
    // into green.
    abstain: leaves.length - Object.keys(JSON_SHAPES).length,
    // The deprecation mechanism's two figures. ZERO IS A LEGITIMATE VALUE for
    // the first and will be the value again after every cycle completes, so the
    // control below treats `< 0` as "the derivation failed" and 0 as data.
    declaredDeprecations: DEPRECATIONS.length,
    baselineLeaves: CLI_SURFACE_BASELINE.leaves.length
  };
});

interface Claim {
  /** What the sentence says, for the failure message. */
  readonly claim: string;
  /** Anchored to its sentence. Every capture group is a number to check. */
  readonly pattern: RegExp;
  /** The derivation keys, in capture-group order. */
  readonly keys: readonly string[];
}

const CLAIMS: readonly Claim[] = [
  {
    claim: "the CLI registers N top-level commands, M visible, H hidden",
    pattern:
      /registers \*\*(\d+) top-level commands\*\*, of which \*\*(\d+) are visible\*\* and (\d+) are hidden/,
    keys: ["topLevel", "visible", "hidden"]
  },
  {
    claim: "N command nodes and M invocable leaves",
    pattern: /Under them sit \*\*(\d+) command nodes\*\* and \*\*(\d+) invocable leaves\*\*/,
    keys: ["nodes", "leaves"]
  },
  {
    claim: "the 49 visible namespaces heading",
    pattern: /The (\d+) visible namespaces:/,
    keys: ["visible"]
  },
  // `rootOptions` was DERIVED here and referenced by no row, so the Global flags
  // section went quietly short: `--api-region` landed on the root program and the
  // document's list of nine never grew. A derivation nothing consumes is the same
  // hole as a figure nobody pinned — the control below only checks the keys rows
  // REFERENCE, so an orphaned one cannot report itself.
  //
  // The count is the tripwire for the LIST, which is the actual promise: a reader
  // scripting against the CLI needs every root flag named, and only the number is
  // mechanically checkable.
  {
    claim: "N options are declared on the root program",
    pattern: /\*\*(\d+) options are declared on the root program\*\*/,
    keys: ["rootOptions"]
  },
  {
    claim: "N commands declare --yes",
    pattern: /\*\*(\d+) commands declare `--yes`\*\*/,
    keys: ["declaresYes"]
  },
  {
    claim: "all N declare the flag through confirmable()",
    pattern: /All (\d+) declare the flag through `confirmable\(\)`/,
    keys: ["declaresYes"]
  },
  {
    claim: "destructiveCandidates derives N candidates by verb",
    pattern: /derives \*\*(\d+)\*\* candidates by verb/,
    keys: ["destructiveCandidates"]
  },
  {
    claim: "the three declared sets partition the candidates",
    pattern:
      /`CONFIRMS_BEFORE_ACTING` \| (\d+) \|[^|]*\|[\s\S]*?`NOT_DESTRUCTIVE` \| (\d+) \|[^|]*\|[\s\S]*?`UNCONFIRMED_DESTRUCTIVE` \| (\d+) \|/,
    keys: ["confirmsBeforeActing", "notDestructive", "unconfirmedDestructive"]
  },
  {
    claim: "N destructive commands do not confirm",
    pattern: /AND (\d+) DESTRUCTIVE\s+COMMANDS DO NOT CONFIRM/,
    keys: ["unconfirmedDestructive"]
  },
  {
    claim: "the verb list holds N verbs",
    pattern: /carries none of those (\d+) verbs/,
    keys: ["destructiveVerbs"]
  },
  {
    claim: "the driven gate refuses on all N",
    pattern: /\*\*All (\d+) refuse, and that is DRIVEN/,
    keys: ["declaresYes"]
  },
  {
    claim: "N leaves build their own document",
    pattern: /\*\*(\d+) leaves build their own document with a bare `console\.log`\*\*/,
    keys: ["writesItsOwnJson"]
  },
  {
    claim: "the one-document gate drives N of the M leaves",
    pattern: /which drives \*\*(\d+) of the (\d+) leaves\*\*/,
    keys: ["driven", "leaves"]
  },
  {
    claim: "the reliance line names the driven population",
    pattern: /never choking on a banner — on the (\d+) leaves the gate drives/,
    keys: ["driven"]
  },
  {
    claim: "N of the M leaves carry a derived shape line",
    pattern: /\*\*(\d+) of the (\d+) leaves\*\* carry a derived shape line/,
    keys: ["shapeLines", "leaves"]
  },
  // 🚨 THE ABSTAIN SENTENCE CARRIES SIX FIGURES AND NOTHING WAS CHECKING ANY OF
  // THEM. It drifted TWICE before these two rows existed: once to a headline of
  // 134 against an itemisation summing to 107, and again — after that repair —
  // to a headline of 108 and a `reach no printer` of 5 where the derivation said
  // 109 and 6. Both survived every run of this file, because the two rows above
  // anchor to OTHER sentences. A figure nobody matches is a figure nobody
  // checks, which is the defect this whole file exists to remove.
  //
  // Every space is `\s+`: the document is hard-wrapped, so a number that gains a
  // digit moves the line break and a pattern written with literal spaces would
  // stop matching — reported as "the sentence was reworded", which is a red for
  // the wrong reason.
  {
    claim: "the remaining N carry no shape line",
    pattern: /The\s+remaining\s+(\d+)\s+carry\s+\*\*no\*\*\s+shape\s+line/,
    keys: ["abstain"]
  },
  {
    claim: "the abstain sentence itemises every reason",
    pattern:
      /than\s+a\s+gap:\s+(\d+)\s+write\s+their\s+own\s+document,\s+(\d+)\s+branch\s+to\s+two\s+shapes,\s+(\d+)\s+have\s+no\s+registration\s+the\s+scan\s+can\s+read,\s+(\d+)\s+reach\s+no\s+printer,\s+and\s+(\d+)\s+is\s+ambiguous/,
    keys: ["writesItsOwnJson", "branches", "noRegistration", "noPrinter", "ambiguousShape"]
  },
  {
    claim: "today: N leaves, M classified safe",
    pattern: /Today: (\d+) leaves, \*\*0 unclassified, 0 stale\*\*, (\d+) classified `safe`/,
    // `leaves`, NOT the size of COMMAND_CLASSIFICATION. The sentence counts
    // LEAVES; the map's size is a different fact that happens to equal it only
    // while nothing is unclassified. Pinning the doc to the map would let a
    // stale leaf count and a stale map agree with each other forever.
    keys: ["leaves", "safe"]
  },
  {
    claim: "upgrade.ts registers N hidden top-level commands",
    pattern: /registers \*\*(\d+)\*\* hidden top-level commands beside/,
    keys: ["hidden"]
  },
  {
    claim: "the walk verified N top-level, M visible, H hidden",
    pattern: /Verified by walking the tree: (\d+) top-level commands, (\d+) visible, (\d+) hidden/,
    keys: ["topLevel", "visible", "hidden"]
  },
  {
    claim: "N leaves are on a deprecation cycle, out of M promised paths",
    pattern:
      /\*\*(\d+) leaves are on a deprecation cycle today\*\*, out of the \*\*(\d+) paths\*\*/,
    keys: ["declaredDeprecations", "baselineLeaves"]
  },
  {
    claim: "captureHelp renders all N nodes",
    pattern: /renders all (\d+) nodes/,
    keys: ["nodes"]
  }
];

/**
 * DERIVED, AND DELIBERATELY PINNED TO NO SENTENCE — each with the reason it is one.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * WHY THIS SET HAS TO EXIST
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * The control above — `derived every figure the claims below reference` — walks
 * `CLAIMS.flatMap(c => c.keys)`, so its population IS the set of names the rows
 * carry. A derivation NO row names is therefore outside both the claims and the
 * control: no row reaches it because no row names it, and the control does not
 * reach it because it is not in the control's population. It is a figure this
 * file computes and never evaluates, and nothing here has a field for it.
 *
 * 🚨 THE TELL IS NOT A GAP. It is a COMPLETE green with every control FIRING —
 * which is why "is this control vacuous" passes straight over it. `rootOptions`
 * was derived here and referenced by no row, and the Global flags section went
 * quietly short while this file reported a full house.
 *
 * ── WHY A BARE "EVERY DERIVED KEY IS CONSUMED" ARM WOULD BE WRONG ────────────
 *
 * Some of these figures are correctly unpinned, so an arm with no exemption set
 * reds on a correct decision. What separates an EXEMPTION SET from a SUPPRESSION
 * LIST is that it is ratcheted in BOTH directions, which the two arms below do:
 *
 *  - an entry naming a key `derived` no longer produces is RED (stale);
 *  - an entry naming a key a row now DOES reference is RED (outlived its cause).
 *
 * So a row cannot be added to make a red go away and then outlive the reason it
 * was added for. The reason itself is PROSE and a reader is the only check on it
 * — the test asserts only that one is present. Read every clause of a reason and
 * ask whether it would be false for a figure that genuinely needs a sentence;
 * where one clause would still hold, the row is a hole.
 */
const DERIVED_WITHOUT_A_CLAIM: Readonly<Record<string, string>> = {
  classified:
    "Deliberately unpinned. The only sentence that could carry it is `Today: N leaves, " +
    "0 unclassified, 0 stale, M classified safe`, and that row keys `leaves` on purpose: " +
    "the map's size equals the leaf count only while nothing is unclassified, so pinning " +
    "the document to the map would let a stale leaf count and a stale map agree with each " +
    "other forever. The argument is written at that row's `keys`, which is where it reaches " +
    "whoever is about to repoint it.",
  exempt:
    "Consumed transitively rather than directly: `driven` is `leaves - exempt`, and two rows " +
    "pin `driven`, so a wrong `EXEMPT_LEAVES` length reds this file. The document states the " +
    "figure itself only as the WORD `seven` — in `The seven leaves that do NOT print JSON` and " +
    "four sentences around it — and every pattern here captures `(\\d+)`, so no row can pin it " +
    "without rewording the document to a numeral.",
  handRolled:
    'Pinned elsewhere, by NAME rather than by count: `it("no command declares --yes by hand")` ' +
    "in `src/util/destructive-confirmation.test.ts` asserts this exact partition is EMPTY and " +
    "lists the offending command paths when it is not. A count row here would be strictly " +
    "weaker than the arm that already exists.",
  viaConfirmable:
    "Follows from `handRolled`: the two partition `withYes`, so `viaConfirmable + handRolled` " +
    "is `declaresYes` by construction, and the sibling arm above pins `handRolled` at zero. " +
    "That is what makes the document's `All N declare the flag through confirmable()` " +
    "mechanically true; the numeral in that sentence is pinned to `declaresYes`, and " +
    "retargeting it here would only duplicate the sibling arm's guarantee."
};

describe("controls", () => {
  it("reads a COMPATIBILITY.md with content in it", () => {
    // Without this every regex would fail to match on an empty string and the
    // suite would be a wall of identical, meaningless reds.
    expect(doc.length).toBeGreaterThan(20_000);
    expect(doc).toContain("This is the stability contract for the `nexus` binary");
  });

  it("derived every figure the claims below reference", () => {
    const referenced = [...new Set(CLAIMS.flatMap((claim) => claim.keys))];
    const missing = referenced.filter((key) => derived[key] === undefined || derived[key] < 0);
    expect(
      missing,
      "A derivation returned nothing. Every assertion below would then compare a " +
        "number against undefined, which is a red for the wrong reason."
    ).toEqual([]);
  });

  // 🚨 ONE PROPERTY PER BLOCK, and that is a measurement rather than a style
  // choice. A failing assertion throws and aborts the rest of its own `it`, so
  // the unit of a test result is the BLOCK and never the arm: folded into one
  // block, the first of these four to red would leave the other three neither
  // passed nor failed, while the battery scored the block as one kill.
  // `login-overwrite-consent.test.ts` carries the measured instance.

  it("every derived figure is consumed by a CLAIMS row, or exempt with a reason", () => {
    // CONTROL, and it is the only thing that lets this arm fail: an EMPTY
    // `derived` has no orphans, so a derivation that produced nothing would
    // turn the census below into a green over no figures at all. The
    // stale-exemption arm reds on an empty `derived` by construction; this one
    // does not, so it needs the population asserted first.
    expect(
      Object.keys(derived).length,
      "The derivation produced no more figures than there are exemptions, so the census " +
        "below would be a green over nothing. Read `beforeAll`, not this list."
    ).toBeGreaterThan(Object.keys(DERIVED_WITHOUT_A_CLAIM).length);

    const referenced = new Set(CLAIMS.flatMap((claim) => claim.keys));
    const orphans = Object.keys(derived)
      .filter((key) => !referenced.has(key) && !(key in DERIVED_WITHOUT_A_CLAIM))
      .sort();

    expect(
      orphans,
      "A FIGURE IS DERIVED HERE AND EVALUATED BY NOTHING. No CLAIMS row names it, so no " +
        "assertion compares it to the document, and the control above cannot see it either " +
        "— that control's population is the set of keys the rows carry. This is how " +
        "`rootOptions` sat derived and unpinned while `--api-region` reached the root " +
        "program and the document's list of nine never grew, in a section whose stated " +
        "promise is each flag existing.\n" +
        "Either pin it — add a CLAIMS row anchored to the sentence that asserts it — or, " +
        "if it is correctly unpinned, add it to DERIVED_WITHOUT_A_CLAIM with the reason, " +
        "and make that reason one that would be FALSE for a figure the document does " +
        "promise."
    ).toEqual([]);
  });

  it("no exemption names a key the derivation no longer produces", () => {
    const stale = Object.keys(DERIVED_WITHOUT_A_CLAIM)
      .filter((key) => !(key in derived))
      .sort();

    expect(
      stale,
      "A STALE EXEMPTION. This key is excused from needing a claim row and is no longer " +
        "derived at all, so the row excuses nothing and will silently excuse whatever is " +
        "named that next. Delete it. Without this arm DERIVED_WITHOUT_A_CLAIM is a suppression " +
        "list rather than an exemption set: entries could only ever be added."
    ).toEqual([]);
  });

  it("no exemption outlives the claim row that now consumes its key", () => {
    const referenced = new Set(CLAIMS.flatMap((claim) => claim.keys));
    const outlived = Object.keys(DERIVED_WITHOUT_A_CLAIM)
      .filter((key) => referenced.has(key))
      .sort();

    expect(
      outlived,
      "AN EXEMPTION HAS OUTLIVED ITS CAUSE. A CLAIMS row now references this key, so it " +
        "is pinned to a sentence and the reason recorded beside it is false. Delete the " +
        "exemption. Left standing it would excuse the key again the day that row is " +
        "repointed, which is the exact silence the exemption was supposed to make loud."
    ).toEqual([]);
  });

  it("every exemption carries a reason", () => {
    const reasonless = Object.entries(DERIVED_WITHOUT_A_CLAIM)
      .filter(([, reason]) => reason.trim() === "")
      .map(([key]) => key)
      .sort();

    expect(
      reasonless,
      "An exemption with no reason is a suppression. Nothing mechanical can judge whether " +
        "a reason is a real one — that is a reader's job — so a blank is the one thing " +
        "this arm can refuse, and it refuses it."
    ).toEqual([]);
  });

  it("NEGATIVE: a pattern that should not match does not", () => {
    // Proves a non-match is detectable, which is what every row's
    // matched-exactly-once assertion rests on.
    expect(/registers \*\*(\d+) top-level penguins\*\*/.test(doc)).toBe(false);
  });
});

describe("every figure COMPATIBILITY.md asserts is the derived one", () => {
  it.each(eachOrRefuse(CLAIMS, "pinned COMPATIBILITY.md figures"))(
    "$claim",
    ({ claim, pattern, keys }) => {
      const matches = [...doc.matchAll(new RegExp(pattern, "g"))];

      expect(
        matches.length,
        `NO SENTENCE MATCHED for "${claim}".\n` +
          `Pattern: ${pattern}\n` +
          `The sentence was reworded, moved or deleted. A number nobody matches is a ` +
          `number nobody checks, which is exactly how this file went wrong — so this ` +
          `is a failure, never a skip. Re-anchor the pattern to the new wording, or ` +
          `delete this row if the claim is genuinely gone.`
      ).toBe(1);

      const found = matches[0].slice(1, keys.length + 1).map(Number);
      const want = keys.map((key) => derived[key]);

      expect(
        found,
        `COMPATIBILITY.md says ${JSON.stringify(found)} where this package derives ` +
          `${JSON.stringify(want)} (${keys.join(", ")}).\n` +
          `The DOCUMENT is what is stale — the derivation reads the live command tree. ` +
          `Update the sentence for "${claim}" and any prose around it that repeats the ` +
          `old number. If your change moved one of these figures deliberately, that is ` +
          `a change to a published stability contract and belongs in CHANGELOG.md too.`
      ).toEqual(want);
    }
  );
});
