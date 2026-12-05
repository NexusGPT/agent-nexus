import { readFileSync } from "node:fs";

import ts from "typescript";

import { readCommandsDirectory } from "./registrar-discovery-directory.testkit";
import { readListing } from "./registrar-discovery-listing.testkit";
import { findAll, refuse, squash } from "./registrar-discovery-syntax.testkit";

/**
 * READS `command-universe/registrar-discovery.ts` AS IT IS ON DISK AND DERIVES WHAT IT LOADS.
 *
 * The directory and the file predicate come out of that file's syntax tree, so a spec
 * comparing against them is comparing against discovery rather than against a constant it
 * also wrote. Any shape this reader cannot classify is a refusal by name, never a guess:
 * an unclassifiable discovery has an unproven population, and that is a red.
 *
 * The stages live beside this file: `-directory` (where it walks), `-listing` (what it
 * lists and filters), `-predicate` (the filter, evaluated), `-syntax` (the primitives and
 * the refusal). THE BINDING BELOW STAYS HERE, because it is the part that ties the stages
 * together: the filter chain, the one loop and the one import must be the SAME array and
 * the SAME variable, and a reader that proves each stage alone would let discovery filter
 * one array and iterate another.
 */

export interface DiscoveryRule {
  /** Absolute directory the discovery walk enumerates. */
  readonly directory: string;
  /** The suffixes the discovery predicate names, in order of appearance. */
  readonly suffixes: readonly string[];
  /** The discovery predicate, evaluated from its own syntax tree. */
  readonly accepts: (file: string) => boolean;
}

/** Read the directory and the file predicate OUT OF `registrar-discovery.ts` as it is on disk. */
export const readDiscoveryRule = (path: string): DiscoveryRule => {
  const source = ts.createSourceFile(
    path,
    readFileSync(path, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS
  );
  const directory = readCommandsDirectory(source, path);
  const { target, suffixes, predicates, chain } = readListing(source);

  // The binding: what the filter chain produced must be what the loop walks, and the loop's
  // own variable must be what the one dynamic import loads. Proving the filter and proving
  // the import each in isolation leaves discovery free to filter one array and iterate
  // another.
  const listed = chain.parent;
  if (
    !ts.isVariableDeclaration(listed) ||
    listed.initializer !== chain ||
    !ts.isIdentifier(listed.name) ||
    !(ts.isVariableDeclarationList(listed.parent) && listed.parent.flags & ts.NodeFlags.Const)
  )
    return refuse("the filtered listing is not bound to a single `const`");
  const listing = listed.name.text;
  const loops = findAll(
    source,
    (n): n is ts.ForOfStatement =>
      ts.isForOfStatement(n) && ts.isIdentifier(n.expression) && n.expression.text === listing
  );
  if (loops.length !== 1) return refuse(`${loops.length} loops over \`${listing}\`, expected one`);
  const [loop] = loops;
  const loopDeclarations = ts.isVariableDeclarationList(loop.initializer)
    ? loop.initializer.declarations
    : [];
  if (loopDeclarations.length !== 1 || !ts.isIdentifier(loopDeclarations[0].name))
    return refuse("the loop does not bind exactly one plain identifier");
  const loopVariable = loopDeclarations[0].name.text;

  // The hop: the one dynamic import, INSIDE that loop, must load
  // `join(<the directory variable>, <the loop variable>)`.
  const hops = findAll(
    source,
    (n): n is ts.CallExpression =>
      ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword
  );
  if (hops.length !== 1) return refuse(`${hops.length} dynamic imports, expected exactly one`);
  const [hop] = hops;
  if (hop.pos < loop.statement.pos || hop.end > loop.statement.end)
    return refuse("the dynamic import is not inside the loop over the filtered listing");
  const hopSpecifier = squash(hop.arguments[0], source);
  if (hopSpecifier !== `pathToFileURL(join(${target},${loopVariable})).href`)
    return refuse(
      `the dynamic import loads ${hopSpecifier}, not the loop variable ${loopVariable}`
    );

  return { directory, suffixes, accepts: (file) => predicates.every((p) => p(file)) };
};
