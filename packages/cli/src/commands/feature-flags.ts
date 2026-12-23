import type { Command } from "commander";

import { createClient } from "../client";
import { handleError } from "../errors";
import { printEnvelope, printTable } from "../output";

const FEATURE_FLAGS_SHOW_HELP = `
Examples:
  $ nexus feature-flags show
  $ nexus feature-flags show --json

Notes:
  ENABLED=false MEANS THE FEATURE'S ROUTES REFUSE YOU. Hide it rather than
  call it.
  THE ANSWER IS YOURS, NOT ONLY YOUR ORGANIZATION'S: your own user override
  wins over the organization's, which wins over the global default — a key
  reads with its owning user's overrides.
  Needs the "platform:read" scope.`;

/** `nexus feature-flags` — the feature flags in force for the caller. */
export function registerFeatureFlagsCommands(program: Command): void {
  const featureFlags = program
    .command("feature-flags")
    .description("Read the feature flags in force for you and your organization");

  featureFlags
    .command("show")
    .description("Show every feature flag and whether it is on for you")
    .addHelpText("after", FEATURE_FLAGS_SHOW_HELP)
    .action(async () => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result = await client.featureFlags.read();

        printEnvelope(result, () =>
          printTable(
            Object.entries(result.flags).map(([flag, enabled]) => ({ flag, enabled })),
            [
              { key: "flag", label: "FLAG", width: 40 },
              { key: "enabled", label: "ENABLED", width: 8 }
            ]
          )
        );
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
}
