import { EMPTY_JSON_DOCUMENT } from "../../../src/util/json-parse-failure";
import type { ParseOutcome } from "./parse-example";
import type { ExampleInvocation } from "./printed-help";
import type { ScanTally } from "./scan-tally";
import type { Violation } from "./violation";

type Refusal = Extract<ParseOutcome, { kind: "refused" }>;

/** Does this invocation take its request body from standard input? */
function readsBodyFromStdin(argv: readonly string[]): boolean {
  return argv.some(
    (token, i) =>
      // Both spellings commander accepts. Missing `--body=-` would report an
      // abstention as a violation — the one direction that reads as a real find.
      ((token === "--body" || token === "--data") && argv[i + 1] === "-") ||
      token === "--body=-" ||
      token === "--data=-"
  );
}

/**
 * Is this refusal the scanner's own empty stdin talking, rather than the example?
 *
 * `readAndParseBody` refuses an empty document with `Invalid JSON in --body: ` and
 * `EMPTY_JSON_DOCUMENT`, imported from the resolver's own helper so a reword of
 * that sentence moves this matcher with it. Matching the message rather than the
 * code because the code is the generic `threw` — the throw comes from the CLI's
 * own resolver, not from commander.
 */
function isEmptyBodyRefusal(refusal: Refusal): boolean {
  return refusal.message.trimEnd().endsWith(`Invalid JSON in --body: ${EMPTY_JSON_DOCUMENT}`);
}

/** `--first-name` out of commander's own refusal, so the key names the cause. */
function firstFlagIn(message: string): string | undefined {
  return /(--[a-z][a-z0-9-]*)/.exec(message)?.[1];
}

/** A short, stable stand-in when the refusal names no flag (argument arity). */
function shortExample(example: string): string {
  return example.replace(/^\$\s*nexus\s*/, "").slice(0, 48);
}

/**
 * R1 — commander is the real parser; what it refuses, a reader cannot run.
 *
 * 🚨 ONE REFUSAL IS NOT A FINDING, AND IT IS THE ONE THIS SCANNER
 * CANNOT SEE THE INPUT OF. `cat batch.json | nexus … --body -` sends a
 * document the help does not print; the scanner supplies an empty
 * stdin, and refusing the example for that is judging bytes nobody
 * wrote. Every other refusal — an unknown flag, a bad enum value, a
 * required field supplied by neither a flag nor the body — is
 * independent of the document and is reported.
 */
export function exampleIsRefused(
  command: string,
  { example, argv, stdin }: ExampleInvocation,
  refusal: Refusal,
  tally: ScanTally
): Violation[] {
  if (stdin === undefined && readsBodyFromStdin(argv) && isEmptyBodyRefusal(refusal)) {
    tally.unstatedStdinBodies++;
    return [];
  }
  return [
    {
      command,
      rule: "R1-example-refused",
      key: `R1 ${refusal.code} ${firstFlagIn(refusal.message) ?? shortExample(example)}`,
      detail: `${example}\n      -> ${refusal.code}: ${refusal.message}`
    }
  ];
}
