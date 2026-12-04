import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { EXIT_CODES } from "../../exit-codes";
import type { ToolHasAttachmentsDetails } from "../../external-tool-wire-types";
import { setJsonMode } from "../../output";
import { reportToolHasAttachments } from "./has-attachments.report";

/**
 * The 409 `TOOL_HAS_ATTACHMENTS` names BOTH binding sites — agent tool configs and
 * workflow plugin nodes — because the server now refuses on either.
 *
 * The case worth a file is the workflow-only refusal: its agent `total` is 0, so a
 * printer that read only the agent fields told the user "0 agent tool config(s)
 * reference this external tool" and named nothing — a refusal with no reason. Each
 * arm reads the human channel's text, which is what a person deciding on `--force`
 * sees. One property per `it`.
 */

const noAgents = { total: 0, sample: [] };

function printed(details: ToolHasAttachmentsDetails): { text: string; exit: number } {
  const lines: string[] = [];
  const spy = vi.spyOn(console, "error").mockImplementation((...args: unknown[]) => {
    lines.push(args.map(String).join(" "));
  });
  try {
    const exit = reportToolHasAttachments(details);
    return { text: lines.join("\n"), exit };
  } finally {
    spy.mockRestore();
  }
}

describe("reportToolHasAttachments", () => {
  beforeEach(() => setJsonMode(false));
  afterEach(() => setJsonMode(false));

  it("names the workflow on a refusal whose only reference is a workflow", () => {
    const { text } = printed({
      ...noAgents,
      workflows: { total: 1, sample: [{ id: "wf-1", name: "Nightly sync" }] }
    });

    expect(text).toContain("Nightly sync  (workflow: wf-1)");
  });

  it("says how many workflows it could not name", () => {
    const { text } = printed({
      ...noAgents,
      workflows: { total: 3, sample: [{ id: "wf-1", name: "Nightly sync" }] }
    });

    expect(text).toContain("… and 2 more");
  });

  it("says so when the key can see none of the workflows, instead of counting what follows nothing", () => {
    const { text } = printed({ ...noAgents, workflows: { total: 2, sample: [] } });

    expect({
      explains: text.includes("none this key can see"),
      countsMore: text.includes("more")
    }).toEqual({ explains: true, countsMore: false });
  });

  it("prints no agent heading when no agent config references the tool", () => {
    const { text } = printed({
      ...noAgents,
      workflows: { total: 1, sample: [{ id: "wf-1", name: "Nightly sync" }] }
    });

    expect(text).not.toContain("agent tool config(s)");
  });

  it("CONTROL — an agent-only refusal still names the agent and no workflow heading", () => {
    const { text } = printed({
      total: 1,
      sample: [{ id: "c-1", label: "CRM", agentId: "a-1", agentName: "Ava" }],
      workflows: { total: 0, sample: [] }
    });

    expect({
      agent: text.includes("CRM  (agent: Ava)"),
      workflowHeading: text.includes("workflow(s)")
    }).toEqual({ agent: true, workflowHeading: false });
  });

  it("exits as invalid input, the category a 409 lands in", () => {
    expect(printed({ ...noAgents, workflows: { total: 1, sample: [] } }).exit).toBe(
      EXIT_CODES["invalid-input"]
    );
  });
});
