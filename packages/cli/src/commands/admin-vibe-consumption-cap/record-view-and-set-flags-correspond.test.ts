import type { Option } from "commander";
import { describe, expect, it } from "vitest";

import { resolveCommandPath } from "../../command-path";
import { buildRootProgram } from "../../root-program";
import { CAP_OVERRIDES_WITH_NO_FLAG, CAP_SET_FLAGS } from "./_shared/cap-set-flags";
import { CONSUMPTION_CAP_RECORD_FIELDS } from "./_shared/print-consumption-cap-record";

/**
 * THE RECORD VIEW AND `set`'s FLAGS HAVE TO CORRESPOND, AND NOTHING CHECKED IT.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * WHAT SHIPPED, AND WHY PROSE WAS NOT ENOUGH
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * The record view's pairs and `set`'s flags live in two files, and nothing in
 * either one relates them. A pair printed with no flag registered is an override
 * an operator can read and cannot write, and the only way to notice is opening
 * both files — so the defect is invisible to a reader of either, and nothing
 * goes red. `backupMinCap` was in exactly that state for the life of the backup
 * meter, with a sentence in a docblock as the sole record of it. The ticket this
 * gate closes is not the missing flag; it is the absence of any mechanism that
 * would have reported one, which is why the flag landing does not retire it.
 *
 * ── THE THREE SURFACES, AND WHICH PAIRS ARE CHECKED HERE ─────────────────────
 *
 *   V  the override columns the VIEW prints   — derived from
 *      `CONSUMPTION_CAP_RECORD_FIELDS`, the array `printRecord` is handed.
 *   T  the TABLE `set`'s action iterates      — `CAP_SET_FLAGS`.
 *   C  the options COMMANDER registered       — read off the real root program.
 *
 * `T ↔ C` and `T ↔ V` are the two arms below. `T →` the request body needs no
 * arm: the action builds the body by iterating `T`, so "the flag is handled" is
 * true by construction, and the `.option()` calls stay hand-written precisely so
 * `T ↔ C` is a comparison of two independent declarations rather than a
 * tautology over one.
 *
 * ── WHY `resolveCommandPath` + `buildRootProgram` AND NOT `deriveCommandNodes` ─
 *
 * `deriveCommandNodes()` is the package's canonical walk and its `CommandOption`
 * carries the raw `flags` STRING only. Reading a long flag out of that string
 * means re-implementing commander's own parse, and `attributeName()` — the
 * property commander actually fills on the options object — is not carried at
 * all. So this reads commander's `Option` objects directly, through the
 * package's own path resolver, and asks commander for both facts. Nothing here
 * parses a flag string.
 *
 * ── THE DECLARED GAP IS EMPTY, SO TWO ARMS BELOW ARE VACUOUS ─────────────────
 *
 * 🔴 `CAP_OVERRIDES_WITH_NO_FLAG` IS EMPTY, SO THE TWO ARMS THAT QUANTIFY OVER
 * IT ARE VACUOUS BY CONSTRUCTION AND CANNOT FAIL: `every declared gap is still
 * an override column the view prints` and `no declared gap has acquired a flag`
 * each filter an empty set and compare the empty result against `[]`. Neither
 * says anything about this package in its current state, whatever colour it
 * reports. Read as protection they are two false greens; they are kept because
 * they are ARMED rather than dead — a name added to that set puts both back to
 * work in the same edit, which is the whole reason the exemption is a declared
 * set instead of a condition inside an arm.
 *
 * The `or a declared gap` disjunct in `every override column the view prints has
 * a flag or a declared gap` is inert for the same reason. That arm is NOT
 * vacuous: its population is the view's four override columns.
 *
 * 🚨 EVERY OTHER ARM IS LOAD-BEARING, because no other population here is empty.
 * The three controls read the view's twelve printed fields, commander's four
 * registered options and the pairing rule's discrimination. `T ↔ C` compares
 * four table flags against four registered long options, and `each table row
 * names the option property commander fills` reads `attributeName()` for each of
 * the four. `T ↔ V` runs both directions over the four override columns. And
 * `no override column is unwritable` asserts the emptiness this section is
 * about, so the state the two vacuous arms depend on is itself pinned by an arm
 * that CAN fail.
 *
 * ── WHAT THIS CANNOT SEE ─────────────────────────────────────────────────────
 *
 * It judges NAMES, not behaviour: a flag wired to the right body key and parsed
 * wrongly is `parse-cap-flag`'s business, and whether the ROUTE accepts a key is
 * the backend contract's. It also says nothing about the `--help` prose, which
 * names the four flags in sentences this gate does not read.
 */

