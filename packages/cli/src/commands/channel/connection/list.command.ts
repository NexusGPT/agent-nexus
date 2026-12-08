import type { Command } from "commander";

import { createClient } from "../../../client";
import { bindCommand } from "../../../contract-binding";
import { handleError } from "../../../errors";
import { printTable } from "../../../output";
import { CHANNEL_CONNECTION_LIST_CONTRACT } from "../../channel.contract.generated";

/** `nexus channel connection list` */
export function registerChannelConnectionListCommand(connection: Command, program: Command): void {
  const list = connection
    .command("list")
    .description("List messaging connections")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus channel connection list
  $ nexus channel connection list --json

Notes:
  An organization has at most one, so this is a zero- or one-row table. Its ID
  is the --connection-id every WhatsApp command below wants, and the argument
  "channel connection get" takes.
  Credentials are redacted server-side and never appear here.
  STATUS describes the Twilio account, not WhatsApp. Whether Meta is linked is
  not on this row at all — "nexus channel setup --type WHATSAPP" reports it.

  --json HERE IS A BARE ARRAY, not {data,meta}. jq '.data[]' selects nothing
  and does not error, so the miss reads as "no connection". Use jq '.[]'.`
    )
    .action(async () => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result = await client.channels.listConnections();
        const data = result;
        printTable(Array.isArray(data) ? data : [data], [
          { key: "id", label: "ID", width: 38 },
          { key: "name", label: "NAME", width: 20 },
          { key: "region", label: "REGION", width: 8 },
          { key: "status", label: "STATUS", width: 12 }
        ]);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists and after the hand-written prose.
  bindCommand(list, CHANNEL_CONNECTION_LIST_CONTRACT);
}
