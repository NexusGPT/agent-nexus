import type { RoleTasksBody } from "@agent-nexus/sdk";
import type { Command } from "commander";

import { createClient } from "../../../client";
import { bindCommand } from "../../../contract-binding";
import { handleError } from "../../../errors";
import { printSuccess } from "../../../output";
import { asRequestBody, resolveRequiredBody } from "../../../util/body";
import { ROLES_REPLACE_TASKS_CONTRACT } from "../../role.contract.generated";
import { resolveRoleId } from "../_shared/resolve-role-id";
import { TASKS_BODY_ONLY } from "../_shared/tasks-body-only";
import { TASKS_BODY_SHAPE } from "../body-shapes/tasks-body-shape";

/** `nexus role set-tasks` */
export function registerRoleSetTasksCommand(role: Command, program: Command): Command {
  const leaf = role
    .command("set-tasks")
    .description("REPLACE a Role's task list")
    .argument("<role>", "Role name or UUID")
    .requiredOption(
      "--body <json>",
      "{ tasks: [...] } — Notes name every key — as JSON, a .json file, or '-' for stdin"
    )
    .addHelpText(
      "after",
      `
Examples:
  $ nexus role tasks "Support" --json > tasks.json   # read first
  $ nexus role set-tasks "Support" --body ./tasks.json

Notes:
${TASKS_BODY_SHAPE}`
    )
    .action(async (ref: string, opts) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const roleId = await resolveRoleId(client, ref);
        const body = await resolveRequiredBody(String(opts.body));
        const result = await client.roles.replaceTasks(roleId, asRequestBody<RoleTasksBody>(body));

        printSuccess("Task list replaced.", { tasks: result.tasks.length });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists.
  bindCommand(leaf, ROLES_REPLACE_TASKS_CONTRACT, TASKS_BODY_ONLY);
  return leaf;
}