/** The leaf whose options are the subject. */
const SET_PATH = "admin vibe-consumption-cap set";

/**
 * The real program, built once per file.
 *
 * Lazy rather than module scope on purpose: a throw at module scope aborts the
 * whole file, which reports as a failing suite with ZERO tests executed — a
 * shape that reads as a kill while proving nothing. Inside a call it lands in
 * whichever `it` asked.
 */
let cachedOptions: readonly Option[] | undefined;

function setCommandOptions(): readonly Option[] {
  if (cachedOptions === undefined) {
    const node = resolveCommandPath(buildRootProgram(), SET_PATH);
    if (node === undefined) {
      throw new Error(
        `no command is registered at \`${SET_PATH}\` — the registration moved or was renamed, ` +
          `so every arm in this file would otherwise report an empty option set`
      );
    }
    cachedOptions = node.options;
  }
  return cachedOptions;
}

/** The long flags commander registered on `set`, in commander's own spelling. */
function registeredFlags(): string[] {
  return setCommandOptions()
    .map((option) => option.long)
    .filter((long): long is string => long !== undefined)
    .sort();
}

/** The keys the view prints, in the order it prints them. */
function printedKeys(): string[] {
  return CONSUMPTION_CAP_RECORD_FIELDS.map((field) => field.key);
}

/**
 * The OVERRIDE columns among a printed key set.
 *
 * The view's own stated contract is the rule: an override is printed beside its
 * resolved `effective<Column>` sibling. So the population comes out of the field
 * list itself and there is no second list of "which keys are caps" to keep in
 * step — a fifth pair added to the view joins this set by construction.
 */
function overrideKeysOf(keys: readonly string[]): string[] {
  const printed = new Set(keys);
  return keys
    .filter((key) => printed.has(`effective${key.charAt(0).toUpperCase()}${key.slice(1)}`))
    .sort();
}

const tableFlags = (): string[] => CAP_SET_FLAGS.map((entry) => entry.flag).sort();
const tableBodyKeys = (): string[] => CAP_SET_FLAGS.map((entry) => entry.body).sort();

