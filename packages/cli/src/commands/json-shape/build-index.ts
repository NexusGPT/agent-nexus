import ts from "typescript";

import { indexDeclarations } from "./index-declarations";
import { indexImports } from "./index-imports";
import { indexReexports } from "./index-reexports";
import type { ModuleIndex, SourceIndex } from "./module-index";

/**
 * THE DRIVER: index every parsed file, one concern at a time.
 *
 * The three readings are three files because they answer three different
 * questions about one module, and `module-index.ts` argues at length that
 * merging any two of them would invent edges — what a file DECLARES
 * (`index-declarations.ts`), what a call written HERE can reach
 * (`index-imports.ts`), and what a call written ELSEWHERE reaches through this
 * module's name (`index-reexports.ts`). `resolve-specifier.ts` is the specifier
 * resolution the latter two share.
 *
 * ⚠️ NOTHING IS RE-EXPORTED FROM HERE, AND `buildIndex` IS THE ONLY NAME THIS
 * FILE EXPORTED BEFORE THE SPLIT. The four parts are imported directly by
 * whoever needs them, which is this file and the specs — widening the surface
 * under cover of a refactor is a behaviour change nothing in a green suite
 * reports.
 */
export function buildIndex(
  parsed: readonly { file: string; source: ts.SourceFile }[]
): SourceIndex {
  const known = new Set(parsed.map((entry) => entry.file));
  const index = new Map<string, ModuleIndex>();

  for (const { file, source } of parsed) {
    const module: ModuleIndex = {
      calls: new Map(),
      bodies: new Map(),
      imports: new Map(),
      namespaces: new Map(),
      reexports: new Map()
    };
    indexDeclarations(source, module);
    indexImports(source, file, known, module);
    indexReexports(source, file, known, module);
    index.set(file, module);
  }

  return index;
}
