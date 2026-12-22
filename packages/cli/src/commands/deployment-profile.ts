import type { Command } from "commander";

import { createClient } from "../client";
import { handleError } from "../errors";
import { printEnvelope, printTable } from "../output";

const DEPLOYMENT_PROFILE_SHOW_HELP = `
Examples:
  $ nexus deployment-profile show
  $ nexus deployment-profile show --json

Notes:
  THIS IS A PROPERTY OF THE DEPLOYMENT, NOT OF YOUR ORGANIZATION: every
  organization on this Nexus deployment gets the same answer.
  A FEATURE WITH OFFERED=false IS TURNED OFF HERE. Hide it rather than call
  it; its readiness then reads "unavailable".
  READINESS IS EMPTY WHEN A FEATURE IS OFFERED AND NO HEALTH CHECK REPORTS ON
  IT. That is not the same as unavailable.
  The table lists the features; --json carries the profile and every slot too.
  Needs the "platform:read" scope.`;

/** `nexus deployment-profile` — what this Nexus deployment offers. */
export function registerDeploymentProfileCommands(program: Command): void {
  const deploymentProfile = program
    .command("deployment-profile")
    .description("Read what this Nexus deployment offers: profile, vendors and feature state");

  deploymentProfile
    .command("show")
    .description("Show this deployment's profile and the state of each feature")
    .addHelpText("after", DEPLOYMENT_PROFILE_SHOW_HELP)
    .action(async () => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result = await client.deploymentProfile.read();

        printEnvelope(result, () =>
          printTable(result.features, [
            { key: "name", label: "FEATURE", width: 32 },
            { key: "slot", label: "SLOT", width: 20 },
            { key: "offered", label: "OFFERED", width: 8 },
            { key: "readiness", label: "READINESS", width: 12 }
          ])
        );
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
}
