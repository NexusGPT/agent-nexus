import type { V1 } from "@agent-nexus/sdk";
import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand, enumArgument, enumOption } from "../../contract-binding";
import { handleError } from "../../errors";
import { printEnvelope, printSuccess } from "../../output";
import { asRequestBody, mergeBodyWithFlags, resolveBody } from "../../util/body";
import {
  PERMISSIONS_UPDATE_RELATION__BODY_RELATION,
  PERMISSIONS_UPDATE_RELATION__BODY_SUBJECT_TYPE,
  PERMISSIONS_UPDATE_RELATION__PATH_VARS_RESOURCE_TYPE,
  PERMISSIONS_UPDATE_RELATION_CONTRACT
} from "../permissions.contract.generated";
import { isGenericGrantResourceType, RESOURCE_TYPE_NAMES } from "./_shared/resource-types";

const UPDATE_RELATION_HELP = `
Examples:
  $ nexus permissions update-relation agent 11111111-1111-4111-8111-111111111111 --subject-type group --subject-id 22222222-2222-4222-8222-222222222222 --relation editor

Notes:
  IT CHANGES AN EXISTING GRANT AND NEVER CREATES ONE. A subject holding no
  grant on the resource is a 404 here, so raising a viewer to an editor cannot
  silently hand access to someone who had none. "permissions grant" is the
  command that creates.

  The same delegation rule as "permissions grant" applies: you can set a
  relation no stronger than the one you hold on the resource yourself.`;

/** `nexus permissions update-relation` */
export function registerPermissionsUpdateRelationCommand(
  permissions: Command,
  program: Command
): void {
  const updateRelation = permissions
    .command("update-relation")
    .description("Change the relation an existing grant carries")
    .addArgument(
      enumArgument(
        "<resource-type>",
        "Resource type",
        PERMISSIONS_UPDATE_RELATION__PATH_VARS_RESOURCE_TYPE
      )
    )
    .argument("<resource-id>", "Resource UUID")
    .addOption(
      enumOption(
        "--subject-type <type>",
        "Subject type",
        PERMISSIONS_UPDATE_RELATION__BODY_SUBJECT_TYPE
      ).makeOptionMandatory()
    )
    .requiredOption("--subject-id <id>", "Subject ID — user id, group UUID, org id, or API key id")
    .addOption(
      enumOption(
        "--relation <relation>",
        "The relation the grant should carry",
        PERMISSIONS_UPDATE_RELATION__BODY_RELATION
      ).makeOptionMandatory()
    )
    .option("--body <json>", "Request body as JSON, .json file, or '-' for stdin")
    .addHelpText("after", UPDATE_RELATION_HELP)
    .action(async (resourceType: string, resourceId: string, opts) => {
      try {
        if (!isGenericGrantResourceType(resourceType)) {
          throw new Error(
            `Invalid resource type "${resourceType}". Expected one of: ${RESOURCE_TYPE_NAMES}.`
          );
        }
        const client = createClient(program.optsWithGlobals());
        const base = await resolveBody(opts.body);
        const body = mergeBodyWithFlags(base, {
          subjectType: opts.subjectType,
          subjectId: opts.subjectId,
          relation: opts.relation
        });
        const result = await client.v1.permissions.permissionsUpdateRelation(
          resourceType,
          resourceId,
          asRequestBody<V1.PermissionsUpdateRelationBody>(body)
        );
        printEnvelope(result, () =>
          printSuccess(`Grant now carries ${String(body.relation)}.`, { id: result.id })
        );
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists — see `bindCommand`.
  bindCommand(updateRelation, PERMISSIONS_UPDATE_RELATION_CONTRACT);
}
