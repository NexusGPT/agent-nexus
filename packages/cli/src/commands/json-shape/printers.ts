/**
 * The six terminals this scan classifies a leaf by, and the one that outranks
 * the rest.
 *
 * ── THE SIX SHAPES ARE SIX FUNCTIONS, SO A CLASSIFICATION IS A DEFINITION ────
 *
 * What makes "which shape does this leaf print" mechanical rather than a matter
 * of opinion is that every one of those shapes is produced by exactly ONE
 * function in the `output-*` family behind `output.ts`, and each of those
 * functions has a single `if (isJsonMode())` branch:
 *
 *   printRecord(data, fields)   -> emitDocument(data)          the object, flat
 *   printList(data, meta, cols) -> emitDocument({ data, meta })
 *   printTable(rows, cols)      -> emitDocument(rows)          a bare array
 *   printSuccess(message, data) -> emitDocument({ success: true, message, …data })
 *   printDryRun(message, data)  -> emitDocument({ dryRun: true, message, …data })
 *   printEnvelope(env, render)  -> emitDocument(env)           the response itself
 *
 * So the question is the same as "which of those six does this leaf's action
 * reach", and it is answered by reading the code rather than by running it.
 * `json-shape-help.ts` owns why a caller needs the answer at all — `--json` is
 * not uniformly wrapped, and the cost of guessing is a silent `null`.
 */

/** The six, and nothing else. Each is a terminal in the walk below. */
export const SHAPE_PRINTERS = [
  "printRecord",
  "printList",
  "printTable",
  "printSuccess",
  "printDryRun",
  "printEnvelope"
] as const;

/**
 * `printEnvelope` OUTRANKS whatever printer runs inside its callback.
 *
 * 🚨 WITHOUT THIS RULE, ADOPTING THE PRINTER THAT FIXES A COMMAND'S SHAPE
 * DELETES THAT COMMAND'S SHAPE LINE. `printEnvelope(result, () =>
 * printTable(rows, cols))` reaches two of the six, and two is refused as
 * `branches` — so `folder list` would have gone from a WRONG line ("a bare
 * array") to NO line, and the help would have got quieter for a command that
 * had just been made answerable.
 *
 * It is a definition rather than a tie-break. `printEnvelope` owns the only
 * `if (isJsonMode())` branch on the path and never calls its callback under
 * `--json`, so a printer inside that callback is human-channel BY
 * CONSTRUCTION. There is no branch for the two to disagree about: the document
 * is the envelope, always.
 */
export const DOMINANT_PRINTER = "printEnvelope";

export type ShapePrinter = (typeof SHAPE_PRINTERS)[number];

export const PRINTER_SET: ReadonlySet<string> = new Set(SHAPE_PRINTERS);
