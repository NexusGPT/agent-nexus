import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printSuccess } from "../../output";
import { DEPLOYMENT_AVATAR_SESSION_END_CONTRACT } from "../deployment.contract.generated";
import { AVATAR_SESSION_END_NOTES } from "./copy/avatar-session-notes";

/**
 * `nexus deployment avatar-session-end` — stop a live video avatar session.
 *
 * No `--yes`: ending a session destroys nothing a caller can lose. It stops a
 * meter, it is idempotent, and the server answers the same for an id that names
 * nothing, so there is no question worth asking before it.
 */
export function registerDeploymentAvatarSessionEndCommand(
  deployment: Command,
  program: Command
): void {
  const leaf = deployment
    .command("avatar-session-end")
    .description("End a live video avatar session and stop its billing")
    .argument("<deployment-id>", "Deployment ID the session was started on")
    .argument("<session-id>", "The sessionId that `nexus deployment avatar-session` returned")
    .addHelpText("after", AVATAR_SESSION_END_NOTES)
    .action(async (deploymentId: string, sessionId: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result = await client.deployments.endAvatarSession(deploymentId, sessionId);
        printSuccess("Avatar session ended.", { sessionId: result.sessionId });
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  bindCommand(leaf, DEPLOYMENT_AVATAR_SESSION_END_CONTRACT);
}
