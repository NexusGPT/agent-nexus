import { dirname, resolve } from "node:path";

import ts from "typescript";

import { findAll, refuse, squash } from "./registrar-discovery-syntax.testkit";

/** The directory: `commandsDirectory()` must be `join(<this file's own dir>, ...literals)`. */
export const readCommandsDirectory = (source: ts.SourceFile, path: string): string => {
  const [locator] = findAll(
    source,
    (n): n is ts.FunctionDeclaration =>
      ts.isFunctionDeclaration(n) && n.name?.text === "commandsDirectory"
  );
  if (locator === undefined) refuse("no `commandsDirectory` function");
  const returns = findAll(locator, ts.isReturnStatement);
  const returned = returns.length === 1 ? returns[0].expression : undefined;
  if (
    returned === undefined ||
    !ts.isCallExpression(returned) ||
    squash(returned.expression, source) !== "join"
  )
    return refuse("`commandsDirectory` does not return a single `join(...)`");
  const [base, ...segments] = returned.arguments;
  if (squash(base, source) !== "dirname(fileURLToPath(import.meta.url))")
    return refuse("`commandsDirectory` is no longer anchored on the file's own directory");
  const literals = segments.map((segment) =>
    ts.isStringLiteral(segment) ? segment.text : refuse("a non-literal path segment")
  );
  return resolve(dirname(path), ...literals);
};
