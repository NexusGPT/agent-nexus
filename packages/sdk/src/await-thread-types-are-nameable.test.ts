import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import * as Root from "./index";
import * as PromptAssistant from "./resources/prompt-assistant";

/**
 * 🚨 SOME OF THE ASSERTIONS IN THIS FILE ARE TYPES, AND `vitest` CANNOT SEE
 * THEM. `pnpm --filter @agent-nexus/sdk typecheck` is the gate for those. The
 * runtime cases at the bottom are real checks in their own right and are
 * described where they sit.
 *
 * `awaitThread` is public — it is the long-poll a caller uses instead of its own
 * retry loop — and its parameter type, its return type and the progress object
 * inside that return were all unnameable from the package root. The method
 * worked the whole time; what was impossible was DECLARING a variable to hold
 * what it takes or what it hands back, which is the same shape that cost
 * `packages/cli` 15 `as any` casts when the types barrel had a hole. An import
 * that does not resolve is a compile error and nothing else, so no runtime test
 * could ever have noticed.
 *
 * ── WHAT CHANGED, AND WHY THE PINS BELOW ASSERT SOMETHING DIFFERENT NOW ─────
 *
 * The root's hand-maintained `./resources/prompt-assistant` type list is gone.
 * `index.ts` now reads `export type * from "./resources/prompt-assistant"`, so
 * PRESENCE of a type at the root holds BY CONSTRUCTION — pinning the names
 * individually can no longer fail for the reason it was written, because there
 * is no list to forget a name off.
 *
 * That does not make the pins vacuous, it narrows what they prove. They now
 * assert that the MODULE still declares each type and that the root publishes
 * the module's OWN declaration rather than a re-declaration sharing its
 * spelling. A general `export type *` keeps passing if the module itself loses
 * a name, which is the same reason `resource-exports-are-derived.test.ts` keeps
 * its eight named pins beside its general assertion.
 *
 * The half that CAN still drift is the VALUE block, because `export type *`
 * carries types only and the three values are still named by hand. That is the
 * surface {@link describe} "the prompt-assistant surface is derived" gates, in
 * both directions: the derived FORM is read out of `index.ts` as text, and every
 * value the module exports must be nameable at the root.
 */

/** Compile error unless `T` is exactly `never`. */
type AssertNever<T extends never> = T;

/** Compile error unless `T` is assignable to `U`. */
type AssertAssignableTo<T extends U, U> = T;

/**
 * `never` when `A` and `B` are mutually assignable, and otherwise the side that
 * does not fit — so the failure names a type rather than reporting a boolean.
 *
 * Under `export type *` the root cannot be missing a type the module declares,
 * so what each arm below reaches is the MODULE: `PromptAssistant.<name>` is a
 * hard compile error before this conditional is ever evaluated if the module
 * stops declaring that name. The conditional itself adds the second half — that
 * the root publishes the module's OWN declaration and not a re-declaration that
 * merely shares its spelling, which is what a hand-written `interface` of the
 * same name somewhere above would produce.
 */
type NotTheSameTypeAs<A, B> = [A] extends [B] ? ([B] extends [A] ? never : B) : A;

export type _AwaitThreadOptionsIsNameableAtTheRoot = AssertNever<
  NotTheSameTypeAs<Root.AwaitThreadOptions, PromptAssistant.AwaitThreadOptions>
>;

export type _AwaitThreadResultIsNameableAtTheRoot = AssertNever<
  NotTheSameTypeAs<Root.AwaitThreadResult, PromptAssistant.AwaitThreadResult>
>;

export type _PromptAssistantThreadProgressIsNameableAtTheRoot = AssertNever<
  NotTheSameTypeAs<
    Root.PromptAssistantThreadProgress,
    PromptAssistant.PromptAssistantThreadProgress
  >
>;

/**
 * The const, and this arm is why it is in the VALUE export block.
 *
 * `typeof` on it is a compile error in both directions that matter: if the root
 * stops exporting the name at all, and if the root exports it as a TYPE only —
 * which would satisfy nothing a caller needs and is exactly the mistake
 * `export type *` over the resources would have shipped. The annotation is
 * `number` rather than the literal `55` on purpose: the server's hold cap is
 * free to move, and coupling this file to its value would make an unrelated
 * change here read as a regression.
 */
