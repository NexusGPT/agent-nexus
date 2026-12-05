import ts from "typescript";

import { callsIn } from "./calls";
import type { ModuleIndex } from "./module-index";

/** Every named function in a file, with the calls it makes and its body. */
export function indexDeclarations(source: ts.SourceFile, into: ModuleIndex): void {
  const visit = (node: ts.Node): void => {
    let name: string | undefined;
    let body: ts.Node | undefined;

    if (ts.isFunctionDeclaration(node) && node.name !== undefined && node.body !== undefined) {
      name = node.name.text;
      body = node.body;
    } else if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.initializer !== undefined &&
      (ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer))
    ) {
      name = node.name.text;
      body = node.initializer.body;
    }

    if (name !== undefined && body !== undefined) {
      // Union WITHIN one file only — an overload pair, or a name declared in two
      // branches of the same module. That union is bounded by the file, so it
      // cannot reach a body the caller has no way of calling.
      const existing = into.calls.get(name) ?? new Set<string>();
      for (const call of callsIn(body)) existing.add(call);
      into.calls.set(name, existing);
      into.bodies.set(name, [...(into.bodies.get(name) ?? []), body]);
    }

    ts.forEachChild(node, visit);
  };
  visit(source);
}
