import type { V1 } from "@agent-nexus/sdk";
import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand, enumOption } from "../../contract-binding";
import { handleError } from "../../errors";
import { printEnvelope, printSuccess } from "../../output";
import { confirmable, confirmDestructive } from "../../util/confirm";
import {
  PERMISSIONS_UPDATE_ORG_SETTINGS__BODY_DEFAULT_RESOURCE_VISIBILITY,
  PERMISSIONS_UPDATE_ORG_SETTINGS_CONTRACT
} from "../permissions.contract.generated";
import { formatVisibilityMap } from "./_shared/visibility";

const UPDATE_ORG_SETTINGS_HELP = `
Examples:
  $ nexus permissions update-org-settings --visibility closed
  $ nexus permissions update-org-settings --visibility open --yes

Notes:
  THIS IS THE ORGANIZATION-WIDE DEFAULT, FOR EVERY TYPE AT ONCE. "closed" hides
  every resource that no grant names, across every type that carries no
  override of its own. "permissions set-visibility" moves ONE type and is the
  narrower tool.

  --yes IS REQUIRED IN A SCRIPT. With no terminal to answer on, this REFUSES
  and exits non-zero rather than acting.

  Types the system pins closed do not move either way. Read the "Effective"
  line this prints, never the value you sent — it is what the organization
  now resolves to.

  Needs the org:admin role and, for an API key, the
  org_permission_settings:write scope.`;

/** `nexus permissions update-org-settings` */
export function registerPermissionsUpdateOrgSettingsCommand(
  permissions: Command,
  program: Command
): void {
  const updateOrgSettings = confirmable(permissions.command("update-org-settings"))
    .description("Set the organization's default visibility for every resource type")
    .addOption(
      enumOption(
        "--visibility <value>",
        "Default visibility for every non-pinned resource type",
        PERMISSIONS_UPDATE_ORG_SETTINGS__BODY_DEFAULT_RESOURCE_VISIBILITY
      ).makeOptionMandatory()
    )
    .addHelpText("after", UPDATE_ORG_SETTINGS_HELP)
    .action(async (opts: { visibility: "open" | "closed"; yes?: boolean }) => {
      try {
        // No `--body`: the route takes this one field, and the flag's name is not
        // the field's, so a body could not satisfy the mandatory flag anyway.
        const body: V1.PermissionsUpdateOrgSettingsBody = {
          defaultResourceVisibility: opts.visibility
        };
        const question =
          `Set the organization's default visibility to ${body.defaultResourceVisibility} ` +
          "for every resource type without an override?";
        if (!(await confirmDestructive(question, opts))) return;

        const client = createClient(program.optsWithGlobals());
        const settings = await client.v1.permissions.permissionsUpdateOrgSettings(body);
        printEnvelope(settings, () =>
          printSuccess("Default visibility updated.", {
            default: settings.defaultResourceVisibility,
            effective: formatVisibilityMap(settings.effectiveVisibilityByType)
          })
        );
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists — see `bindCommand`.
  bindCommand(updateOrgSettings, PERMISSIONS_UPDATE_ORG_SETTINGS_CONTRACT);
}
