/** The CLI flag a v1 query field becomes, read off the SDK's rendering of its request type. */

import { BOOLEAN_QUERY_SPELLINGS } from "@nexusgpt/types/public-api-v1";

export type FlagKind =
  | { kind: "string" }
  | { kind: "number" }
  | { kind: "boolean" }
  | { kind: "date" }
  | { kind: "choice"; choices: string[] }
  | { kind: "list"; of: "string" | "number" }
  | { kind: "json" };

function stripNullish(text: string): string[] {
  return text
    .split("|")
    .map((part) => part.trim())
    .filter((part) => part !== "undefined" && part !== "null" && part !== "");
}

/** `BooleanQueryParamSchema`'s text spellings, as the SDK renders each literal. */
const BOOLEAN_SPELLINGS = new Set(BOOLEAN_QUERY_SPELLINGS.map((spelling) => `"${spelling}"`));

/** The CLI flag kind, read off the SDK's own rendering of the field's request type. */
export function flagKindOf(text: string): FlagKind {
  if (text.includes("\n") || text.includes("{")) return { kind: "json" };
  const parts = stripNullish(text);
  if (parts.length === 0) return { kind: "json" };
  if (parts.every((p) => /^"[^"]*"$/.test(p))) {
    return { kind: "choice", choices: parts.map((p) => p.slice(1, -1)) };
  }
  // `BooleanQueryParamSchema` renders as `boolean | "0" | "1" | "true" | "false"`.
  // A boolean flag parses `true`/`false` and refuses anything else, where a json
  // flag would accept `null` and silently drop the parameter.
  if (
    parts.includes("boolean") &&
    parts.every((p) => p === "boolean" || BOOLEAN_SPELLINGS.has(p))
  ) {
    return { kind: "boolean" };
  }
  if (parts.length === 1) {
    const [only] = parts;
    if (only === "string") return { kind: "string" };
    if (only === "number") return { kind: "number" };
    if (only === "boolean") return { kind: "boolean" };
    if (only === "Date") return { kind: "date" };
    const element =
      /^(?:readonly )?(\w+)\[\]$/.exec(only)?.[1] ?? /^\(([^)]*)\)\[\]$/.exec(only)?.[1];
    if (element === "string" || element === "number") return { kind: "list", of: element };
    if (element !== undefined && element.split("|").every((p) => /^"[^"]*"$/.test(p.trim()))) {
      return { kind: "list", of: "string" };
    }
  }
  if (parts.includes("string") && parts.every((p) => p === "string" || /^"[^"]*"$/.test(p))) {
    return { kind: "string" };
  }
  // `string | string[]` — a route accepting `?k=a,b` and `?k=a&k=b` alike. A
  // repeatable flag sends the second form, which every such schema accepts.
  if (parts.every((p) => p === "string" || p === "string[]" || p === "readonly string[]")) {
    return { kind: "list", of: "string" };
  }
  return { kind: "json" };
}
