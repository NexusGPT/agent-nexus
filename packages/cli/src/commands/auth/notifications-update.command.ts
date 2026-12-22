import type { UpdateNotificationPreferencesBody } from "@agent-nexus/sdk";
import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printRecord } from "../../output";
import { asRequestBody, resolveRequiredBody } from "../../util/body";
import { ME_NOTIFICATION_PREFERENCES_UPDATE_CONTRACT } from "../auth.contract.generated";
import { NOTIFICATION_TOGGLE_ROWS } from "./notification-toggle-rows";

/** `nexus auth notifications-update` */
export function registerAuthNotificationsUpdateCommand(auth: Command, program: Command): void {
  const update = auth
    .command("notifications-update")
    .description("Replace which notifications you receive in this organization, and where")
    .requiredOption("--body <json>", "Request body as JSON, .json file, or '-' for stdin")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus auth notifications --json > prefs.json   # edit, then:
  $ nexus auth notifications-update --body prefs.json
  $ nexus auth notifications-update --body '{"emailTarget":"CUSTOM_EMAIL","customEmail":"ops@acme.com", ...}'

Notes:
  Send every toggle (the field names "auth notifications" prints) and
  emailTarget: USER_EMAIL, ORGANIZATION_EMAIL or CUSTOM_EMAIL. customEmail is
  required with CUSTOM_EMAIL and dropped otherwise. vibeAppFailing,
  apiKeyOwnerDeparted and vibeSpendCeilingAlert keep their stored value when
  omitted. Read-only fields (id, userId, dates) in the body are ignored.`
    )
    .action(async (opts: { body: string }) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const body = await resolveRequiredBody(opts.body);
        const prefs = await client.me.updateNotificationPreferences(
          asRequestBody<UpdateNotificationPreferencesBody>(body)
        );
        printRecord(prefs, [
          { key: "emailTarget", label: "Email Target" },
          { key: "customEmail", label: "Custom Email" },
          ...NOTIFICATION_TOGGLE_ROWS
        ]);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists — see `bindCommand`.
  bindCommand(update, ME_NOTIFICATION_PREFERENCES_UPDATE_CONTRACT, {
    "Body.emailTarget":
      "Sent inside --body: the update replaces every toggle at once, so the whole " +
      "preference set travels as one document rather than one flag per field"
  });
}
