import type { Descriptor } from "./descriptors";
import { type FieldIssue, fieldIssues, isIdFormatIssue } from "./field-issues";
import { camel } from "./flag-values";
import { agreedIssues, BODY_FLAGS, type JudgedExample, routeName } from "./judged-command";
import { isPlaceholder } from "./tokenize";
import type { Violation } from "./violation";

/** Flags that configure the CLI, never a request field. */
const META_FLAGS: ReadonlySet<string> = new Set([
  "json",
  "profile",
  "api-key",
  "base-url",
  "dashboard-url",
  "timeout",
  "auto-update",
  "no-auto-update",
  "yes",
  "force",
  "help",
  "version"
]);

/**
 * What a route says about one flag's id.
 *
 * The RAW string, never a coerced value. Guessing that `1.15` is a
 * number produced "expected string, received number" on four correct
 * examples; the CLI passes what the shell handed it. A field the schema
 * does not know yields no issue on that path, so an unmapped flag is
 * silent here rather than a false finding.
 */
function flagIdIssues(route: Descriptor, field: string, raw: string): FieldIssue[] {
  return [
    ...(route.Body ? fieldIssues(route.Body, field, raw) : []),
    ...(route.Params ? fieldIssues(route.Params, field, raw) : [])
  ].filter(isIdFormatIssue);
}

/** R3 — an id-shaped flag value the route's own schema refuses. */
export function flagIdsAreAccepted({ command, example, flags }: JudgedExample): Violation[] {
  const violations: Violation[] = [];
  for (const [flag, raw] of flags) {
    if (BODY_FLAGS.has(flag) || META_FLAGS.has(flag)) continue;
    if (isPlaceholder(raw)) continue;
    const field = camel(flag);
    for (const issue of agreedIssues(command.routes, (d) => flagIdIssues(d, field, raw))) {
      violations.push({
        command: command.label,
        rule: "R3-flag-id-refused",
        key: `R3 --${flag}=${raw}`,
        detail: `${example}\n      -> ${routeName(command.routes)} refuses ${issue.text}`
      });
    }
  }
  return violations;
}
