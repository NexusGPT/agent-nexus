/**
 * `--credential <key=value>` pairs, read into the `credentials` map
 * `POST /api-key-connections` takes.
 *
 * The VALUE is kept byte for byte — never trimmed. It is a token the provider
 * checks, and a token that only works after this process quietly edited it is
 * a token the operator cannot reproduce anywhere else. Only the KEY is trimmed,
 * because a key is a field name and the server reads it as one.
 *
 * It returns the reason rather than throwing, as `util/json-object-flag.ts`
 * does: the caller owns the refusal, its exit code and its hint.
 */

/** The parsed map, or the sentence explaining which pair is malformed. */
export type CredentialPairs =
  | { readonly credentials: Record<string, string> }
  | { readonly reason: string };

/**
 * @param pairs - Every `--credential` value, in the order typed.
 * @returns `{ credentials }` — `{}` when none was passed — or `{ reason }`.
 *   A key repeated later wins, the way a repeated flag does everywhere else.
 */
export function parseCredentialPairs(pairs: readonly string[]): CredentialPairs {
  const credentials: Record<string, string> = {};
  for (const pair of pairs) {
    const eq = pair.indexOf("=");
    const key = eq === -1 ? "" : pair.slice(0, eq).trim();
    if (key === "") {
      // The pair itself is never echoed: everything after the `=` is a secret.
      return {
        reason: "Every --credential takes key=value with a non-empty key, e.g. botToken=<token>."
      };
    }
    credentials[key] = pair.slice(eq + 1);
  }
  return { credentials };
}
