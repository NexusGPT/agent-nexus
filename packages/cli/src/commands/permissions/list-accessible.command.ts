import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand, enumArgument } from "../../contract-binding";
import { handleError } from "../../errors";
import { printEnvelope, printTable } from "../../output";
import {
  PERMISSIONS_LIST_ACCESSIBLE__PATH_VARS_RESOURCE_TYPE,
  PERMISSIONS_LIST_ACCESSIBLE_CONTRACT
} from "../permissions.contract.generated";
import { isGenericGrantResourceType, RESOURCE_TYPE_NAMES } from "./_shared/resource-types";

const LIST_ACCESSIBLE_HELP = `
Examples:
  $ nexus permissions list-accessible agent
  $ nexus permissions list-accessible workflow --json

Notes:
  IT ANSWERS FOR THE CREDENTIAL MAKING THE CALL. An API key gets the resources
  the KEY reaches, never its owning user's.

  "Reach: every <type>" IS THE WIDEST ANSWER, NOT THE EMPTY ONE. An org admin,
  a wildcard grant or an open type reaches every resource of the type, and the
  route then sends no ids at all because there is no filter to state. Under
  --json that is "unrestricted": true beside an empty "resourceIds" — read
  "unrestricted" first; [] means none only when it is false.

  Ids only. Read a resource's name with its own get command.`;

/** `nexus permissions list-accessible` */
export function registerPermissionsListAccessibleCommand(
  permissions: Command,
  program: Command
): void {
  const listAccessible = permissions
    .command("list-accessible")
    .description("List which resources of one type YOUR credential can reach")
    // The values come from the contract and commander enforces them on the
    // POSITIONAL, so a wrong type is refused at parse time rather than becoming
    // a 400 on a path segment. No normaliser: the v1 schema is a bare `z.enum`.
    .addArgument(
      enumArgument(
        "<resource-type>",
        "Resource type",
        PERMISSIONS_LIST_ACCESSIBLE__PATH_VARS_RESOURCE_TYPE
      )
    )
    .addHelpText("after", LIST_ACCESSIBLE_HELP)
    .action(async (resourceType: string) => {
      try {
        // Narrowed here rather than cast: commander hands the action a `string`,
        // and this guard is what types it as the SDK's union.
        if (!isGenericGrantResourceType(resourceType)) {
          throw new Error(
            `Invalid resource type "${resourceType}". Expected one of: ${RESOURCE_TYPE_NAMES}.`
          );
        }
        const client = createClient(program.optsWithGlobals());
        const result = await client.v1.permissions.permissionsListAccessible(resourceType);
        printEnvelope(result, () => {
          if (result.unrestricted) {
            console.log(`Reach: every ${resourceType} in the organization — no id filter applies.`);
            return;
          }
          printTable(
            result.resourceIds.map((id) => ({ id })),
            [{ key: "id", label: "RESOURCE ID", width: 36 }]
          );
        });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists — see `bindCommand`.
  bindCommand(listAccessible, PERMISSIONS_LIST_ACCESSIBLE_CONTRACT);
}
