import { fieldIssues } from "./field-issues";
import { agreedIssues, BODY_FLAGS, type JudgedExample, routeName } from "./judged-command";
import type { ScanTally } from "./scan-tally";
import type { Violation } from "./violation";

/**
 * The object one body flag resolves to, when the example states it.
 *
 * 🚨 `-` IS THE MARKER, NEVER THE PAYLOAD. `JSON.parse("-")` throws, so reading the
 * raw value skips every stated stdin body without a field of it being put to a
 * schema, which is byte-for-byte what a clean one looks like. The document the
 * example states IS what the flag resolves to, so it is what R2 must judge.
 */
function statedPayload(raw: string, stdin: string | undefined): object | undefined {
  const source = raw === "-" ? stdin : raw;
  if (source === undefined) return undefined; // a document the example does not state
  let payload: unknown;
  try {
    payload = JSON.parse(source);
  } catch {
    return undefined; // a .json path, or a --body this command carries as plain text
  }
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) return undefined;
  return payload;
}

/**
 * R2 — every key in the example's own `--body` payload.
 *
 * Every issue kind, not only a format one: a `--body` payload reaches the
 * API verbatim, so a bad enum or a bad type in it is as real as a bad id.
 * This is the arm that catches `{"type":"conditional"}`.
 */
export function bodyFieldsAreAccepted(judged: JudgedExample, tally: ScanTally): Violation[] {
  const { command, example, flags, stdin } = judged;
  const violations: Violation[] = [];
  for (const [flag, raw] of flags) {
    if (!BODY_FLAGS.has(flag)) continue;
    const payload = statedPayload(raw, stdin);
    if (payload === undefined) continue;
    if (raw === "-") tally.stdinBodiesJudged++;
    for (const [key, value] of Object.entries(payload)) {
      const issues = agreedIssues(command.routes, (d) =>
        d.Body ? fieldIssues(d.Body, key, value) : []
      );
      for (const issue of issues) {
        violations.push({
          command: command.label,
          rule: "R2-body-field-refused",
          key: `R2 body.${key}`,
          detail: `${example}\n      -> ${routeName(command.routes)} Body refuses ${issue.text}`
        });
      }
    }
  }
  return violations;
}
