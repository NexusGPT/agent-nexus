import type { Command } from "commander";
import { describe, expect, it } from "vitest";

import { ROOT_EPILOGUE } from "./root-help-epilogue";
import { buildRootProgram } from "./root-program";

/**
 * THE ROOT EPILOGUE NAMES THE COMMANDS THAT SPELL THE BODY FLAG `--data`.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * WHY THIS EXISTS
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * `--help` is written to be pasteable into an agent prompt as the ONLY source,
 * so a fact stated there is acted on without being checked. This one was false:
 *
 *   "nexus ticket create" and "nexus ticket update" take --data, not --body.
 *   This is the only namespace that does.
 *
 * FIVE commands across THREE namespaces take `--data` — `ticket create`,
 * `ticket update`, `credential update`, `access-card create` and
 * `access-card update`. Two of the three were absent from the sentence that
 * claimed to enumerate them, and the word "only" is what turned an incomplete
 * list into a wrong one: a reader who believes it does not go looking, reaches
 * for `--body` on `access-card create`, and gets `unknown option '--body'` from
 * a help page that told them the flag was universal outside `ticket`.
 *
 * The same claim had been copied into `util/body-satisfies-required.ts` and into
 * NexusGPT/nexus `content/docs/cli/troubleshooting.mdx`. One fact, three hand-maintained
 * copies, all three wrong — which is the argument for deriving it here rather
 * than for correcting it three times and hoping.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * WHAT THIS CAN AND CANNOT SEE
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * The population is DERIVED from the real commander tree, so a command that
 * starts or stops spelling it `--data` moves this set without anyone editing a
 * list. What it checks is that the epilogue NAMES each member and names no
 * ex-member — both directions, because a list that has gone stale by omission
 * and one that has gone stale by accretion read identically on the page.
 *
 * It does NOT read the surrounding prose, so it cannot tell you the sentence is
 * well written or that its explanation is right. It refuses the specific defect
 * that shipped: a set of commands stated on the page that is not the set of
 * commands in the tree.
 */

/**
 * 🔴 THE SUBJECT IS THE COMPOSED CONSTANT, NOT A SOURCE FILE'S BYTES. This is
 * the exact string `index.ts` installs on the root, so a `SENDING A BODY`
 * section dropped from the composition in `root-help-epilogue.ts` is caught by
 * the anti-vacuity case below — where a text scan over whichever file still
 * holds the block would read clean over a help screen that no longer prints it.
 */
const EPILOGUE = ROOT_EPILOGUE;

/**
 * Every command in the tree, root included, depth first — the same walk
 * `body-satisfies-required.ts` performs, kept local so this spec has no opinion
 * about that module's exports.
 */
function everyCommand(root: Command): Command[] {
  const out: Command[] = [root];
  for (const child of root.commands) out.push(...everyCommand(child));
  return out;
}

/** `nexus ticket create` → `ticket create`. The root's own name is dropped. */
function commandPath(command: Command): string {
  const parts: string[] = [];
  let node: Command | null = command;
  while (node !== null && node.parent !== null) {
    parts.unshift(node.name());
    node = node.parent;
  }
  return parts.join(" ");
}

/**
 * Commands whose JSON REQUEST BODY is spelled `--data`.
 *
 * The `<json` placeholder test is load-bearing in both directions, and each side
 * of it has a live counterexample in this tree:
 *
 *   · `ticket comment --body <text-or-->` is a comment's TEXT, not a body.
 *   · `html-template render --data <json>` IS a `<json>` flag and is NOT a
 *     request body — it is the data a template renders against, on a namespace
 *     whose create and update take `--body`. It is in this set by shape, and the
 *     epilogue names it separately for exactly that reason.
 */
function dataFlagCommands(): string[] {
  return everyCommand(buildRootProgram())
    .filter((command) =>
      command.options.some((option) => option.long === "--data" && /<json/.test(option.flags))
    )
    .map(commandPath)
    .sort();
}

/**
 * The REQUEST-BODY subset of {@link dataFlagCommands} — the five, without
 * `html-template render`.
 *
 * The partition is the `--data` flag's own DESCRIPTION, so the exclusion that
 * the docblock above states in prose is derived here instead of listed. The
 * five request bodies read "Request body as JSON, …" — a string 79 `--body`
 * flags in this tree carry verbatim, which is the evidence they are one concept
 * under two names — and `html-template render` reads "Data object as JSON, …".
 *
 * Keyed on the description rather than on a path list for the same reason the
 * set above is derived at all: a sixth command spelling a request body `--data`
 * joins this population without anyone editing a list, and must then satisfy
 * the arm below rather than being silently outside it.
 */
