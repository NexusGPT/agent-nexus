/**
 * WHICH OF THE `--json` SHAPES EACH LEAF PRINTS — DERIVED FROM THE CODE.
 *
 * Every shape is produced by exactly ONE function in the `output-*` family
 * behind `output.ts`, so "which shape does this leaf print" is the same question
 * as "which of those six does this leaf's action reach" — answered by reading
 * the code rather than by running it. A hand-written table beside an evolving CLI
 * goes stale in complete silence, and a wrong shape in `--help` is worse than
 * none: it is a confident sentence that sends a caller to write the wrong parse.
 * `printers.ts` holds the six and what each emits; `json-shape-help.ts` holds why
 * a caller needs the answer and the sentence each shape renders into `--help`.
 *
 * ── WHAT THIS DELIBERATELY REFUSES TO ANSWER ────────────────────────────────
 *
 * 🚨 SILENCE IS A RESULT HERE, AND IT IS THE MOST IMPORTANT ONE. Three cases
 * get NO classification and therefore NO help line:
 *
 *   · a leaf that reaches NONE of the six — around forty commands build their
 *     document with a bare `console.log(JSON.stringify(x))` or hand it to
 *     `emitDocument` through a helper, and the shape is then whatever that
 *     expression evaluates to. Nothing syntactic knows;
 *   · a leaf that reaches MORE THAN ONE — the shape depends on a branch, so any
 *     single sentence about it is false on the other arm;
 *   · a leaf whose registration this scan cannot tie to a command PATH.
 *
 * Reporting those as "unclassified" rather than defaulting one of them is the
 * whole safety property. A default would be a claim, and a claim nobody
 * measured is exactly what this programme exists to remove.
 *
 * ── THE PARTS ───────────────────────────────────────────────────────────────
 *
 * This file is the scan's DOCUMENT and its public surface; the bodies live in
 * `json-shape/`, one concern per file. Each part's own header owns its argument,
 * so the reasoning sits on the code it constrains rather than here:
 *
 *   · `printers.ts`            the six terminals, what each emits, and the one
 *                              that outranks them;
 *   · `markers.ts`             the self-json markers and the error emitters;
 *   · `self-json.ts`           does this action write its own `--json` document;
 *   · `scanned-leaf.ts`        the classification this scan produces;
 *   · `enumerate.ts`           which files this scan reads, and why it keeps its
 *                              own walker rather than converging on a sibling's;
 *   · `calls.ts`               a call's dotted name, and every call in a body;
 *   · `module-index.ts`        the cross-module index's types and its seen-set;
 *   · `build-index.ts`         the driver that indexes every parsed file;
 *   · `index-declarations.ts`  every named function in a file, and its calls;
 *   · `index-imports.ts`       what a call written HERE can reach;
 *   · `index-reexports.ts`     what a call written ELSEWHERE reaches through
 *                              this module's name — the barrel hop;
 *   · `resolve-specifier.ts`   a relative specifier onto an indexed file;
 *   · `resolve-declaration.ts` which declaration a call written here reaches;
 *   · `reached-printers.ts`    the transitive walk to a terminal;
 *   · `action-body.ts`         finding the body a `.command()` registration runs;
 *   · `scan-json-shapes.ts`    the driver over a tree.
 *
 * The command PATH a registration sits at is resolved elsewhere, by
 * `json-shape.command-path.ts` — its header owns why the receiver rather than
 * the `.command()` literal is what gets walked back.
 *
 * 🚨 `action-body.ts` IS A FOURTH COMMANDER-TREE WALKER. Three others were
 * converged behind one helper; this one was not, and moving it here did not
 * converge it either — that is a separate decision from splitting this file,
 * and doing both at once would hide a behaviour change inside a refactor.
 *
 * ⚠️ THE EXPORT LIST BELOW IS EXACTLY WHAT THIS FILE EXPORTED BEFORE THE SPLIT,
 * AND DELIBERATELY NOT ONE NAME MORE. Re-exporting every part's helper because
 * the barrel can reach it would widen this module's public surface under cover
 * of a refactor — which is a behaviour change nothing in a green suite reports.
 * A part that needs a sibling's helper imports it directly.
 */

export { SHAPE_PRINTERS, type ShapePrinter } from "./json-shape/printers";
export { scanJsonShapes } from "./json-shape/scan-json-shapes";
export type { ScannedLeaf } from "./json-shape/scanned-leaf";
