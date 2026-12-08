/**
 * THE VOCABULARY OF ONE RESIDUE ROW. Types only, and this file imports nothing.
 *
 * Split out of `id-graph.model.ts` and `id-graph.residue.ts` so the shapes the
 * graph builds and the table of params it cannot resolve can each name a residue
 * reason without one of them carrying the other's vocabulary.
 */

/**
 * WHY a param has no producer leaf. The kinds are not interchangeable — each
 * implies a different remedy, which is the point of separating them rather than
 * counting one "unresolved" total.
 */
export type ResidueReason =
  /** The param is a closed enum, not an id. `:provider`, `:resourceType`. The remedy is `.choices()`, never a list call. */
  | "enum-not-an-id"
  /** The param is a key from OUTSIDE Nexus. `:externalUserId`. No list route can produce one; a fixture must. */
  | "external-key"
  /** The value lives in another leaf's RESPONSE BODY, not in a collection route. `:nodeId` comes from `execution get`. */
  | "payload-field"
  /**
   * A collection route exists but no leaf is CONTRACT-BOUND to it, so its method
   * cannot be proven. This one is a coverage gap that closes itself: land the
   * `bindCommand` call and the param resolves with no edit here.
   */
  | "producer-unbound"
  /**
   * The producer exists and is bound, but its own route carries a `:param`, so
   * it cannot be called with no arguments the way the runner calls producers.
   * Reaching this param needs MULTI-HOP threading - run the parent producer,
   * thread its id into the nested list, then read the child id out of that.
   *
   * Kept as a residue rather than built, because a chain is only honest if every
   * hop reports its own outcome: a leaf skipped at hop 2 must not be reported
   * the same way as one skipped at hop 1, and that is a reporting change, not a
   * loop. It is the single largest thing this graph does not yet do.
   */
  | "producer-needs-its-own-id"
  /**
   * The producer exists and is bound, but where its `--json` document keeps its
   * rows cannot be derived — `id-graph.list-shape.ts` says why. Reading it anyway
   * with a guessed shape is how a producer holding rows gets reported as having
   * none, so the leaf stays out of the executable set and the undeclared residue
   * reds the gate by name instead.
   */
  | "producer-list-unreadable";

/** One declared param no derivation rule can resolve. The table is `id-graph.residue.ts`. */
export interface ResidueEntry {
  /** The leaf whose param cannot be produced. */
  readonly leaf: string;
  /** The `:param` name as it appears in the route. */
  readonly param: string;
  readonly reason: ResidueReason;
  /** Prose a reader can act on. Never "TODO", never "unsupported". */
  readonly because: string;
}
