import type { Command } from "commander";

import { createClient } from "../../../client";
import { bindCommand } from "../../../contract-binding";
import { handleError } from "../../../errors";
import { printRecord } from "../../../output";
import { CHANNEL_CONNECTION_GET_CONTRACT } from "../../channel.contract.generated";

/** `nexus channel connection get` — one messaging connection, by the id `list` prints. */
export function registerChannelConnectionGetCommand(connection: Command, program: Command): void {
  const get = connection
    .command("get")
    .description("Show one messaging connection")
    .argument("<connection-id>", "Connection ID (from `channel connection list`)")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus channel connection get 11111111-1111-4111-8111-111111111111
  $ nexus channel connection get 11111111-1111-4111-8111-111111111111 --json

Notes:
  The same row "channel connection list" prints, read by its id:
  {id, name, description, accountSid, region, status, createdAt, updatedAt}.
  The auth token is never part of it.
  STATUS describes the Twilio account, not WhatsApp. Whether Meta is linked is
  not on this record — "nexus channel setup --type WHATSAPP" reports it.
  REGION IS FIXED AT CREATE, and every number bought afterwards lives there.
  It is null only on a connection whose stored credentials carry none.
  An id from another organization answers 404 exactly as an unknown id does.`
    )
    .action(async (connectionId: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result = await client.channels.getConnection(connectionId);
        printRecord(result);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists and after the hand-written prose.
  bindCommand(get, CHANNEL_CONNECTION_GET_CONTRACT);
}