describe("the consumption-cap record view and `set`'s flags correspond", () => {
  // ── controls ──────────────────────────────────────────────────────────────
  //
  // Each arm below compares two derived sets, so an empty derivation makes it
  // pass by comparing nothing — and `[] === []` is the shape every one of them
  // reports on success. These three say the inputs were real.

  it("CONTROL: the view's field list was read and is not empty", () => {
    // A floor rather than the exact count: the count moves whenever a column
    // is added, and this arm's job is to prove the import resolved at all.
    expect(printedKeys().length).toBeGreaterThan(8);
  });

  it("CONTROL: commander's registered options on `set` were read and are not empty", () => {
    expect(registeredFlags().length).toBeGreaterThan(0);
  });

  it("CONTROL: the override pairing rule discriminates — it does not match every key", () => {
    // Without this, a pairing rule that returned every key would make the
    // correspondence arms assert over `createdAt` and `organizationId` too, and
    // their reds would read as a real finding. Strip the `effective*` siblings
    // and the rule must find nothing; over the real list it must find some.
    const withoutEffective = printedKeys().filter((key) => !key.startsWith("effective"));

    expect({
      real: overrideKeysOf(printedKeys()).length > 0,
      stripped: overrideKeysOf(withoutEffective)
    }).toEqual({ real: true, stripped: [] });
  });

  // ── T ↔ C : the table and the options commander actually registered ───────

  it("the table's flags are exactly the long options `set` registers", () => {
    // Both directions in one comparison, and each has its own defect. A flag
    // commander registers with no table row PARSES and is then dropped — the
    // PATCH succeeds with the column untouched, which is the silent half. A
    // table row with no registered flag is dead code: commander never fills it.
    expect(tableFlags()).toEqual(registeredFlags());
  });

  it("each table row names the option property commander fills from its flag", () => {
    // `attributeName()` is commander's own computation. A mistyped `option`
    // column reads `undefined` off the options object, so the flag is accepted
    // and silently ignored — the same failure as a missing row, with the flag
    // present in `--help`.
    const byFlag = new Map<string, string>();
    for (const option of setCommandOptions()) {
      if (option.long !== undefined) byFlag.set(option.long, option.attributeName());
    }
    const wrong = CAP_SET_FLAGS.filter((entry) => byFlag.get(entry.flag) !== entry.option).map(
      (entry) =>
        `${entry.flag} declares option "${entry.option}", commander fills "${byFlag.get(entry.flag)}"`
    );

    expect(wrong).toEqual([]);
  });

  // ── T ↔ V : the table and the view's override columns ─────────────────────

  it("every override column the view prints has a flag or a declared gap", () => {
    // THE ARM THE TICKET IS ABOUT. A fifth override/effective pair added to the
    // view with no flag lands here by name.
    const accounted = new Set<string>([...tableBodyKeys(), ...CAP_OVERRIDES_WITH_NO_FLAG]);
    const unaccounted = overrideKeysOf(printedKeys()).filter((key) => !accounted.has(key));

    expect(unaccounted).toEqual([]);
  });

  it("every flag in the table writes a column the view prints as an override", () => {
    // The other direction: a flag whose body key the view does not display, so
    // an operator cannot see what they just set.
    const overrides = new Set(overrideKeysOf(printedKeys()));
    const invisible = tableBodyKeys().filter((key) => !overrides.has(key));

    expect(invisible).toEqual([]);
  });

  // ── the declared gap, kept honest in both directions ──────────────────────

  it("no override column is unwritable — the declared gap set is empty", () => {
    // THE RATCHET, and the one arm here whose subject is the EMPTINESS rather
    // than the members. Without it, declaring a gap is the cheapest way to
    // silence `every override column the view prints has a flag or a declared
    // gap`: a column added to the view with no flag reds that arm, and adding
    // its name to `CAP_OVERRIDES_WITH_NO_FLAG` turns it green in one word. That
    // is a red made to go away, not a decision — so declaring a gap reds HERE
    // too, and clearing this red means deleting this arm with a reason written
    // at the declaration. Deleting it is then a reviewed act instead of a side
    // effect, and the two arms below stop being vacuous in the same edit.
    expect([...CAP_OVERRIDES_WITH_NO_FLAG]).toEqual([]);
  });

  it("every declared gap is still an override column the view prints", () => {
    // VACUOUS WHILE THE GAP SET IS EMPTY — it filters nothing and compares the
    // empty result against `[]`, so its green says nothing about this package.
    // Armed, not dead: a declared gap puts it to work. See THE DECLARED GAP IS
    // EMPTY above; the arm that can fail about this state is the ratchet.
    const overrides = new Set(overrideKeysOf(printedKeys()));
    const stale = CAP_OVERRIDES_WITH_NO_FLAG.filter((key) => !overrides.has(key));

    expect(stale).toEqual([]);
  });

  it("no declared gap has acquired a flag — closing one means deleting its entry", () => {
    // VACUOUS WHILE THE GAP SET IS EMPTY, for the same reason as the arm above.
    const mapped = new Set(tableBodyKeys());
    const closed = CAP_OVERRIDES_WITH_NO_FLAG.filter((key) => mapped.has(key));

    expect(closed).toEqual([]);
  });
});
