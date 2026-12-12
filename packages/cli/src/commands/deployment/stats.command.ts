import type { Command } from "commander";

import { createClient } from "../../client";
import { handleError } from "../../errors";
import { printRecord } from "../../output";

/** `nexus deployment stats` */
export function registerDeploymentStatsCommand(deployment: Command, program: Command): void {
  deployment
    .command("stats")
    .description("Get deployment statistics")
    .argument("<id>", "Deployment ID")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus deployment stats 11111111-1111-4111-8111-111111111111
  $ nexus deployment stats 11111111-1111-4111-8111-111111111111 --json

Notes:
  totalSessions AND totalMessages COUNT EVERY SESSION the deployment has had,
  however many. The sessions array below lists only the NEWEST 500, so on a
  busier deployment totalSessions is larger than the array's length.
  EMULATOR SESSIONS ARE NOT COUNTED, in either term. Testing a deployment
  through "nexus emulator" leaves these figures untouched — they are what real
  customers did. Use "nexus emulator session list" to see test traffic. There is
  no date range and no filter here; use "nexus analytics" for anything
  time-bounded or cross-deployment.

  THE RESPONSE CARRIES A THIRD KEY THE TWO COUNTERS ARE COMPUTED FROM:
  sessions, an array of {id, chatId, messageCount, updatedAt, createdAt},
  newest first, at most 500 of them. The two totals are counted over every
  session, not summed from this array, so they agree with it only while the
  deployment has 500 sessions or fewer. chatId is the "nexus conversation"
  id for that session, or null where the session produced no chat.`
    )
    .action(async (id: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const stats = await client.deployments.getStatistics(id);
        printRecord(stats);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
}
