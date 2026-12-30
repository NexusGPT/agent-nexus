/**
 * THE FIELD-SET ASSERTION VOCABULARY every wire drift gate in this package is
 * written in. The `kind`-discriminated-union half is
 * `wire-conformance.union.types.ts`, which imports these three operators and
 * carries the same import-free constraint.
 *
 * The CLI publishes standalone, so every shape it declares for a response is a
 * HAND COPY of a contract that lives somewhere else. A hand copy is safe only
 * while something FAILS when it stops matching, and these operators are that
 * something: each is a type that resolves to `true` when two shapes agree and to
 * a descriptive TUPLE when they do not, so `pnpm typecheck` prints the offending
 * field names rather than `'false' is not assignable to 'true'`. There is no
 * runtime behaviour here; the module exists to be compiled. One copy, so no two
 * gates can come to mean different things by "agrees".
 *
 * 🔴 THIS MODULE IMPORTS NOTHING, AND THAT IS A CONSTRAINT RATHER THAN AN
 * ACCIDENT. A gate must be able to take these operators without dragging any
 * other gate's shapes — or `@nexusgpt/types` — into its own compilation. One gate
 * outside this file holds half of it: this module may not be named
 * `*.conformance.ts`, because `wire-types-bundle.test.ts` REQUIRES that suffix to
 * import `@nexusgpt/types`. Nothing refuses an import here under its current name:
 * esbuild elides a types-only module, so `published-inputs.json` lists it inert and
 * the mirror's stripped-import audit (`classifyStrippedImports` in
 * `scripts/no-install/config/lib/mirror-manifests.mjs`) does not read it. Import-free is a
 * discipline this comment carries, not a gate — keep every declaration generic.
 */

/**
 * A contract type as it arrives over the wire. `z.infer` describes the value
 * AFTER parsing; the CLI never runs the schema — it reads the raw JSON body — so
 * two parse-time differences are normalised here rather than declared as drift.
 * A `z.coerce.date()` is a `Date` after parsing and an ISO string on the wire,
 * so `Date → string`; without it every timestamp would report a false failure.
 * A BRANDED string (an enum value the contract does not list) is kept as itself:
 * mapped like the object its brand is, it would read as a record of methods.
 */
export type Wire<T> = T extends Date
  ? string
  : T extends string
    ? T
    : T extends readonly (infer U)[]
      ? Wire<U>[]
      : T extends object
        ? { [K in keyof T]: Wire<T[K]> }
        : T;

/** Wire fields the CLI type does not declare. Not used directly — {@link OmitsExactly} is. */
export type Omitted<Cli, W> = Exclude<keyof W, keyof Cli>;

/**
 * A CLI field with no counterpart on the wire — ALWAYS a defect, never a
 * deliberate choice: the CLI cannot receive a key the server does not send, so
 * anything here is a field that was renamed or removed upstream and is now read
 * as `undefined` at runtime.
 */
export type NoInventedFields<Label extends string, Cli, W> = [Exclude<keyof Cli, keyof W>] extends [
  never
]
  ? true
  : [Label, "declares a field the wire contract does not have:", Exclude<keyof Cli, keyof W>];

/**
 * The CLI omits EXACTLY the wire fields named in `Declared`, no more and no
 * fewer. Both directions matter. A NEW wire field the CLI ignores fails until
 * someone mirrors it or writes its name here with a reason — which is the whole
 * point, because ignoring a field is a decision and a decision should be
 * visible. A declared omission that no longer exists fails too, so this list
 * cannot rot into a set of names nobody can explain.
 */
export type OmitsExactly<Label extends string, Cli, W, Declared> = [
  Exclude<Omitted<Cli, W>, Declared>
] extends [never]
  ? [Exclude<Declared, Omitted<Cli, W>>] extends [never]
    ? true
    : [Label, "declares an omission that is not missing:", Exclude<Declared, Omitted<Cli, W>>]
  : [Label, "silently omits a wire field:", Exclude<Omitted<Cli, W>, Declared>];

/**
 * Every field the two DO share carries a type the wire value satisfies.
 * Assignability rather than equality, and in that direction on purpose: the CLI
 * may hold a field more LOOSELY than the contract does (`status: string` for a
 * server enum is a deliberate, harmless widening, and it keeps a published
 * binary from rejecting a value a newer backend adds). It may never hold one
 * more tightly — that is the shape that reads a real response as the wrong type,
 * and it is exactly how `builder` went wrong.
 */
export type SharedFieldsMatch<Label extends string, Cli, W> =
  Pick<W, Extract<keyof Cli, keyof W>> extends Pick<Cli, Extract<keyof Cli, keyof W>>
    ? true
    : [Label, "narrows or mistypes a field it shares with the wire contract"];

/**
 * The three assertions every mirrored shape gets. `Declared` omissions default
 * to none. `readonly`, because {@link AGREES} is an `as const` tuple and a readonly tuple
 * is not assignable to a mutable one — without this every assertion fails for a
 * reason that has nothing to do with the shapes it is checking.
 */
export type Mirrors<Label extends string, Cli, W, Declared = never> = readonly [
  NoInventedFields<Label, Cli, W>,
  OmitsExactly<Label, Cli, W, Declared>,
  SharedFieldsMatch<Label, Cli, W>
];

/** Satisfied by a `Mirrors<…>` tuple only when all three of its members are `true`. */
export const AGREES = [true, true, true] as const;
