import type { V1 } from "@agent-nexus/sdk";
import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand, enumOption } from "../../contract-binding";
import { handleError, reportFailure } from "../../errors";
import { printRecord } from "../../output";
import { asRequestBody, mergeBodyWithFlags, resolveBody } from "../../util/body";
import {
  PERMISSIONS_CHECK__BODY_REQUIRED_RELATION,
  PERMISSIONS_CHECK__BODY_RESOURCE_TYPE,
  PERMISSIONS_CHECK_CONTRACT
} from "../permissions.contract.generated";

const CHECK_HELP = `
Examples:
  $ nexus permissions check --resource-type agent --resource-id 11111111-1111-4111-8111-111111111111
  $ nexus permissions check --resource-type workflow --resource-id 22222222-2222-4222-8222-222222222222 --required-relation editor

Notes:
  IT ANSWERS FOR THE CREDENTIAL MAKING THE CALL, AND FOR NOBODY ELSE. There is
  no subject flag: an API key gets the KEY's own answer, never its owning
  user's. Use it as the access step of a script that is about to act.

  THE EXIT CODE IS THE VERDICT. 0 when --required-relation (default viewer) is
  satisfied, non-zero when it is not, so "nexus permissions check ... && next"
  needs no JSON parsing. Under --json a denial is an error document.

  hasAccess CAN BE TRUE WITH NO RELATION AT ALL. An open resource type reaches
  every member without any grant, so "relation: —" beside an allowed verdict
  means reachable because the type is open, not because anything was shared.`;

/** `nexus permissions check` */
export function registerPermissionsCheckCommand(permissions: Command, program: Command): void {
  const check = permissions
    .command("check")
    .description("Check whether YOUR credential reaches a resource, and exit on the answer")
    .addOption(
      enumOption(
        "--resource-type <type>",
        "Resource type",
        PERMISSIONS_CHECK__BODY_RESOURCE_TYPE
      ).makeOptionMandatory()
    )
    .requiredOption("--resource-id <id>", "Resource UUID")
    .addOption(
      enumOption(
        "--required-relation <relation>",
        "Relation the check must find (default viewer)",
        PERMISSIONS_CHECK__BODY_REQUIRED_RELATION
      )
    )
    .option("--body <json>", "Request body as JSON, .json file, or '-' for stdin")
    .addHelpText("after", CHECK_HELP)
    .action(async (opts) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const base = await resolveBody(opts.body);
        const body = mergeBodyWithFlags(base, {
          resourceType: opts.resourceType,
          resourceId: opts.resourceId,
          requiredRelation: opts.requiredRelation
        });
        const result = await client.v1.permissions.permissionsCheck(
          asRequestBody<V1.PermissionsCheckBody>(body)
        );
        if (!result.hasAccess) {
          // `remote-error`: the request was accepted and the answer is "no". The
          // caller's next move is a grant, never a different command line.
          process.exitCode = reportFailure(
            "remote-error",
            `No access: the caller does not hold ${String(body.requiredRelation ?? "viewer")} on ` +
              `${String(body.resourceType)} ${String(body.resourceId)} ` +
              `(highest relation held: ${result.userRelation ?? "none"}).`,
            "Ask someone who holds owner on the resource to run `nexus permissions grant`."
          );
          return;
        }
        printRecord(result, [
          { key: "hasAccess", label: "Access", format: () => "allowed" },
          {
            key: "userRelation",
            label: "Relation",
            format: () => result.userRelation ?? "— (reached through an open resource type)"
          }
        ]);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists — see `bindCommand`.
  bindCommand(check, PERMISSIONS_CHECK_CONTRACT);
}
