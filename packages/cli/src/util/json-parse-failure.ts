/**
 * THE ONE SENTENCE a JSON flag's parse failure prints — and it never contains
 * the document.
 *
 * `--body`, `--data` and `--input` carry credentials on several commands
 * (`channel connect-api-key`, `credential connect`, `custom-model create`,
 * `vault set`), and their help tells the operator to pipe the token in on
 * stdin. A failure that quoted the document — as all three resolvers did, up to
 * 120 characters — wrote that token to stderr, a CI log, or whatever captures
 * the error on the one occasion the operator mistyped a brace. A command-local
 * redaction protects only the commands that remember to add one, so the cure
 * is here, where every resolver builds its message.
 *
 * 🔴 V8's OWN MESSAGE IS NOT SAFE TO PASS THROUGH EITHER. `JSON.parse` reports
 * some failures as `Unexpected token 'S', "{"a": SENTINEL…" is not valid JSON`,
 * quoting the input itself. So nothing of `err.message` is forwarded except the
 * line and column numbers read out of it — integers, which cannot carry a
 * secret.
 */

/** The text a refusal shows for an empty document. Matched by the help-truth scanner. */
export const EMPTY_JSON_DOCUMENT = "the document is empty.";

/**
 * The `line L column C` V8 reported for a `JSON.parse` failure, or `""` when
 * its message carries none. The only part of `err.message` safe to show: the
 * rest can quote the document. Every caller that reports a parse failure of
 * operator-held JSON reads the error through here rather than forwarding it.
 */
export function jsonParsePosition(error: unknown): string {
  const detail = error instanceof Error ? error.message : "";
  const at = /\(line (\d+) column (\d+)\)/.exec(detail);
  return at === null ? "" : `line ${at[1]} column ${at[2]}`;
}

/**
 * Describe why `text` did not parse, by position and size only.
 *
 * @param flag - The flag the document came in on, as the operator typed it.
 * @param text - The document that failed. Read for its length and nothing else.
 * @param error - What `JSON.parse` threw. Only its line/column numbers are read.
 */
export function jsonParseFailure(flag: string, text: string, error: unknown): string {
  if (text.trim() === "") return `Invalid JSON in ${flag}: ${EMPTY_JSON_DOCUMENT}`;
  const position = jsonParsePosition(error);
  const where = position === "" ? "" : `, at ${position}`;
  return (
    `Invalid JSON in ${flag}: ${text.length} characters${where}. ` +
    "The content is not shown, because it may hold a secret."
  );
}