function requestBodyDataCommands(): Command[] {
  return everyCommand(buildRootProgram()).filter((command) =>
    command.options.some(
      (option) =>
        option.long === "--data" &&
        /<json/.test(option.flags) &&
        /^Request body\b/.test(option.description)
    )
  );
}

/**
 * The `--data <json>` flags that are NOT a request body, declared with the reason.
 *
 * A DECLARED exemption rather than a silence, because the arm that uses it refuses
 * a `--data` command in NEITHER set — and a command in neither set is the one case
 * the two populations above cannot see between them.
 *
 * `html-template render` sends `{ data }`, so its flag names a FIELD of the body
 * rather than the body: the same shape as `tracks event append --payload`, which
 * sends `{ type, actorAgentId, payload }` and is likewise not a competing spelling.
 * The note those five carry would be false here, which is why this is an exemption
 * and not a gap to close.
 */
const NOT_A_REQUEST_BODY: readonly string[] = ["html-template render"];

/** The `--help` a caller actually sees for one leaf, `addHelpText` included. */
function helpOf(command: Command): string {
  let out = "";
  command.configureOutput({ writeOut: (str) => (out += str) });
  command.outputHelp();
  return out;
}

/**
 * The sentence every `--data` request body owes its own `--help`.
 *
 * Two variants ship — one closes "— this differs from other commands.", the
 * other "like \"<sibling> create\"." — so the pinned needle is the prefix they
 * share. Whitespace-joined before matching, because a Notes block is
 * hand-wrapped at ~80 columns and matching raw would tie this to the wrap.
 */
const USES_DATA_NOTE = "Uses --data (not --body) for JSON input";

/** The epilogue's SENDING A BODY block — the paragraph making the claim. */
function sendingABodyBlock(): string {
  const start = EPILOGUE.indexOf("SENDING A BODY");
  const end = EPILOGUE.indexOf("SCOPES AND WHO YOU ARE", start);
  return start === -1 || end === -1 ? "" : EPILOGUE.slice(start, end);
}

describe("the root epilogue's --data list is the tree's --data list", () => {
  it("read a real epilogue and a real tree", () => {
    // Anti-vacuity, both inputs. An empty block or an empty command set makes
    // every assertion below pass by checking nothing, and an empty scan reports
    // success identically to a clean one.
    expect(sendingABodyBlock().length).toBeGreaterThan(200);
    expect(dataFlagCommands().length).toBeGreaterThan(3);
  });

  it("names every command that spells the body flag --data", () => {
    const block = sendingABodyBlock();
    const missing = dataFlagCommands().filter((path) => !block.includes(`"${path}"`));
    expect(missing).toEqual([]);
  });

  it("names no command that has stopped spelling it --data", () => {
    // The other direction. A command renamed or switched to `--body` leaves its
    // name on the page, where it reads exactly like a fact still holding.
    const block = sendingABodyBlock();
    const live = new Set(dataFlagCommands());
    const quoted = [...block.matchAll(/"((?:[a-z][a-z-]*)(?: [a-z][a-z-]*)+)"/g)].map(
      (match) => match[1] as string
    );

    // Only names that ARE commands are judged; the block legitimately quotes
    // other things, and this spec is not the place to police those.
    const paths = new Set(everyCommand(buildRootProgram()).map(commandPath));
    const stale = quoted.filter((name) => paths.has(name) && !live.has(name));
    expect(stale).toEqual([]);
  });

  it("does not claim a single namespace owns the exception", () => {
    // The exact word that made an incomplete list into a false one. Three
    // namespaces do it, so any sentence scoping it to one is wrong however it
    // is phrased.
    expect(sendingABodyBlock()).not.toMatch(/only namespace/i);

    const namespaces = new Set(dataFlagCommands().map((path) => path.split(" ")[0]));
    expect(namespaces.size).toBeGreaterThan(1);
  });
});

