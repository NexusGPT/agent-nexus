import type { V1 } from "@agent-nexus/sdk";
import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand, enumOption } from "../../contract-binding";
import { handleError } from "../../errors";
import { printEnvelope, printTable } from "../../output";
import { asRequestBody, mergeBodyWithFlags, resolveBody } from "../../util/body";
import {
  PERMISSIONS_REVOKE_IMPACT__BODY_RESOURCE_TYPE,
  PERMISSIONS_REVOKE_IMPACT__BODY_SUBJECT_TYPE,
  PERMISSIONS_REVOKE_IMPACT_CONTRACT
} from "../permissions.contract.generated";

const REVOKE_IMPACT_HELP = `
Examples:
  $ nexus permissions revoke-impact --resource-type agent --resource-id 11111111-1111-4111-8111-111111111111 --subject-type group --subject-id 22222222-2222-4222-8222-222222222222

Notes:
  A READ. Nothing is removed — this shows what "permissions revoke" with the
  same four flags WOULD remove.

  THE ANSWER IS 1 + THE ROWS LISTED. The named grant itself, plus every grant
  delegated FROM it. Pass the SUBJECT ID column to "permissions revoke
  --cascade-subject-ids" to take those down with it; a revoke without that
  flag removes the named grant and leaves the delegated ones standing.

  Rows carry ids only, no names: this route reads the permission table, which
  names no profile. Resolve a subject with "nexus user-group" or "permissions
  access".`;

/** `nexus permissions revoke-impact` */
export function registerPermissionsRevokeImpactCommand(
  permissions: Command,
  program: Command
): void {
  const revokeImpact = permissions
    .command("revoke-impact")
    .description("Preview what revoking a grant would remove, delegated grants included")
    .addOption(
      enumOption(
        "--resource-type <type>",
        "Resource type",
        PERMISSIONS_REVOKE_IMPACT__BODY_RESOURCE_TYPE
      ).makeOptionMandatory()
    )
    .requiredOption("--resource-id <id>", "Resource UUID, or '*' for a wildcard grant")
    .addOption(
      enumOption(
        "--subject-type <type>",
        "Subject type",
        PERMISSIONS_REVOKE_IMPACT__BODY_SUBJECT_TYPE
      ).makeOptionMandatory()
    )
    .requiredOption("--subject-id <id>", "Subject ID")
    .option("--body <json>", "Request body as JSON, .json file, or '-' for stdin")
    .addHelpText("after", REVOKE_IMPACT_HELP)
    .action(async (opts) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const base = await resolveBody(opts.body);
        const body = mergeBodyWithFlags(base, {
          resourceType: opts.resourceType,
          resourceId: opts.resourceId,
          subjectType: opts.subjectType,
          subjectId: opts.subjectId
        });
        const impact = await client.v1.permissions.permissionsRevokeImpact(
          asRequestBody<V1.PermissionsRevokeImpactBody>(body)
        );
        printEnvelope(impact, () => {
          console.log(
            `Revoking removes ${impact.directCount + impact.downstream.length} grant(s): ` +
              `${impact.directCount} direct, ${impact.downstream.length} delegated from it.`
          );
          if (impact.downstream.length === 0) return;
          printTable(impact.downstream, [
            { key: "subjectType", label: "SUBJECT TYPE", width: 14 },
            { key: "subjectId", label: "SUBJECT ID", width: 36 },
            { key: "relation", label: "RELATION", width: 10 },
            { key: "grantedByUserId", label: "GRANTED BY", width: 24 }
          ]);
        });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists — see `bindCommand`.
  bindCommand(revokeImpact, PERMISSIONS_REVOKE_IMPACT_CONTRACT);
}
