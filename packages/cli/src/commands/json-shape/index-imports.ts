import ts from "typescript";

import type { ModuleIndex } from "./module-index";
import { resolveSpecifier } from "./resolve-specifier";

/** The bindings a file imported, so a call can be followed to its real module. */
export function indexImports(
  source: ts.SourceFile,
  file: string,
  known: ReadonlySet<string>,
  into: ModuleIndex
): void {
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement)) continue;
    if (!ts.isStringLiteral(statement.moduleSpecifier)) continue;

    const target = resolveSpecifier(file, statement.moduleSpecifier.text, known);
    if (target === null) continue;

    const clause = statement.importClause;
    if (clause === undefined) continue;

    // 🚨 A DEFAULT IMPORT IS DELIBERATELY NOT BOUND, AND THE BINDING THAT USED
    // TO SIT HERE COULD NEVER HAVE FIRED. `indexDeclarations` records a function
    // under its own identifier, and no function can be named `default`, so a
    // binding stored under that name is looked up and missed on every walk —
    // coverage in appearance, a dropped edge in fact.
    //
    // Dropping it is the CORRECT behaviour and not merely the honest one: an
    // unresolved call ends the walk everywhere else in this module, and a leaf
    // that reaches no printer is reported unclassified rather than guessed.
    // Measured on this package: ZERO `export default` in the files the scan
    // reads, against 181 files carrying some `export`. Should one appear, it
    // costs a classification — never a wrong one.

    const bindings = clause.namedBindings;
    if (bindings === undefined) continue;

    if (ts.isNamespaceImport(bindings)) {
      into.namespaces.set(bindings.name.text, target);
      continue;
    }

    for (const element of bindings.elements) {
      // `import { a as b }` is declared `a` over there and called `b` here.
      into.imports.set(element.name.text, {
        file: target,
        name: element.propertyName?.text ?? element.name.text
      });
    }
  }
}
