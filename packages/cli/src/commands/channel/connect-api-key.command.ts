import type { CreateApiKeyConnectionBody } from "@agent-nexus/sdk";
import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand, enumOption } from "../../contract-binding";
import { handleError, refuse } from "../../errors";
import { asRequestBody, mergeBodyWithFlags, resolveBody } from "../../util/body";
import { isJsonObject } from "../../util/is-json-object";
import {
  API_KEY_CONNECTION_CREATE__BODY_SERVICE,
  API_KEY_CONNECTION_CREATE_CONTRACT
} from "../channel.contract.generated";
import { parseCredentialPairs } from "./connect-api-key.credential-pairs";
import { printCreatedApiKeyConnection } from "./connect-api-key.print-connection";
import { refuseBlankConnectApiKeyValues } from "./connect-api-key.refuse-blank-values";
import { CONNECT_API_KEY_NOTES } from "./copy/connect-api-key-notes";

/** Commander collector for the repeatable `--credential key=value`. */
function collectCredential(value: string, previous: string[]): string[] {
  return [...previous, value];
}

/**
 * `nexus channel connect-api-key` — `POST /api-key-connections`, the
 * token-authenticated channel accounts (a Telegram or Slack bot, a Twilio
 * account) whose id `deployment create` takes as `apiKeyConnectionId`.
 *
 * The two refusals stay INSIDE the `.action(` body, under a chain that declares
 * `--body`, with `--body` in each message's first string literal: that is the
 * shape `test/unit/required-field-refusals-name-both-paths.ts` reads, and
 * `credential/connect.command.ts` carries the full reasoning.
 */
export function registerChannelConnectApiKeyCommand(channel: Command, program: Command): void {
  const connectApiKey = channel
    .command("connect-api-key")
    .description("Connect a token-authenticated channel account (Telegram, Slack bot, Twilio)")
    .addOption(
      enumOption(
        "--service <service>",
        "Service the credentials authenticate against",
        API_KEY_CONNECTION_CREATE__BODY_SERVICE
      ).makeOptionMandatory()
    )
    .option(
      "--credential <key=value>",
      "One credential field, e.g. botToken=<token> (repeatable)",
      collectCredential,
      []
    )
    .option("--name <name>", "Display name (default: the name the service reports)")
    .option("--description <text>", "Description")
    .option(
      "--parent-connection-id <id>",
      "Parent API key connection, for a child connection → apiKeyConnectionId"
    )
    .option("--body <json>", "Request body as JSON, .json file, or '-' for stdin")
    .addHelpText("after", CONNECT_API_KEY_NOTES)
    .action(async (opts) => {
      try {
        const pairs = parseCredentialPairs(opts.credential as string[]);
        if ("reason" in pairs) {
          process.exitCode = refuse(
            pairs.reason,
            "nexus channel connect-api-key --service TELEGRAM --credential botToken=<token>"
          );
          return;
        }

        const base = await resolveBody(opts.body);
        // Ahead of the parent check below: a blank parent would satisfy it.
        const blank = refuseBlankConnectApiKeyValues(opts, base);
        if (blank !== null) {
          process.exitCode = blank;
          return;
        }
        const fromBody = isJsonObject(base?.credentials) ? base.credentials : undefined;
        const flagged = Object.keys(pairs.credentials).length > 0;
        const parent = opts.parentConnectionId ?? base?.apiKeyConnectionId;
        if (fromBody === undefined && !flagged && parent === undefined) {
          process.exitCode = refuse(
            "credentials is required, as --credential key=value or inside --body. " +
              "Only a child connection (--parent-connection-id) is sent without its own.",
            "nexus channel connect-api-key --service TELEGRAM --credential botToken=<token>\n" +
              '  printf \'{"credentials":{"botToken":"%s"}}\' "$TOKEN" | ' +
              "nexus channel connect-api-key --service TELEGRAM --body -"
          );
          return;
        }

        const body = mergeBodyWithFlags(base, {
          service: opts.service,
          credentials: { ...fromBody, ...pairs.credentials },
          name: opts.name,
          description: opts.description,
          apiKeyConnectionId: opts.parentConnectionId
        });

        const client = createClient(program.optsWithGlobals());
        const connection = await client.apiKeyConnections.create(
          asRequestBody<CreateApiKeyConnectionBody>(body)
        );
        printCreatedApiKeyConnection(connection);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists.
  bindCommand(connectApiKey, API_KEY_CONNECTION_CREATE_CONTRACT);
}
