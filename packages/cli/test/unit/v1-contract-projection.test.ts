import { BOOLEAN_QUERY_SPELLINGS } from "@nexusgpt/types/public-api-v1";
import { describe, expect, it } from "vitest";

import { projectDescriptor } from "../../scripts/v1-contract-projection";
import { unwrapSingleArm } from "../../scripts/v1-json-schema-node";

const fieldOf = (descriptor: string, path: string) =>
  projectDescriptor(descriptor).fields.find((field) => field.path === path);

describe("a BooleanQueryParam projects as a boolean", () => {
  it("includeArchived on PromptVariantList is a boolean, not unknown", () => {
    expect(fieldOf("PromptVariantList", "Params.includeArchived")).toMatchObject({
      type: "boolean",
      required: false
    });
  });

  it("every boolean query param on WorkflowExecutionList is a boolean", () => {
    expect(fieldOf("WorkflowExecutionList", "Params.includeChildExecutions")?.type).toBe("boolean");
    expect(fieldOf("WorkflowExecutionList", "Params.includeTestRuns")?.type).toBe("boolean");
  });

  it("collapses boolean | the four spellings, whatever order the converter emits", () => {
    const node = {
      anyOf: [{ type: "boolean" }, { type: "string", enum: [...BOOLEAN_QUERY_SPELLINGS].reverse() }]
    };
    expect(unwrapSingleArm(node)).toEqual({ type: "boolean" });
  });

  // CONTROLS: a union that is not exactly the boolean spellings stays a two-arm
  // union, so the projection keeps reporting it as `unknown` rather than guessing.
  it("leaves boolean | a different string enum alone", () => {
    const node = { anyOf: [{ type: "boolean" }, { type: "string", enum: ["yes", "no"] }] };
    expect(unwrapSingleArm(node)).toBe(node);
  });

  it("leaves boolean | a subset of the spellings alone", () => {
    const node = { anyOf: [{ type: "boolean" }, { type: "string", enum: ["true", "false"] }] };
    expect(unwrapSingleArm(node)).toBe(node);
  });

  it("leaves boolean | free text alone", () => {
    const node = { anyOf: [{ type: "boolean" }, { type: "string" }] };
    expect(unwrapSingleArm(node)).toBe(node);
  });
});
