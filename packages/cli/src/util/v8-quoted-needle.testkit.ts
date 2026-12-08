/**
 * THE PART OF A PLANTED SECRET THAT V8 ITSELF WOULD LEAK — the needle every
 * "the secret was not printed" arm has to search for.
 *
 * `JSON.parse` on a document whose bad token is the secret reports
 * `Unexpected token 'S', ..."botToken":SENTINEL-b"... is not valid JSON` (node
 * 24.9.0, the `.nvmrc` version). It quotes a SHORT WINDOW around the error, not
 * the document, so the full secret never appears in it. An arm asserting the
 * FULL secret is absent therefore passes over a real leak — `err.message`
 * forwarded to the operator carries the secret's first characters, and no full
 * secret at all. The needle has to be what V8 actually emits.
 *
 * 🔴 DERIVED, NEVER SPELLED. The window's width is V8's to change, so the needle
 * is read off V8's own message at run time: the longest prefix of `secret` that
 * message contains. A spelled prefix ("SENTINEL") would quietly stop matching,
 * or start over-matching, the day the window moves.
 *
 * Each caller pairs it with a CONTROL that the needle is at least
 * {@link MIN_V8_NEEDLE} characters. Shorter, and it no longer identifies the
 * secret; empty, and every `not.toContain` reds, because every string contains
 * the empty string — so a V8 that stopped quoting fails loudly in both places.
 */
export const MIN_V8_NEEDLE = 6;

/**
 * The longest prefix of `secret` that V8's own parse error for `document`
 * quotes. `document` must place `secret` as the bare token V8 trips on, so its
 * head is what the window shows.
 */
export function v8QuotedNeedle(secret: string, document: string): string {
  let message = "";
  try {
    JSON.parse(document);
  } catch (err) {
    message = err instanceof Error ? err.message : "";
  }
  let length = 0;
  while (length < secret.length && message.includes(secret.slice(0, length + 1))) length += 1;
  return secret.slice(0, length);
}
