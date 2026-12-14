import type { Command } from "commander";

import { createClient } from "../../../client";
import { handleError } from "../../../errors";
import { printEnvelope, printTable } from "../../../output";

/** `nexus analytics report slack-channels` — returns the leaf so the registrar can bind it LAST. */
export function registerAnalyticsReportSlackChannelsCommand(
  report: Command,
  program: Command
): Command {
  return report
    .command("slack-channels")
    .description("List the channels a Slack deployment can deliver a report to")
    .argument("<deployment-id>", "Slack deployment ID")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus analytics report slack-channels 11111111-1111-4111-8111-111111111111
  $ nexus analytics report slack-channels 11111111-1111-4111-8111-111111111111 --json

Notes:
  Pass a channel ID from this list to "analytics report create" or
  "analytics report update" as the Slack delivery target.
  A deployment outside your organization answers 404.
  --json prints {"channels": [...]}, the route's own document.`
    )
    .action(async (deploymentId: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result =
          await client.v1.analyticsReports.analyticsReportListSlackChannels(deploymentId);
        printEnvelope(result, () =>
          printTable(result.channels, [
            { key: "id", label: "ID", width: 14 },
            { key: "name", label: "NAME", width: 40 },
            { key: "isPrivate", label: "PRIVATE", width: 7 }
          ])
        );
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
}
