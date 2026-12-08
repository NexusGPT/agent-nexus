import { type Command, Option } from "commander";

import { handleError } from "../../errors";
import { emitDocument } from "../../output";
import { resolveBody } from "../../util/body";
import { confirmable, confirmDestructive } from "../../util/confirm";
import { createRawHttpClient } from "../api/_shared/raw-http-client";
import { chatSessionTokenFor } from "./chat-session-credential";
import { DEPRECATED_V1_ROUTE_HELP, isDeprecatedV1Route } from "./deprecated-routes";
import { queryFlagOption } from "./query-flag-option";
import type { V1RouteCommand } from "./route-command";
import { rememberV1Route } from "./route-registry";
import { routePath, sendV1Route } from "./send-v1-route";
import { confirmsBeforeActing } from "./v1-route-confirms";
import { v1RouteHelp } from "./v1-route-help";
import { refuseRawWithoutOutputUnderJson, writeRawResponse } from "./write-raw-response";

/**
 * Hang one generated route off its domain group as a `nexus v1` leaf.
 *
 * Everything route-specific comes from the generated entry: the positionals are
 * its path parameters, the flags are its query keys, `--body`/`--file` exist only
 * where the route takes them. The action collects them and `send-v1-route.ts`
 * builds and sends the request — so this file holds no knowledge of any
 * particular route.
 */

function positional(name: string): string {
  return `<${name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/_/g, "-")
    .toLowerCase()}>`;
}

function stringOption(values: Readonly<Record<string, unknown>>, key: string): string | undefined {
  const value = values[key];
  return typeof value === "string" ? value : undefined;
}

function stringList(values: Readonly<Record<string, unknown>>, key: string): string[] {
  const value = values[key];
  if (typeof value === "string") return [value];
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
}

/**
 * Every input the route takes, as a positional or an option on `leaf`. Returns
 * each query option's commander attribute → the contract's query key, which the
 * action reads back.
 */
function declareInputs(leaf: Command, entry: V1RouteCommand): ReadonlyMap<string, string> {
  for (const name of entry.pathParams) leaf.argument(positional(name), `Path \`:${name}\``);

  const keyOf = new Map<string, string>();
  for (const flag of entry.query?.flags ?? []) {
    const option = queryFlagOption(flag);
    keyOf.set(option.attributeName(), flag.key);
    leaf.addOption(option);
  }
  if (entry.query !== null && entry.query.flags === null) {
    leaf.option(
      "--query-json <json>",
      "Query parameters as a JSON object, a .json file path, or '-'"
    );
  }
  if (entry.body !== null) {
    const body = new Option(
      "--body <json>",
      "Request body as JSON, a .json file path, or '-' for stdin"
    );
    if (entry.body.required) body.makeOptionMandatory();
    leaf.addOption(body);
  }
  if (entry.upload !== null) {
    const file = new Option(
      entry.upload.multiple ? "--file <path...>" : "--file <path>",
      entry.upload.multiple ? "Files to upload (one or more)" : "The file to upload"
    ).makeOptionMandatory();
    leaf.addOption(file);
  }
  if (entry.result === "raw") {
    leaf.option("--output <file>", "Write the response body to a file instead of stdout");
  }
  return keyOf;
}

export function registerV1Route(group: Command, program: Command, entry: V1RouteCommand): Command {
  const confirms = confirmsBeforeActing(entry);
  const created = group
    .command(entry.operation)
    .description(`${entry.method} /api/public/v1${entry.path}`);
  const leaf = confirms ? confirmable(created) : created;
  const keyOf = declareInputs(leaf, entry);
  if (isDeprecatedV1Route(entry)) leaf.addHelpText("before", DEPRECATED_V1_ROUTE_HELP);
  leaf.addHelpText("after", v1RouteHelp(entry, confirms));

  leaf.action(async () => {
    try {
      const values: Readonly<Record<string, unknown>> = leaf.opts();
      const pathValues: Record<string, string> = {};
      entry.pathParams.forEach((name, i) => {
        const value = leaf.args[i];
        if (value !== undefined) pathValues[name] = value;
      });

      // A raw route under --json without --output is refused BEFORE anything is
      // asked or sent — see `refuseRawWithoutOutputUnderJson`.
      if (entry.result === "raw") refuseRawWithoutOutputUnderJson(stringOption(values, "output"));

      // ASK FIRST, before any input is read or any request leaves.
      if (confirms) {
        const question = `${entry.method} /api/public/v1${routePath(entry, pathValues)}? This cannot be undone.`;
        if (!(await confirmDestructive(question, { yes: values.yes === true }))) return;
      }

      const query: Record<string, unknown> = {};
      for (const [attribute, key] of keyOf) {
        if (values[attribute] !== undefined) query[key] = values[attribute];
      }
      const queryJson = stringOption(values, "queryJson");
      const result = await sendV1Route(createRawHttpClient(program.optsWithGlobals()), entry, {
        path: pathValues,
        query: queryJson === undefined ? query : ((await resolveBody(queryJson)) ?? {}),
        body: await resolveBody(stringOption(values, "body")),
        files: stringList(values, "file"),
        chatSessionToken: chatSessionTokenFor(entry)
      });
      if (result.kind === "raw") {
        await writeRawResponse(result.response, stringOption(values, "output"));
        return;
      }
      emitDocument(
        result.meta === undefined ? { data: result.data } : { data: result.data, meta: result.meta }
      );
    } catch (err) {
      process.exitCode = handleError(err);
    }
  });

  rememberV1Route(leaf, entry);
  return leaf;
}