export type _MaxWaitSecondsIsAValueAtTheRoot = AssertAssignableTo<
  typeof Root.PROMPT_ASSISTANT_MAX_WAIT_SECONDS,
  number
>;

describe("awaitThread's surface is nameable from the package root", () => {
  /**
   * The one thing a runtime check adds here, and its whole scope.
   *
   * Every assertion above is satisfied by a type-only export of the const, and
   * a type-only export ships a root where reading
   * `PROMPT_ASSISTANT_MAX_WAIT_SECONDS` to size a caller's own abort is a
   * runtime `undefined`. Sizing that abort is the point of exporting it, so the
   * value has to be real. Nothing else in this file can see that.
   */
  it("exposes PROMPT_ASSISTANT_MAX_WAIT_SECONDS as a real number, not only as a type", () => {
    expect(typeof Root.PROMPT_ASSISTANT_MAX_WAIT_SECONDS).toBe("number");
  });
});

/**
 * THE GATE on the FORM, which is the half no type assertion above can reach.
 *
 * Every arm above is satisfied by a hand-written list that happens to be
 * complete today. The defect this module had was never an incomplete list, it
 * was a list AT ALL — three names went missing invisibly because a human had to
 * remember to add them, and re-typing the list correctly once does not stop the
 * tenth name from being forgotten. So the derived form itself has to be the
 * thing that is pinned, and the only way to see a FORM is to read the source.
 *
 * `resources/resources-barrel-is-complete.test.ts` is the sibling that reads a
 * barrel as text for the same reason.
 */
describe("the prompt-assistant surface is derived", () => {
  const INDEX = path.join(__dirname, "index.ts");
  const MODULE_SPECIFIER = "./resources/prompt-assistant";

  function indexSource(): string {
    return fs.readFileSync(INDEX, "utf8");
  }

  /**
   * Controls. A source read that returned nothing, or a specifier that no longer
   * appears in the file, would satisfy a "no hand-written list" assertion by
   * having nothing to find — which is what a moved file, a renamed module or a
   * regex that stopped matching all look like.
   */
  it("reads a real index.ts that really re-exports this module", () => {
    const src = indexSource();
    expect(
      { read: src.length > 1000, mentionsModule: src.includes(MODULE_SPECIFIER) },
      "both must hold, or every assertion below is vacuous"
    ).toEqual({ read: true, mentionsModule: true });
  });

  it("derives the TYPE surface wholesale instead of restating it", () => {
    const src = indexSource();

    // The derived form must be present...
    expect(src).toContain(`export type * from "${MODULE_SPECIFIER}";`);

    // ...and no hand-written type list may name this module. This is the
    // assertion that reds if somebody converts it back.
    const handWrittenTypeLists = [
      ...src.matchAll(/export\s+type\s*\{([^}]*)\}\s*from\s*"\.\/resources\/prompt-assistant"/g)
    ].map((m) => m[1].trim());

    expect(
      handWrittenTypeLists,
      "the prompt-assistant type surface is derived with `export type *`. A named " +
        "list here re-creates the drift this gate exists for: three types were " +
        "missing from the root for as long as the list was maintained by hand."
    ).toEqual([]);
  });

  it("names every VALUE the module exports, because `export type *` carries none of them", () => {
    // The one surface that can still drift, so it is checked by DERIVATION
    // rather than against a list written here: the module is the population.
    const moduleValues = Object.keys(PromptAssistant);
    const missingFromRoot = moduleValues.filter(
      (name) => (Root as Record<string, unknown>)[name] === undefined
    );

    expect(
      moduleValues.length,
      "no values read from the module — the check would be vacuous"
    ).toBeGreaterThan(0);
    expect(
      missingFromRoot,
      "each of these is exported by ./resources/prompt-assistant and unreachable from " +
        "the package root. `export type *` carries types only, so a value has to be " +
        "named in the value block beside it (or, for a resource class, reach the root " +
        "through the ./resources barrel)."
    ).toEqual([]);
  });
});
