import ts from "typescript";

/**
 * THE SYNTAX-TREE PRIMITIVES THE DISCOVERY READER IS BUILT FROM.
 *
 * `refuse` is the reader's only way out of a shape it cannot classify: it throws by name,
 * so an unclassifiable discovery has an unproven population and that is a red, never a
 * guess. Every stage of the reader (`registrar-discovery-*.testkit.ts`) refuses through it.
 */

export const refuse = (why: string): never => {
  throw new Error(
    `registrar-discovery.ts no longer has a shape this spec can read (${why}). ` +
      "The strip program's coverage of what discovery loads is unproven until the reader " +
      "is taught the new shape — do not loosen an arm to get past this."
  );
};

export const squash = (node: ts.Node, source: ts.SourceFile): string =>
  node.getText(source).replace(/\s+/g, "");

export const findAll = <T extends ts.Node>(
  root: ts.Node,
  guard: (node: ts.Node) => node is T
): T[] => {
  const hits: T[] = [];
  const visit = (node: ts.Node): void => {
    if (guard(node)) hits.push(node);
    ts.forEachChild(node, visit);
  };
  visit(root);
  return hits;
};
