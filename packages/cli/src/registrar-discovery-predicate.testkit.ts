import ts from "typescript";

import { refuse } from "./registrar-discovery-syntax.testkit";

/** `fileName` ends with each literal the predicate tests, evaluated, never matched by regex. */
export const compilePredicate = (
  body: ts.Expression,
  parameter: string,
  suffixes: string[]
): ((file: string) => boolean) => {
  if (ts.isParenthesizedExpression(body))
    return compilePredicate(body.expression, parameter, suffixes);
  if (ts.isPrefixUnaryExpression(body) && body.operator === ts.SyntaxKind.ExclamationToken) {
    const inner = compilePredicate(body.operand, parameter, suffixes);
    return (file) => !inner(file);
  }
  if (
    ts.isBinaryExpression(body) &&
    (body.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken ||
      body.operatorToken.kind === ts.SyntaxKind.BarBarToken)
  ) {
    const left = compilePredicate(body.left, parameter, suffixes);
    const right = compilePredicate(body.right, parameter, suffixes);
    return body.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken
      ? (file) => left(file) && right(file)
      : (file) => left(file) || right(file);
  }
  if (
    ts.isCallExpression(body) &&
    ts.isPropertyAccessExpression(body.expression) &&
    ts.isIdentifier(body.expression.expression) &&
    body.expression.expression.text === parameter &&
    body.expression.name.text === "endsWith" &&
    body.arguments.length === 1 &&
    ts.isStringLiteral(body.arguments[0])
  ) {
    const suffix = body.arguments[0].text;
    suffixes.push(suffix);
    return (file) => file.endsWith(suffix);
  }
  return refuse(
    `a filter predicate other than endsWith / ! / && / ||: ${ts.SyntaxKind[body.kind]}`
  );
};
