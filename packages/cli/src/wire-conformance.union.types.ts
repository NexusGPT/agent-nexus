import type { NoInventedFields, OmitsExactly, SharedFieldsMatch } from "./wire-conformance.types";

/**
 * THE ASSERTION VOCABULARY FOR A `kind`-DISCRIMINATED UNION, which the field-set
 * operators in `wire-conformance.types.ts` cannot express.
 *
 * `keyof` a union is only the keys EVERY arm shares, so comparing two unions
 * whole asserts almost nothing while looking thorough. A union is therefore
 * compared arm by arm, and the arms are what these operators are for. Same
 * contract as the field-set half: each resolves to `true` when two shapes agree
 * and to a descriptive TUPLE when they do not, so `pnpm typecheck` prints the
 * offending field names.
 *
 * 🔴 THE IMPORT-FREE CONSTRAINT ON `wire-conformance.types.ts` REACHES HERE TOO,
 * ONE NAME SHORT OF TOTAL. This module is not named `*.conformance.ts` either, so
 * `isShippedSourceFile` in `scripts/_lib/mirror-manifests.mjs` classifies it as
 * SHIPPED and audits which STRIPPED devDependencies it names — `@nexus/types`
 * above all. The sibling import below is a relative path and no package at all,
 * so it is invisible to that audit; a package import here is not. Keep every
 * declaration generic, and import nothing but this package's own operators.
 */

/**
 * An arm is INHABITED. `Extract<U, {kind: "x"}>` is silently `never` when the
 * union does not carry that arm, and a `never` on both sides satisfies every
 * structural assertion — so a missing arm would read as a perfect match. That
 * trap is not hypothetical: it made an earlier version of the Vibe gate compare
 * nothing at all.
 */
type Inhabited<Label extends string, T> = [T] extends [never]
  ? [Label, "resolves to never — the arm does not exist on one side"]
  : true;

/** One arm of a `kind`-discriminated union. */
type Arm<U, K extends string> = Extract<U, { kind: K }>;

/**
 * The five assertions a DISCRIMINATED UNION's arm gets, keyed on `kind`.
 * The field-set operators above would compare a union's common keys and prove
 * almost nothing, so a union is compared arm by arm instead — and every arm is
 * asserted inhabited first, for the reason {@link Inhabited} gives.
 */
export type ArmsAgree<Label extends string, Cli, W, K extends string> = readonly [
  Inhabited<Label, Arm<Cli, K>>,
  Inhabited<Label, Arm<W, K>>,
  NoInventedFields<Label, Arm<Cli, K>, Arm<W, K>>,
  OmitsExactly<Label, Arm<Cli, K>, Arm<W, K>, never>,
  SharedFieldsMatch<Label, Arm<Cli, K>, Arm<W, K>>
];

/** Satisfied by an `ArmsAgree<…>` tuple only when all five members are `true`. */
export const ARMS_AGREE = [true, true, true, true, true] as const;

/**
 * The union carries no arm the CLI has not modelled. The per-arm assertions
 * cannot see a NEW `kind` — they only compare the arms they name — so this is
 * the one that fails when the backend grows a variant.
 */
export type NoUnmodelledArm<
  Label extends string,
  Cli extends { kind: string },
  W extends { kind: string }
> = [Exclude<W["kind"], Cli["kind"]>] extends [never]
  ? true
  : [
      Label,
      "the wire union carries a kind the CLI does not model:",
      Exclude<W["kind"], Cli["kind"]>
    ];
