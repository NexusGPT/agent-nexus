import type { BuildCounters } from "./build-counters";
import type { NamespaceBlindness } from "./namespace-blindness";
import type { Violation } from "./violation";

export interface ScanReport {
  readonly violations: readonly Violation[];
  readonly nodeCount: number;
  readonly leafCount: number;
  readonly examplesChecked: number;
  /**
   * WHAT THIS SCAN COST, IN TREES — the three counters that hold what this suite's
   * hook budget depends on.
   *
   * 🚨 A DELTA ACROSS THIS SCAN, never the module's running total. Whoever imported
   * `build-program` before this call may have built trees of their own, and a
   * total would silently attribute them here.
   *
   * `programBuilds` is exactly TWO: the base tree `resolveCommandRoutes` reads
   * `TreeNode.file`/`.line` off, and the one tree every example is parsed against.
   * `originRecordingBuilds` is exactly ONE, the base. A build per example is the
   * defect both exist for — invisible in every output, breaking no assertion about the
   * tree, and only making the hook slower until the day it crosses its budget.
   *
   * ⚠️ NOT growth-sensitive, deliberately. Both are properties of the ALGORITHM, so
   * adding commands or examples to the CLI moves `stackCaptures` and cannot move
   * either. That is what lets the gate pin them exactly instead of guessing at a
   * ceiling nobody can maintain.
   */
  readonly buildCost: BuildCounters;
  readonly truncated: number;
  /**
   * Invocations whose stdin document the example STATES — `echo '<doc>' | nexus …`.
   *
   * ⚠️ A FLOOR, NOT A RESULT, and the counter that proves the population widened.
   * Every one of these lines was invisible to R1 until the prefix rule stopped
   * being `$ nexus `: a piped example does not start with the binary's name. If
   * this goes to zero the collection has silently narrowed back, and the gate
   * would read exactly as green as it does now.
   */
  readonly statedStdinDocuments: number;
  /**
   * `--body -` payloads R2 actually put to a route's `Body` — the stated stdin
   * document, parsed as an object.
   *
   * ⚠️ A FLOOR, NOT A RESULT, AND THE COUNTERPART OF
   * {@link statedStdinDocuments} FOR THE RULE THAT READS THE DOCUMENT. R1 was
   * taught to parse an echoed `--body -` example; R2 kept `JSON.parse`-ing the
   * raw flag value, which for every one of them is the literal `"-"`, so it
   * threw, continued, and judged no field of any stated payload. A rule that
   * skips its whole population and a rule that asked and found nothing produce
   * the identical empty violation list. Zero here means the skip is back.
   */
  readonly stdinBodiesJudged: number;
  /**
   * Invocations refused ONLY because the scanner could not know the document
   * they pipe in — `cat batch.json | nexus … --body -`.
   *
   * Reported rather than silently skipped, for the reason every other counter
   * here exists: an abstention and a clean pass produce the same empty violation
   * list. Zero when this landed, and it stays zero while every `--body -` example
   * either states its document or belongs to a command whose parse never reads
   * one. A number above zero is not a defect — it is coverage this arm does not
   * have, printed where a reader sees it.
   */
  readonly unstatedStdinBodies: number;
  readonly routesResolved: number;
  readonly routesUnresolved: number;
  readonly unresolvedNoSdkCall: number;
  readonly unresolvedNoDescriptor: number;
  /** Every command the contract arm is blind to, with the reason. */
  readonly unresolvedCommands: readonly { command: string; reason: string }[];
  /** Leaf paths, sorted — compared against `deriveCommandLeaves()` by the gate. */
  readonly leaves: readonly string[];
  readonly globalOptionCount: number;
  readonly registrarCount: number;
  readonly descriptorCount: number;
  readonly sdkRouteCount: number;
  readonly locatedNodes: number;
  /** How many required options R5b actually looked at. A floor, not a result. */
  readonly requiredOptionsExamined: number;
  /**
   * Per namespace: path operands R4 actually put to a route's `PathVars`.
   *
   * ⚠️ THE COUNTERPART OF {@link requiredOptionsExamined}, FOR THE RULE THAT
   * CERTIFIES A NAMESPACE CLEAN. R4 declines to judge an operand on three
   * separate grounds, and a namespace where it declined EVERY time produces the
   * same empty violation list as one where it asked every time and found
   * nothing. Only one of those is protection. Measured 2026-08-15 before this
   * counter existed: one namespace was recorded clean on 0 judged / 32 skipped,
   * and `conversation` on 1 / 28.
   */
  readonly pathOperandsJudged: Readonly<Record<string, number>>;
  /** Per namespace: operands in a format-constrained slot that R4 waved through. */
  readonly pathOperandsSkipped: Readonly<Record<string, number>>;
  /** Per BLIND namespace: WHY no path id in it was checkable. */
  readonly namespaceBlindness: Readonly<Record<string, NamespaceBlindness>>;
  /**
   * How many raw transport routes resolved to a v1 descriptor, tree-wide.
   *
   * ⚠️ A FLOOR, NOT A RESULT — the same shape as {@link requiredOptionsExamined}.
   * `SDK-BYPASS` is the one blindness cause detected by a SECOND scan rather than
   * by the counters, so a regex that stops matching makes that bucket empty and
   * moves its namespaces into "correct and permanent". The gap total then reads
   * ZERO, which is indistinguishable from the work being finished. Proven by
   * mutation: deleting one of the two patterns in `transportCallsIn` printed
   * `CONTRACT GAP: none` with every other number unchanged.
   */
  readonly transportRoutesResolved: number;
}
