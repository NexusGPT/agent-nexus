import type { Command } from "commander";

import { createClient } from "../../../client";
import { handleError } from "../../../errors";
import { resolveRoleId } from "../_shared/resolve-role-id";
import { ASSIGNMENT_KIND_NAMES, RESOURCE_TYPE_NAMES } from "../_shared/role-kinds";
import { renderRoleTasks } from "./tasks.render";

/** `nexus role tasks` */
export function registerRoleTasksCommand(role: Command, program: Command): Command {
  const leaf = role
    .command("tasks")
    .description("List a Role's tasks: who and what does each, and how long it takes")
    .argument("<role>", "Role name or UUID")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus role tasks "Support agent"

Notes:
  A TASK ID IS DURABLE — a task saved with its id is updated in place and keeps
  it. AN ASSIGNMENT HAS NO ID ON THIS CONTRACT AT ALL, and that is enforced
  rather than merely omitted: a payload carrying one is refused. Its ARM is its
  identity, and an arm is an OBJECT keyed by "kind" — ${ASSIGNMENT_KIND_NAMES}:

    { "kind": "person",   "userId": "<user id>" }
    { "kind": "resource", "resourceType": "agent", "resourceId": "<uuid>" }

  A "resourceType" is one of these:
    ${RESOURCE_TYPE_NAMES}

  THERE IS NO "person:<userId>" STRING FORM, and sending one is refused. That
  spelling is the DATABASE's uniqueness key on the assignment row, never the
  wire.

  THE WRITE IS "set-tasks", AND IT REPLACES THE WHOLE LIST. Send each task's id
  back or that task is deleted and re-created, which takes its ticked duties with
  it. There is still no graduation verb: that one is refused outright rather than
  merely absent, and the public contract carries the reason.

  MINUTES IS THE TASK'S OWN TIME, by hand and with the system. A task timed by its
  people lines leaves it blank and counts them under PEOPLE; --json carries every
  line. This list is what somebody stated: what the tasks add up to is the Role's
  automation figure, a read of its own.

  ASSIGNMENTS carry the ids they point AT and no display names. Resolve a person
  with "nexus role members" and a system with "nexus role systems".`
    )
    .action(async (ref: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result = await client.roles.listTasks(await resolveRoleId(client, ref));

        renderRoleTasks(result.tasks);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
  return leaf;
}
