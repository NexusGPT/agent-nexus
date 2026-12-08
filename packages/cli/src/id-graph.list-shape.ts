import type { ListShape } from "./id-graph.model";
import { JSON_SHAPES } from "./json-shape.generated";

/**
 * WHERE ONE PRODUCER'S `--json` DOCUMENT KEEPS ITS ROWS — DERIVED, NEVER LISTED.
 *
 * The id-thread sweep calls a producer with `--json` and threads an id out of the
 * rows it prints. It used to read only a bare array or `{ data: [...] }`, so every
 * producer printing the route's own document — `{ reports }`, `{ servers }`,
 * `{ items, total }`, `{ tracks, total, hasMore, nextCursor }` — read as ZERO
 * rows, and every leaf it feeds was reported `SKIPPED_NO_ID` against a list that
 * was not empty. That is the substitution the sweep exists to refuse, and no spec
 * saw it, because the fake answered every producer `{ data: [...] }`.
 *
 * Two inputs, both generated from something other than this file:
 *
 *   1. `JSON_SHAPES`, generated from the PRINTER each command's action reaches.
 *      `list` is `printList` → `{ data, meta }`; `array` is a bare array. Those
 *      two are the CLI's own wrapping, whatever the route returned —
 *      `collection list`'s route answers `{ items }` and the command prints a
 *      bare array, so the printer decides and the route does not.
 *   2. For `envelope` — `printEnvelope(result)`, the route's own document — the
 *      `responseListKey` of the descriptor the leaf is bound to: the ONE
 *      array-valued key of its `Response`, written into
 *      `<namespace>.contract.generated.ts` by `gen:contract-help`
 *      (`scripts/response-list-key.ts`).
 *
 * 🚨 ANYTHING ELSE IS A REFUSAL WITH A REASON, NEVER A GUESS. A shape this cannot
 * derive becomes a `producer-list-unreadable` residue in `id-graph.producer.ts`,
 * which `id-graph.test.ts` reds by name until somebody makes it derivable. A
 * default here would rebuild the defect this file exists to remove.
 */
export type ListShapeVerdict =
  | { readonly ok: true; readonly shape: ListShape }
  | { readonly ok: false; readonly why: string };

/**
 * The list shape of one producer leaf.
 *
 * @param path the leaf path, e.g. `analytics report list`
 * @param responseListKey its bound descriptor's `responseListKey`, if any
 */
export function listShapeOf(path: string, responseListKey: string | undefined): ListShapeVerdict {
  const printed = (JSON_SHAPES as Readonly<Record<string, string>>)[path];

  if (printed === "list") return { ok: true, shape: { kind: "data" } };
  if (printed === "array") return { ok: true, shape: { kind: "bare-array" } };
  if (printed !== "envelope") {
    return {
      ok: false,
      why: `\`${path}\` has no list-printing --json shape (json-shape says ${String(printed)})`
    };
  }
  if (responseListKey === undefined) {
    return {
      ok: false,
      why:
        `\`${path}\` prints the route's own document, and its binding names no single ` +
        `array-valued Response key — unbound, or a Response holding zero or several lists`
    };
  }
  return { ok: true, shape: { kind: "key", key: responseListKey } };
}
