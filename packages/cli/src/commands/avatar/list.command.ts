import type { Command } from "commander";

import { createClient } from "../../client";
import { handleError } from "../../errors";
import { color, printEnvelope, printTable } from "../../output";

const LIST_HELP = `
Examples:
  $ nexus avatar list
  $ nexus avatar list --json

Notes:
  THESE ARE THE AVATARS IN YOUR ORGANIZATION'S OWN RUNWAY PROJECT, read live
  from Runway with the key in your vault on every run. Nothing is stored, so an
  avatar created in Runway a minute ago is already here.
  ID IS WHAT A DEPLOYMENT TAKES. Put it in the deployment's settings as
  {"avatarSettings":{"avatar":{"type":"custom","avatarId":"<ID>"}}}; see
  "nexus deployment update --help".
  ONLY A "READY" AVATAR CAN RENDER A CALL. Any other STATUS is Runway's own
  word for an avatar that is still processing or has failed.
  imageUrl (in --json) IS A SHORT-LIVED SIGNED LINK for showing a picker. It
  expires; never store it.
  NOT PAGINATED. It is one Runway project, read whole.
  IT FAILS UNTIL BOTH KEYS ARE STORED. With no usable Runway or LiveKit key in
  the vault it answers 424 AVATAR_PROVIDER_NOT_CONFIGURED and exits non-zero,
  and the message names which key is missing. Both are checked before anything
  is listed, because a call needs both. Store them with "nexus vault set
  runway" and "nexus vault set livekit".
  A 502 means Runway did not return the list.
  Needs the deployments:read scope.`;

/**
 * `nexus avatar list`
 *
 * NOT bound to a contract, and it cannot be: `AvatarRunwayList` is
 * `GET /public/v1/avatars/runway` with no path parameter, no query and no
 * body, and it is the only descriptor this namespace calls. The generator
 * writes no module for a namespace whose every descriptor projects nothing, so
 * there is no constant for `bindCommand` to take. `ModelList` is the same
 * shape, and `commands/contract-help/blocked-descriptors.ts` records both.
 */
export function registerAvatarListCommand(avatar: Command, program: Command): Command {
  const leaf = avatar
    .command("list")
    .description("List the avatars in your organization's own Runway project")
    .addHelpText("after", LIST_HELP)
    .action(async () => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result = await client.avatars.listRunway();

        printEnvelope(result, () => {
          if (result.avatars.length === 0) {
            console.log("Your Runway project has no avatars.");
            console.log(color.dim("Create one in Runway; it appears here on the next run."));
            return;
          }

          printTable(
            result.avatars.map((entry) => ({
              id: entry.id,
              name: entry.name,
              status: entry.status
            })),
            [
              { key: "id", label: "ID", width: 40 },
              { key: "name", label: "NAME", width: 32 },
              { key: "status", label: "STATUS", width: 14 }
            ]
          );
        });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  return leaf;
}
