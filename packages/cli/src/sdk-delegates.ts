/**
 * How a hand-written SDK resource names the generated `client.v1` class it delegates to,
 * and how a method's body calls through it. One copy, read by the text scans in
 * `./sdk-resource-scan.ts` and by the route and delegation readers under `test/unit/`,
 * so no two of them can disagree about what counts as a delegated call.
 *
 * Only specs reach this. `src/index.ts` never imports it.
 */

const DELEGATE_FIELD = /\b(v1[A-Za-z0-9]*)\s*=\s*new\s+(V1[A-Za-z][A-Za-z0-9]*)\s*\(/g;
const DELEGATE_HELPER = /\b(v1[A-Za-z0-9]*)\s*\([^)]*\)\s*:\s*(V1[A-Za-z][A-Za-z0-9]*)\s*\{/g;

/**
 * A resource's generated-client delegates: `v1` or `v1<Suffix>` → the `V1<Name>` class
 * it reaches. Two spellings, because a delegate is either bound once or bound per call:
 *
 * - a FIELD, `private readonly v1 = new V1Workflows(this.http)`, for a route the org
 *   key authenticates;
 * - a HELPER, `private v1As(auth: ChatStreamAuth): V1Chat { … }`, for a route whose
 *   credential arrives with each call — the chat visitor routes take a chat-session
 *   token per conversation, so no instance bound at construction can carry it.
 *
 * The `v1` prefix is the convention that marks a delegate; any other member is not one.
 */
export function readDelegateFields(source: string): ReadonlyMap<string, string> {
  const fields = new Map<string, string>();
  for (const pattern of [DELEGATE_FIELD, DELEGATE_HELPER]) {
    for (const [, field, cls] of source.matchAll(pattern)) {
      if (field !== undefined && cls !== undefined) fields.set(field, cls);
    }
  }
  return fields;
}

/**
 * A call through a delegate {@link readDelegateFields} read: `this.<field>.<method>(` for
 * a field, `this.<helper>(…).<method>(` for a helper. Group 1 is the delegate, group 2
 * the generated method. Pass `field` and `method` to match one pair; omit them to find
 * any delegated call.
 */
export function delegateCallPattern(
  field = "v1[A-Za-z0-9]*",
  method = "[a-z][A-Za-z0-9]*"
): RegExp {
  return new RegExp(`this\\.(${field})(?:\\([^)]*\\))?\\.(${method})\\s*\\(`);
}
