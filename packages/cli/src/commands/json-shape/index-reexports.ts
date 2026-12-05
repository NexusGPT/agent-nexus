import ts from "typescript";

import type { ModuleIndex } from "./module-index";
import { resolveSpecifier } from "./resolve-specifier";

/**
 * The names a file RE-EXPORTS, so a walk that arrives through a barrel keeps going.
 *
 * 🚨 A RE-EXPORT BARREL DECLARES NOTHING, AND THE WALK USED TO END THERE. A pure
 * `export { runSkillsInstallToTarget } from "./claude-code/install/run-install"`
 * is neither a declaration nor an import, so `resolveDeclaration` looked the name
 * up in the barrel's `calls`, missed, and dropped the edge — which reads as an
 * action reaching no printer, so the command ABSTAINS from its `--json` shape line
 * rather than reporting a wrong one. Honest, and a gap: `skills update` writes its
 * own json document and said nothing about it.
 *
 * `export { a as b } from "./x"` is declared `a` over there and re-exported as `b`
 * here, which is the same inversion `indexImports` handles — and it is the opposite
 * one, because for an export the `propertyName` is the name over THERE.
 *
 * ⚠️ TYPE-ONLY RE-EXPORTS ARE SKIPPED. No type has a body, so a walk through one
 * can only ever miss; indexing them would spend a hop per name to reach the same
 * dead end. Both spellings are dropped — `export type { T } from` on the
 * declaration, and `export { type T } from` on the element.
 *
 * 🔴 `export * from "./x"` IS DELIBERATELY NOT INDEXED. A star carries no names,
 * so following one needs the target's own export list and a cycle bound to go with
 * it. Measured on this package's scanned population: every `export * from` sits in
 * `vibe-wire-types.ts`, a pure type index whose own header states its re-exports
 * import nothing — so there is no function body behind any of them to walk to, and
 * the hop would buy no edge. A star re-export of VALUES would be worth indexing;
 * this tree has none.
 */
export function indexReexports(
  source: ts.SourceFile,
  file: string,
  known: ReadonlySet<string>,
  into: ModuleIndex
): void {
  for (const statement of source.statements) {
    if (!ts.isExportDeclaration(statement)) continue;
    if (statement.isTypeOnly) continue;
    if (statement.moduleSpecifier === undefined) continue;
    if (!ts.isStringLiteral(statement.moduleSpecifier)) continue;

    const target = resolveSpecifier(file, statement.moduleSpecifier.text, known);
    if (target === null) continue;

    const clause = statement.exportClause;
    if (clause === undefined) continue; // `export * from` — see the header.
    if (ts.isNamespaceExport(clause)) continue; // `export * as ns from` — likewise.

    for (const element of clause.elements) {
      if (element.isTypeOnly) continue;
      into.reexports.set(element.name.text, {
        file: target,
        name: element.propertyName?.text ?? element.name.text
      });
    }
  }
}
