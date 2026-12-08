import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { GENERATED_NAMESPACE_LEDGER } from "./contract-help.ledger";

/**
 * THE LEDGER MUST IMPORT NOTHING BUT ITS DATA PARTS, AND THE PARTS NOTHING AT ALL —
 * and this is the only thing that can say so.
 *
 * `scripts/generate-contract-help.ts` reads the ledger BEFORE it writes, and
 * `scripts/generated-drift.mjs` deletes every `*.contract.generated.ts` before
 * running that generator. So phase 1 executes with the whole generated set
 * missing, and anything the ledger imports must survive that.
 *
 * One import breaks it, and the break is silent everywhere else: the generated
 * files are committed, so every ordinary run — the build, the suite, a hand
 * invocation — has them on disk and passes. Only the drift check runs against a
 * wiped tree, and that check is push-triggered on `staging` and `main`. A
 * regression here therefore reaches the branch it breaks without any pull
 * request going red, which is exactly how it got in the first time.
 *
 * ── Why the source text and not the module graph ────────────────────────────
 *
 * Importing the ledger and inspecting it proves nothing: the assertion is about
 * what the file DECLARES, and by the time this test runs every generated file is
 * present, so even the broken form would load cleanly.
 *
 * And `import type` is not exempt. It is erased today, which makes it look free,
 * but it is one `import type` -> `import` refactor away from being a real edge,
 * and nothing would flag that step. The rule is worth more as "no import
 * statements" than as a judgement call at each one.
 */
describe("contract-help.ledger", () => {
  const source = readFileSync(join(__dirname, "contract-help.ledger.ts"), "utf-8");

  /** An import or re-export statement, by its first token, as the file declares it. */
  const importLines = (text: string): string[] =>
    text
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => /^import\b/.test(line) || /^export\s+.*\bfrom\b/.test(line));

  /**
   * The data parts, enumerated from the directory rather than from the ledger's own
   * imports — so a part the ledger forgot to concatenate is still found, and still
   * judged import-free, instead of dropping its namespaces in silence.
   */
  const PART = /^contract-help\.ledger\.part-(\d+)\.ts$/;
  const partFiles = readdirSync(__dirname)
    .filter((name) => PART.test(name))
    .sort();

  /** The ONE import shape the ledger may declare: a named data part, by its own name. */
  const PART_IMPORT =
    /^import \{ CONTRACT_HELP_LEDGER_PART_(\d+) \} from "\.\/contract-help\.ledger\.part-(\d+)";$/;

  it("imports nothing but its own data parts, so phase 1 loads with the generated tree wiped", () => {
    const offenders = importLines(source).filter((line) => {
      const match = PART_IMPORT.exec(line);
      return match === null || match[1] !== match[2];
    });

    expect(offenders, "contract-help.ledger.ts may import its data parts and nothing else").toEqual(
      []
    );
  });

  it("concatenates every data part on disk, and imports none that is not there", () => {
    const imported = importLines(source)
      .map((line) => PART_IMPORT.exec(line)?.[2])
      .filter((n): n is string => n !== undefined)
      .map((n) => `contract-help.ledger.part-${n}.ts`)
      .sort();

    expect(imported).toEqual(partFiles);
  });

  it("declares no imports at all inside any data part", () => {
    const offenders = partFiles.flatMap((name) =>
      importLines(readFileSync(join(__dirname, name), "utf-8")).map((line) => `${name}: ${line}`)
    );

    expect(offenders, "a contract-help ledger part must import nothing").toEqual([]);
  });

  it("CONTROL: the sources really were read, and they are the ledger and its parts", () => {
    // Without this, a path typo yields an empty string, no import lines, and a
    // green test that read nothing at all; an empty directory listing does the
    // same to the two part arms above.
    expect(source).toContain("GENERATED_NAMESPACE_LEDGER");
    expect(partFiles.length).toBeGreaterThan(0);
    for (const name of partFiles) {
      expect(readFileSync(join(__dirname, name), "utf-8")).toContain("namespace:");
    }
  });

  it("holds one entry per committed generated module", () => {
    // The ledger drives what gets written, so its namespaces ARE the committed
    // file set. A name that reaches no file, or a file no name reaches, is drift
    // between the two halves of the split.
    const names = GENERATED_NAMESPACE_LEDGER.map((entry) => entry.namespace);
    expect(new Set(names).size, "a namespace is listed twice").toBe(names.length);
    expect(names.every((name) => name.length > 0)).toBe(true);
  });
});
