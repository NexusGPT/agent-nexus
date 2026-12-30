import { readFileSync } from "node:fs";
import { join } from "node:path";

import { TICKET_TYPE_LABELS } from "@nexusgpt/types/public-api-v1";
import { eachOrRefuse } from "@nexusgpt/types-testing/each-or-refuse";
import { describe, expect, it } from "vitest";

/**
 * Two published surfaces name the reserved ticket type labels by hand, and this pins both
 * to `TICKET_TYPE_LABELS` — the constant the server actually writes to Linear.
 *
 * ## Why a check rather than an interpolation
 *
 * Deriving the list would be better and is not available on either surface. The CLI and
 * the SDK publish standalone, and `src/wire-types-bundle.test.ts` refuses `@nexusgpt/types`
 * from any module the binary reaches — it drags Zod and the generated Prisma enums in. A
 * `*.conformance.ts` gate is compile-time only and cannot read a help string. What is left
 * is asserting the copies from a test, which is the one place in this package allowed to
 * import `@nexusgpt/types` — that is why this lives under `test/` and not beside the code.
 *
 * ## What went wrong without it
 *
 * `TICKET_TYPE_LABELS` said `"feature-request"` while the Linear workspace spells it
 * `Feature request`. Label lookup matches case-insensitively and not hyphen-insensitively,
 * so every ticket created with `type: FEATURE_REQUEST` missed the real label and minted a
 * second one; 43 tickets landed on the duplicate before anyone looked. The CLI epilogue,
 * the SDK docblock, the schema's own comment and the generated docs page all quoted that
 * spelling, each copied from the one before it.
 *
 * The docs page needs no row here: it is projected from the CLI epilogue. The schema
 * comment sits beside the constant. The two below are the hand-maintained ones.
 *
 * ## Scoped to the published text, not the whole file
 *
 * Each surface is narrowed to the passage that ships before anything is asserted. A
 * whole-file ban would forbid the source from ever EXPLAINING the retired spelling in a
 * comment, and a whole-file `toContain` is satisfied by a comment rather than by the help
 * a caller reads.
 *
 * ## The negative half is the load-bearing half
 *
 * Asserting the new names appear stays green with the old ones sitting beside them —
 * exactly the state a half-applied correction leaves behind, and it reads as fixed.
 */

const PACKAGE = join(__dirname, "..", "..");
const CLI_COMMAND = join(PACKAGE, "src", "commands", "ticket", "create.command.ts");
const SDK_TYPES = join(PACKAGE, "..", "sdk", "src", "types", "tickets.ts");

/**
 * The spellings the constant used to carry. They match no Linear label, so a reappearance
 * in published text is a revert or a copy from a stale source, never a rename. The server
 * schema keeps refusing them on the wire; this keeps them from being ADVERTISED as current.
 */
const RETIRED_SPELLINGS = ["feature-request", '"bug"', '"improvement"'];

/**
 * The passage from one anchor up to the next — the shipped text and nothing around it.
 * Throws rather than returning empty: a silently empty slice satisfies every negative
 * assertion below.
 */
function passageBetween(source: string, startAnchor: string, endAnchor: string): string {
  const start = source.indexOf(startAnchor);
  if (start === -1) throw new Error(`start anchor not found: ${startAnchor}`);
  const end = source.indexOf(endAnchor, start);
  if (end === -1) throw new Error(`end anchor not found after start: ${endAnchor}`);
  return source.slice(start, end);
}

/**
 * The one sentence of a passage that states the reserved list. Every label arm and every
 * retired-spelling arm reads THIS, not the passage: both surfaces say "refused" before the
 * list and explain the retired spelling after it, so a cut on either word would hand the
 * retired-spelling arms a span that never holds the list — and they would pass over
 * nothing. Throws unless exactly one sentence says "reserved".
 */
function reservedSentence(passage: string): string {
  const sentences = passage.split(/\.\s/).filter((sentence) => /reserved/i.test(sentence));
  if (sentences.length !== 1) {
    throw new Error(
      `expected exactly one sentence naming the reserved list, found ${sentences.length}`
    );
  }
  return sentences[0];
}

const SURFACES: ReadonlyArray<readonly [string, () => string]> = [
  [
    "CLI create epilogue",
    () =>
      passageBetween(
        readFileSync(CLI_COMMAND, "utf8"),
        "--labels ADDS LINEAR LABELS",
        "ONE LINEAR TEAM"
      )
  ],
  [
    "SDK CreateTicketBody.labels docblock",
    () =>
      passageBetween(
        readFileSync(SDK_TYPES, "utf8"),
        "Extra Linear labels to attach",
        "labels?: string[];"
      )
  ]
];

const LABELS = Object.entries(TICKET_TYPE_LABELS);

describe("the published reserved-label text matches TICKET_TYPE_LABELS", () => {
  for (const [name, extract] of eachOrRefuse(SURFACES, "published reserved-label surfaces")) {
    describe(name, () => {
      it("finds the passage it is asserting over", () => {
        // A moved anchor or a renamed file would otherwise make every assertion below
        // vacuously true over an empty string.
        const passage = extract();
        expect(passage.length).toBeGreaterThan(80);
        expect(passage).toMatch(/reserved/i);
      });

      for (const [type, label] of eachOrRefuse(LABELS, "TICKET_TYPE_LABELS entries")) {
        it(`names the label ${type} writes as ${label}`, () => {
          expect(reservedSentence(extract())).toContain(`"${label}"`);
        });
      }

      for (const retired of RETIRED_SPELLINGS) {
        it(`does not advertise the retired spelling ${retired}`, () => {
          // The SDK passage names `"feature-request"` deliberately, in the sentence after
          // the list, to tell a caller it is refused. That is the opposite of advertising
          // it, so the ban is on the reserved sentence — which the label arms above prove
          // holds the list.
          expect(reservedSentence(extract())).not.toContain(retired);
        });
      }
    });
  }
});
