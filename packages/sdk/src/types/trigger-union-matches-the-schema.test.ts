import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { ApiTriggerTypeSchema } from "@nexusgpt/types/public-api-v1";
import ts from "typescript";
import { describe, expect, it } from "vitest";

/**
 * `ApiTriggerType` NAMES EXACTLY THE TRIGGER TYPES THE PUBLIC SCHEMA ACCEPTS.
 *
 * `ApiTriggerTypeSchema` (exported by `@nexusgpt/types/public-api-v1`, the published contract this
 * package pins in its `package.json`) is what the server ACCEPTS on `PUT /workflows/:id/trigger`
 * and on the `triggerType` field of `PATCH /workflows/:id/batch`. `ApiTriggerType` in
 * `./workflows.ts` is what this SDK lets a caller ASK FOR. They are one list written twice, and
 * only the second ships from this repository.
 *
 * A server gaining a trigger type arrives here as a bump of the `@nexusgpt/types` pin. Without this
 * gate the SDK then REFUSES a value the server accepts —
 * `client.workflows.replaceTrigger({ type: "…" })` fails to compile against a live endpoint — and
 * the failure surfaces in a customer's editor rather than in this repository's CI.
 *
 * `workflow-types-match-the-v1-contract.test.ts` holds `ReplaceTriggerBody` equal to the schema's
 * INPUT type at typecheck time; this holds the union itself, at test time, by name, so a red here
 * names the trigger type that is missing or extra.
 *
 * ## Why the SDK side REFUSES rather than returns an empty list
 *
 * Two empty lists compare equal. A rename or a refactor that turns the declaration into a shape
 * this reader does not recognise would otherwise leave the gate green while it compared nothing
 * to nothing. So the reader throws when it cannot find its declaration, and the population arm
 * asserts a floor on both sides independently.
 *
 * ORDER is not checked: the contract is which values are accepted, not the sequence they are
 * written in.
 */

const SDK_SOURCE = fileURLToPath(new URL("./workflows.ts", import.meta.url));
const SDK_DECLARATION = "ApiTriggerType";

/**
 * The members of `export type ApiTriggerType = "a" | "b" | …`. Tolerates a single-member union,
 * which TypeScript represents as a bare literal type. Throws on every other shape.
 */
function readSdkMembers(): readonly string[] {
  const source = ts.createSourceFile(
    SDK_SOURCE,
    readFileSync(SDK_SOURCE, "utf8"),
    ts.ScriptTarget.Latest,
    true
  );
  const literalText = (node: ts.TypeNode): string => {
    if (!ts.isLiteralTypeNode(node) || !ts.isStringLiteral(node.literal)) {
      throw new Error(
        `${SDK_DECLARATION} holds a non-string-literal member (${node.getText()}); a union built from a reference cannot be compared against the schema's literals`
      );
    }
    return node.literal.text;
  };
  const found = source.statements.filter(
    (node): node is ts.TypeAliasDeclaration =>
      ts.isTypeAliasDeclaration(node) && node.name.text === SDK_DECLARATION
  );
  if (found.length !== 1) {
    throw new Error(
      `workflows.ts: ${found.length} type aliases named ${SDK_DECLARATION}. If it moved or was renamed, update this gate — an empty read would compare nothing to nothing and pass.`
    );
  }
  const { type } = found[0];
  return ts.isUnionTypeNode(type) ? type.types.map(literalText) : [literalText(type)];
}

/** The members of the published `ApiTriggerTypeSchema`, a `z.enum`. */
const schemaMembers = (): readonly string[] => ApiTriggerTypeSchema.options;

describe("the SDK's trigger-type union matches the public schema", () => {
  it("reads a real union from each side", () => {
    expect({
      schema: schemaMembers().length >= 5,
      sdk: readSdkMembers().length >= 5
    }).toEqual({ schema: true, sdk: true });
  });

  /**
   * A red here is one of two edits, and they are different work:
   *
   *   1. The server gained a trigger type. Add it to `ApiTriggerType` in `./workflows.ts` and
   *      add a changeset — this is a published-surface change.
   *   2. The SDK names a type the server does not accept. Remove it; a caller passing it gets a
   *      400 for a value the SDK's own types said was fine.
   */
  it("names exactly the same trigger types on both sides", () => {
    expect([...readSdkMembers()].sort()).toEqual([...schemaMembers()].sort());
  });
});
