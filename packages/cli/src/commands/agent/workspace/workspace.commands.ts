import type { Command } from "commander";

import { bindCommand } from "../../../contract-binding";
import {
  AGENT_WORKSPACE_ATTACH_CONTRACT,
  AGENT_WORKSPACE_LIST_CONTRACT
} from "../../agent.contract.generated";
import { registerAgentWorkspaceAttachCommand } from "./attach.command";
import { registerAgentWorkspaceDetachCommand } from "./detach.command";
import { registerAgentWorkspaceListCommand } from "./list.command";

/** `nexus agent workspace …` — the shared file drives an agent can open. */
export function registerAgentWorkspaceCommands(agent: Command, program: Command): void {
  const workspace = agent
    .command("workspace")
    .description("Attach shared workspaces (file drives) to an agent, list and detach them");

  workspace.addHelpText(
    "after",
    `
Examples:
  $ nexus agent workspace list 11111111-1111-4111-8111-111111111111
  $ nexus agent workspace attach 11111111-1111-4111-8111-111111111111 --workspace-ids 22222222-2222-4222-8222-222222222222 --mode READ_WRITE
  $ nexus agent workspace detach 11111111-1111-4111-8111-111111111111 --workspace-ids 22222222-2222-4222-8222-222222222222

THIS IS THE AGENT'S MOUNT LIST, NOT THE WORKSPACE ITSELF. Attaching gives an
agent a workspace's files at runtime; detaching takes them away. Neither
creates, copies nor deletes a single file — "nexus workspace" owns the drive.

THE MODE IS PER ATTACHMENT. READ lets the agent open files, READ_WRITE lets it
change them. Attaching an already-attached workspace again sets its mode, so
"attach --mode READ" is also how a READ_WRITE attachment is narrowed.

ONLY A CODE-INTERPRETER AGENT CAN HOLD ONE. Workspaces mount into the code
sandbox, so attaching to an agent on any other model is a 400.

A WORKSPACE YOU CANNOT SEE ANSWERS EXACTLY AS ONE THAT DOES NOT EXIST — a 404
naming the first such id, and nothing in the call is attached.`
  );

  const list = registerAgentWorkspaceListCommand(workspace, program);
  const attach = registerAgentWorkspaceAttachCommand(workspace, program);
  registerAgentWorkspaceDetachCommand(workspace, program);

  // Bound LAST, after every option exists — see `bindCommand`. `list` is bound so
  // its `GET` is provable, which puts it in the id-thread sweep behind `agent list`.
  // `detach` is a write with no enum to check, so binding it would only move it
  // from one excluded reason to another.
  bindCommand(list, AGENT_WORKSPACE_LIST_CONTRACT);
  bindCommand(attach, AGENT_WORKSPACE_ATTACH_CONTRACT);
}
