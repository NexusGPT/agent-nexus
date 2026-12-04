import { InvalidArgumentError, Option } from "commander";

import type { V1QueryFlag } from "./route-command";

/**
 * A query key as a commander option, parsed to the type its flag kind names.
 *
 * Parsing here is only the COMMAND-LINE half: a string becomes the number,
 * boolean, date or JSON value the kind says. Whether that value is one the route
 * accepts is the contract's question, asked by `contract-input.ts` with the
 * route's own schema, so no range or format rule is restated here.
 */

function parseNumber(value: string): number {
  const n = Number(value);
  if (value.trim() === "" || Number.isNaN(n)) throw new InvalidArgumentError("Expected a number.");
  return n;
}

function parseBoolean(value: string): boolean {
  if (value === "true") return true;
  if (value === "false") return false;
  throw new InvalidArgumentError("Expected true or false.");
}

function parseDate(value: string): Date {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new InvalidArgumentError("Expected an ISO-8601 date.");
  return date;
}

function parseJson(value: string): unknown {
  try {
    const parsed: unknown = JSON.parse(value);
    return parsed;
  } catch {
    throw new InvalidArgumentError("Expected a JSON value.");
  }
}

function appendList<T>(parse: (v: string) => T): (value: string, previous: unknown) => T[] {
  return (value, previous) => [...(Array.isArray(previous) ? previous : []), parse(value)];
}

export function queryFlagOption(flag: V1QueryFlag): Option {
  const label = `Query \`${flag.key}\``;
  const type = flag.type;
  let option: Option;
  switch (type.kind) {
    case "string":
      option = new Option(`--${flag.flag} <value>`, label);
      break;
    case "number":
      option = new Option(`--${flag.flag} <number>`, label).argParser(parseNumber);
      break;
    case "boolean":
      option = new Option(`--${flag.flag} <true|false>`, label).argParser(parseBoolean);
      break;
    case "date":
      option = new Option(`--${flag.flag} <iso-date>`, label).argParser(parseDate);
      break;
    case "choice":
      option = new Option(`--${flag.flag} <value>`, label).choices([...type.choices]);
      break;
    case "list":
      option = new Option(`--${flag.flag} <value>`, `${label} (repeatable)`).argParser(
        type.of === "number" ? appendList(parseNumber) : appendList((v) => v)
      );
      break;
    case "json":
      option = new Option(`--${flag.flag} <json>`, `${label} (JSON)`).argParser(parseJson);
      break;
  }
  if (flag.required) option.makeOptionMandatory();
  return option;
}
