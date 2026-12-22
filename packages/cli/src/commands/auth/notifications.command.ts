import type { Command } from "commander";

import { createClient } from "../../client";
import { handleError } from "../../errors";
import { printRecord } from "../../output";
import { NOTIFICATION_TOGGLE_ROWS } from "./notification-toggle-rows";

/** `nexus auth notifications` */
export function registerAuthNotificationsCommand(auth: Command, program: Command): void {
  auth
    .command("notifications")
    .description("Show which notifications you receive in this organization, and where")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus auth notifications
  $ nexus auth notifications --json

Notes:
  These are YOUR preferences in the selected organization — the key's own user.
  A key that carries no user is refused with ACTOR_REQUIRED. "id" is null until
  the preferences are first saved; the values shown are then the defaults.
  Change them with "auth notifications-update".`
    )
    .action(async () => {
      try {
        const client = createClient(program.optsWithGlobals());
        const prefs = await client.me.notificationPreferences();
        printRecord(prefs, [
          { key: "emailTarget", label: "Email Target" },
          { key: "customEmail", label: "Custom Email" },
          ...NOTIFICATION_TOGGLE_ROWS
        ]);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
}
