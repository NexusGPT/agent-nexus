import ts from "typescript";

import { compilePredicate } from "./registrar-discovery-predicate.testkit";
import { findAll, refuse, squash } from "./registrar-discovery-syntax.testkit";

export interface DiscoveryListing {
  /** The variable the one `readdirSync` walks, initialised from `commandsDirectory()`. */
  readonly target: string;
  /** The suffixes the filter predicates name, in order of appearance. */
  readonly suffixes: string[];
  /** One compiled predicate per `.filter(...)` chained onto the listing. */
  readonly predicates: Array<(file: string) => boolean>;
  /** The outermost call of the chain; its parent is what the listing is bound to. */
  readonly chain: ts.Node;
}

/**
 * The walk: exactly ONE `readdirSync`, given ONE argument (no `recursive` option), naming
 * a variable initialised from `commandsDirectory()`. Then every `.filter(...)` chained onto
 * the listing, compiled from its own tree.
 */
export const readListing = (source: ts.SourceFile): DiscoveryListing => {
  const reads = findAll(
    source,
    (n): n is ts.CallExpression =>
      ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === "readdirSync"
  );
  if (reads.length !== 1) return refuse(`${reads.length} readdirSync calls, expected exactly one`);
  const [read] = reads;
  if (read.arguments.length !== 1)
    return refuse("readdirSync takes options now — a recursive walk is outside the include's glob");
  const [target] = read.arguments;
  if (!ts.isIdentifier(target)) return refuse("readdirSync's argument is not a variable");
  const declared = findAll(
    source,
    (n): n is ts.VariableDeclaration =>
      ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.name.text === target.text
  );
  if (
    declared.length !== 1 ||
    declared[0].initializer === undefined ||
    squash(declared[0].initializer, source) !== "commandsDirectory()"
  )
    return refuse(`\`${target.text}\` is not initialised from commandsDirectory()`);

  const suffixes: string[] = [];
  const predicates: Array<(file: string) => boolean> = [];
  let chain: ts.Node = read;
  while (
    ts.isPropertyAccessExpression(chain.parent) &&
    chain.parent.expression === chain &&
    ts.isCallExpression(chain.parent.parent)
  ) {
    const method = chain.parent.name.text;
    const call: ts.CallExpression = chain.parent.parent;
    if (method === "filter") {
      const [callback] = call.arguments;
      if (
        callback === undefined ||
        !ts.isArrowFunction(callback) ||
        callback.parameters.length !== 1 ||
        !ts.isIdentifier(callback.parameters[0].name) ||
        ts.isBlock(callback.body)
      )
        return refuse("a filter that is not a one-parameter expression arrow");
      predicates.push(compilePredicate(callback.body, callback.parameters[0].name.text, suffixes));
    } else if (method !== "sort") {
      return refuse(`an unrecognised listing method .${method}()`);
    }
    chain = call;
  }
  if (predicates.length === 0) return refuse("the listing is not filtered at all");
  return { target: target.text, suffixes, predicates, chain };
};
