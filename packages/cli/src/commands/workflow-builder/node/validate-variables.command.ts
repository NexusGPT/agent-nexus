import type { Command } from "commander";

import { createClient } from "../../../client";
import { bindCommand } from "../../../contract-binding";
import { handleError, reportFailure } from "../../../errors";
import { isJsonMode, printRecord } from "../../../output";
import { WORKFLOW_OVERVIEW_VALIDATE_NODE_VARIABLES_CONTRACT } from "../../workflow.contract.generated";

/**
 * `nexus workflow node validate-variables` — whether every `{{…}}` reference one
 * node holds resolves against what its upstream nodes expose. The per-node half
 * of `workflow validate`, and the check beside `workflow node variables`, which
 * lists what a node MAY reference rather than judging what it does.
 */
export function registerWorkflowNodeValidateVariablesCommand(
  node: Command,
  program: Command
): void {
  const validateVariables = node
    .command("validate-variables")
    .description("Check that every variable reference a node holds resolves upstream")
    .argument("<workflow-id>", "Workflow ID")
    .argument("<node-id>", "Node ID")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus workflow node validate-variables 11111111-1111-4111-8111-111111111111 node-456
  $ nexus workflow node validate-variables 11111111-1111-4111-8111-111111111111 node-456 --json

Notes:
  EXITS NON-ZERO WHEN A REFERENCE DOES NOT RESOLVE, so a script can branch on
  it. "valid" is true exactly when invalidReferences is empty.
  Each reference is judged against the nodes reachable BACKWARDS through the
  edges — the same set "workflow node variables" lists. A reference that names
  a node this one is not wired after is invalid, whatever that node emits.
  strictValid AND strictInvalidReferences ARE REPORT-ONLY. They are the
  stricter rule the workflow editor applies; "valid", this exit code and
  "workflow validate" all read the permissive rule.
  A NODE HOLDING NO REFERENCE IS VALID, with all three lists empty — that is
  not a node whose references failed to load.
  An unknown node id is a 404 (NODE_NOT_FOUND), not an empty verdict.
  UNDER --json A FAILING CHECK IS THE ERROR DOCUMENT ALONE: run without --json
  to read which references failed.`
    )
    .action(async (workflowId: string, nodeId: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const verdict = await client.v1.workflowOverview.workflowOverviewValidateNodeVariables(
          workflowId,
          nodeId
        );
        // 🚨 UNDER --json A FAILURE IS THE ERROR DOCUMENT AND NOTHING ELSE — the
        // same rule as `workflow validate`: printing the verdict first takes
        // stdout, and the refusal would be diverted to stderr.
        if (verdict.valid || !isJsonMode()) printRecord(verdict);
        if (!verdict.valid) {
          // `remote-error`: the call was accepted and the platform answered that
          // the node under test is broken. The fix is in the workflow.
          process.exitCode = reportFailure(
            "remote-error",
            `Node ${nodeId} holds ${String(verdict.invalidReferences.length)} variable ` +
              "reference(s) no upstream node exposes.",
            "Run without --json to list them, and `nexus workflow node variables` to see " +
              "what this node may reference."
          );
        }
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists and after the hand-written prose.
  bindCommand(validateVariables, WORKFLOW_OVERVIEW_VALIDATE_NODE_VARIABLES_CONTRACT);
}
