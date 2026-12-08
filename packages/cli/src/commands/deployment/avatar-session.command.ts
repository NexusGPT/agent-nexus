import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { color, printEnvelope, printRecord } from "../../output";
import { DEPLOYMENT_AVATAR_SESSION_CREATE_CONTRACT } from "../deployment.contract.generated";
import { AVATAR_SESSION_NOTES } from "./copy/avatar-session-notes";

/**
 * `nexus deployment avatar-session` — mint a voice session that is shown with a
 * live video avatar.
 *
 * 🔴 EVERY SUCCESSFUL RUN SPENDS MONEY: the video provider bills by the second
 * from the mint. So the human view ends with the exact command that stops it,
 * built from the ids this run produced, and the help leads with the cost.
 *
 * `--json` is the route's own response, untouched: `printEnvelope` emits the
 * object the SDK returned. The human view flattens `avatar` into dotted rows
 * because a nested object in one cell is unreadable, and that flattening never
 * reaches the document.
 */
export function registerDeploymentAvatarSessionCommand(
  deployment: Command,
  program: Command
): void {
  const leaf = deployment
    .command("avatar-session")
    .description("Start a voice session shown with a live video avatar (billed immediately)")
    .argument("<deployment-id>", "Deployment ID (must be an EMBED or API channel)")
    .addHelpText("after", AVATAR_SESSION_NOTES)
    .action(async (deploymentId: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const session = await client.deployments.createAvatarSession(deploymentId);

        printEnvelope(session, () => {
          const { avatar, ...relay } = session;
          printRecord({
            ...relay,
            "avatar.provider": avatar.provider,
            "avatar.serverUrl": avatar.serverUrl,
            "avatar.roomName": avatar.roomName,
            "avatar.avatarIdentity": avatar.avatarIdentity,
            "avatar.audioSampleRate": avatar.audioSampleRate,
            "avatar.maxDurationSeconds": avatar.maxDurationSeconds,
            "avatar.token": avatar.token
          });
          console.log();
          console.log(color.yellow("The video session is running and billed by the second."));
          console.log(
            color.dim(
              `End it with: nexus deployment avatar-session-end ${deploymentId} ${session.sessionId}`
            )
          );
        });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after the hand-written prose, so the generated reference lands
  // below the Notes.
  bindCommand(leaf, DEPLOYMENT_AVATAR_SESSION_CREATE_CONTRACT);
}