/**
 * EVERY `--data` REQUEST BODY SAYS SO ON ITS OWN `--help`, NOT ONLY ON THE ROOT'S.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * WHY THIS IS THE CURE AND A RENAME IS NOT
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * The spelling is not being unified, and that is a decision rather than a
 * deferral. Measured on the real commander tree: 309 flags spell the request
 * body `--body` against 5 that spell it `--data`, so the inconsistency is real —
 * and both ways of removing it cost more than it does.
 *
 *   - ADDING `--body` as an alias is additive under `COMPATIBILITY.md` →
 *     EVOLVING → "Optional flags on individual commands", so it is licensed. It
 *     is still wrong: nothing here can deprecate a FLAG. A `DeprecationRecord`
 *     is keyed by a LEAF's shape, so `--data` could never be retired, and the
 *     surface would carry both spellings on these five for ever. Worse, the
 *     epilogue's derived claim would stay TRUE and become INCOMPLETE — five
 *     commands really would still spell it `--data` while also taking `--body` —
 *     and the spec above cannot see that, because its population is keyed on
 *     `--data` alone. That is the accretion defect this file exists to refuse,
 *     reached through the fix for it.
 *   - REMOVING `--data` needs a deprecation cycle under that same clause, and a
 *     flag-level cycle is not expressible for the same reason. It would also red
 *     the two anti-vacuity arms above: the population falls to 1 and its
 *     namespace count to 1.
 *
 * What the row actually costs an operator is ONE retry, and it is already
 * named: `nexus ticket create --body '{}'` exits 5 with
 * `unknown option '--body'` and `Run "nexus ticket create --help" for the full
 * usage.` Commander's did-you-mean cannot help — it scores edit distance over
 * the leaf's OWN declared flags, and `--body` is not one of them. Measured: the
 * same leaf answers `(Did you mean --body?)` to `--bodyy` on a leaf that
 * declares `--body`, so the mechanism is live and structurally silent here.
 *
 * So the remedy belongs on the page that refusal sends the reader to. The root
 * epilogue names all five and the exception, and `--help` on a LEAF does not
 * render the root epilogue — measured: zero occurrences of its `SENDING A BODY`
 * heading in `nexus ticket create --help`. Three of the five said nothing about
 * the confusion on their own page; by the standard `root-help-epilogue.ts`
 * states — "if Nexus documentation states something about a command that its
 * `--help` does not, the help is incomplete by definition" — those three pages
 * were incomplete, and that is the defect that was fixable.
 *
 * ── WHAT THIS ARM CAN AND CANNOT SEE ────────────────────────────────────────
 *
 * It pins the note's PRESENCE on a derived population, so a sixth `--data`
 * request body is held to it and a leaf that loses the sentence in a refactor
 * reds. It does not read the sentence's prose, and it deliberately does not
 * reach `html-template render`: that flag is not a request body, so the note
 * would be false there. The exclusion arm below is what keeps that distinction
 * live rather than commented.
 */
describe("every --data request body names the spelling on its own --help", () => {
  it("read a real population, and the exclusion is live", () => {
    // Anti-vacuity: an empty population passes the arm below by checking nothing.
    expect(requestBodyDataCommands().length).toBeGreaterThan(3);

    // The DISCRIMINATING control, and the whole argument for keying on the
    // description. `html-template render` must sit in the --data set and OUTSIDE
    // this one; if the partition ever collapses, both sets are the same object
    // and the arm below would demand a false note on a non-body flag.
    const paths = requestBodyDataCommands().map(commandPath);
    expect(dataFlagCommands()).toContain("html-template render");
    expect(paths).not.toContain("html-template render");
  });

  it("names --data (not --body) on each one", () => {
    const missing = requestBodyDataCommands()
      .filter((command) => !helpOf(command).replace(/\s+/g, " ").includes(USES_DATA_NOTE))
      .map(commandPath);
    expect(missing).toEqual([]);
  });

  it("leaves no --data command unclassified", () => {
    // The hole the two arms above leave between them. Each is keyed on the flag's
    // DESCRIPTION, so a new command spelling a request body `--data` with different
    // wording lands in neither population and nothing else here reds — it would be
    // outside the note's reach while reading as covered. This refuses that, so the
    // next such command forces a decision: carry the note, or be declared above.
    const requestBody = new Set(requestBodyDataCommands().map(commandPath));
    const unclassified = dataFlagCommands().filter(
      (path) => !requestBody.has(path) && !NOT_A_REQUEST_BODY.includes(path)
    );
    expect(unclassified).toEqual([]);

    // The exemption list must stay EARNED: an entry that has stopped being a
    // `--data` command at all is a stale row, and a stale exemption silently
    // widens the hole above.
    const live = new Set(dataFlagCommands());
    expect(NOT_A_REQUEST_BODY.filter((path) => !live.has(path))).toEqual([]);
  });

  it("does not put that note on a flag that is not a request body", () => {
    // The other direction, so the note cannot spread to `--data` flags whose
    // value is NOT a body — the one case the epilogue calls out separately.
    const render = everyCommand(buildRootProgram()).find(
      (command) => commandPath(command) === "html-template render"
    );
    expect(render).toBeDefined();
    expect(helpOf(render as Command).replace(/\s+/g, " ")).not.toContain(USES_DATA_NOTE);
  });
});
