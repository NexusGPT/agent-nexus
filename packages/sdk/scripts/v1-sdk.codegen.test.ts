import { existsSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";
import { z } from "zod";

import { renderV1Files, V1_GENERATED_FILES } from "./v1-codegen/render-all";
import { type ZodLike, ZodTypeRenderer } from "./v1-codegen/zod-to-ts";

/**
 * THE DRIFT GATE for the generated v1 client.
 *
 * Every generated file must equal, byte for byte, what the generator renders from
 * the contract on disk NOW. So a contract change that is not regenerated is red
 * here before review — the failure that `V1_ROUTES_WITHOUT_AN_SDK_METHOD` used to
 * catch one route at a time, caught for every route at once.
 *
 * The comparison calls the SAME function the writer calls (`renderV1Files`), so
 * the gate and `pnpm --filter @agent-nexus/sdk run gen:v1` cannot disagree about
 * what "regenerated" means. The generated files are in `.prettierignore` for the
 * reason `response-contract.generated.ts` is: a formatter rewriting them on commit
 * would put them out of step with their generator for ever.
 *
 * What this gate does NOT prove is that the rendered TYPES are right. That is
 * `v1-sdk-types-equal-the-contract.generated.ts`, checked by `tsc`, and the
 * renderer arms at the bottom of this file, checked here.
 */

/** Zod v4 schemas satisfy `ZodLike` structurally; this keeps the arms below cast-free. */
function render(side: "input" | "output", schema: ZodLike): string {
  return new ZodTypeRenderer(side, "R").render(schema).text;
}

describe("the generated v1 client", () => {
  it("is regenerated from the contract on disk — byte for byte", async () => {
    const rendered = await renderV1Files();
    const paths = Object.keys(rendered);
    // Control: a renderer that produced nothing would compare zero files and pass.
    expect(paths.sort()).toEqual(Object.values(V1_GENERATED_FILES).sort());

    const stale = paths.filter(
      (file) => !existsSync(file) || readFileSync(file, "utf8") !== rendered[file]
    );
    expect(
      stale,
      "STALE generated v1 client — run: pnpm --filter @agent-nexus/sdk run gen:v1"
    ).toEqual([]);
  });

  it("read a real contract, so the comparison above is not vacuous", async () => {
    const rendered = await renderV1Files();
    const resources = rendered[V1_GENERATED_FILES.resources];
    // Floors, not counts: the contract grows. A walk that reached nothing fails.
    expect(resources.match(/^ {2}async /gm)?.length ?? 0).toBeGreaterThan(400);
    expect(resources).toContain('this.http.request<T.AssetGetResponse>("GET", `/assets/');
  });
});

/**
 * The renderer's clauses, one arm per clause, each against a schema small enough
 * that the expected text can be written by hand. Each mirrors one rule of zod's
 * own inference; the oracle file proves the same rules over the whole contract,
 * but only `tsc` reads it, and a vitest run should be able to name the clause
 * that broke.
 */
describe("zod → TypeScript rendering", () => {
  it("marks a key optional by the field's own optin/optout, and keeps `| undefined`", () => {
    const s = z.object({ a: z.string(), b: z.string().optional() });
    expect(render("output", s)).toBe("{\n  a: string;\n  b?: string | undefined;\n}");
  });

  it("makes a defaulted key required on output and optional on input", () => {
    const s = z.object({ n: z.number().default(1) });
    expect(render("output", s)).toBe("{\n  n: number;\n}");
    expect(render("input", s)).toBe("{\n  n?: number | undefined;\n}");
  });

  it("renders a Date as string on the received side and Date on the sent side", () => {
    const s = z.date();
    expect(render("output", s)).toBe("string");
    expect(render("input", s)).toBe("Date");
  });

  it("renders enums, literals and nullables as unions", () => {
    const nullableEnum = z.enum(["A", "B"]).nullable();
    const literal = z.literal(true);
    expect(render("output", nullableEnum)).toBe('"A" | "B" | null');
    expect(render("output", literal)).toBe("true");
  });

  it("gives a loose object an index signature and a strict empty one Record<string, never>", () => {
    const loose = z.object({ a: z.string() }).loose();
    const strictEmpty = z.strictObject({});
    expect(render("output", loose)).toBe("{\n  a: string;\n  [key: string]: unknown;\n}");
    expect(render("output", strictEmpty)).toBe("Record<string, never>");
  });

  it("flattens an intersection of objects on the received side only", () => {
    const s = z.intersection(z.object({ a: z.string() }), z.object({ b: z.number() }));
    expect(render("output", s)).toBe("{\n  a: string;\n  b: number;\n}");
    expect(render("input", s)).toBe("{\n  a: string;\n} & {\n  b: number;\n}");
  });

  it("narrows a coerced or preprocessed REQUEST field to its parsed type, and says so", () => {
    const s = z.object({
      page: z.coerce.number(),
      flag: z.preprocess((v) => v === "true", z.boolean())
    });
    const { text, report } = new ZodTypeRenderer("input", "R").render(s);
    expect(text).toBe("{\n  page: number;\n  flag: boolean;\n}");
    expect(report.narrowed.map((n) => n.at)).toEqual(["$.page", "$.flag"]);
    expect(report.opaque).toEqual([]);
  });

  it("reports what it cannot derive instead of guessing", () => {
    const report = new ZodTypeRenderer("output", "R").render(z.object({ x: z.custom<string>() }));
    expect(report.text).toBe("{\n  x: unknown;\n}");
    expect(report.report.opaque).toEqual([
      { at: "$.x", why: "z.custom<T>() carries T only at compile time" }
    ]);
  });
});
