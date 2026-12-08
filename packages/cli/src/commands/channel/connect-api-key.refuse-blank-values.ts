import { refuse } from "../../errors";

/**
 * `nexus channel connect-api-key` refuses a BLANK value for a flag it would
 * otherwise send — empty, or whitespace only — before anything goes on the wire.
 *
 * A blank here comes from a shell, not from a person: `--parent-connection-id
 * "$PARENT"` with `$PARENT` unset hands commander `""`, which is not
 * `undefined`. Sent as it is, it does three wrong things at once:
 *
 *   - it counts as a parent, so the missing-credentials refusal never fires;
 *   - `mergeBodyWithFlags` writes it over the same field from `--body`;
 *   - the server reads a blank `apiKeyConnectionId` as NO parent, so what was
 *     meant to be a child connection is stored as a top-level one, and the
 *     command reports success.
 *
 * This follows `deployment list --agent-id`, which refuses a blank for the same
 * reason — the server reads it as "absent", and absence means something else.
 * It deliberately does NOT follow `readString` (`util/body.fields.ts`), which
 * collapses `""` to `undefined`: that is right where absence ends in a stated
 * refusal anyway, and wrong here, where absence of a parent is a valid request
 * for a DIFFERENT resource.
 *
 * It is not done inside `mergeBodyWithFlags` either: several commands document
 * `""` as their clearing value (`analytics report update --recipients ""`,
 * `ticket update --labels ""`), so what a blank means is decided per field.
 *
 * `--name` and `--description` are refused for the same shell reason; for them
 * the cost is a blank written over `--body`'s own value.
 */
const BLANK_REFUSED_FLAGS = [
  {
    key: "parentConnectionId",
    flag: "--parent-connection-id",
    whenOmitted: "the connection is created top-level, not as a child"
  },
  {
    key: "name",
    flag: "--name",
    whenOmitted: "a verified service names the connection itself"
  },
  {
    key: "description",
    flag: "--description",
    whenOmitted: "the connection is stored with no description"
  }
] as const;

function isBlank(value: unknown): boolean {
  return typeof value === "string" && value.trim() === "";
}

/**
 * The refusal's exit code when a value is blank, or `null` when every value is
 * absent or carries text. `base` is the resolved `--body`: a blank
 * `apiKeyConnectionId` inside it satisfies the parent check exactly as the flag
 * does, so it is refused by the same rule — unless `--parent-connection-id`
 * supplies the parent, which then wins the merge.
 */
export function refuseBlankConnectApiKeyValues(
  opts: Readonly<Record<string, unknown>>,
  base: Readonly<Record<string, unknown>> | undefined
): number | null {
  for (const { key, flag, whenOmitted } of BLANK_REFUSED_FLAGS) {
    if (isBlank(opts[key])) {
      return refuse(
        `${flag} is empty. A shell variable that expanded to nothing passes an empty value.`,
        `Set the variable, or omit ${flag} — omitted, ${whenOmitted}.`
      );
    }
  }
  // Only when the flag is ABSENT. A blank flag was refused above, so a defined
  // flag here carries a real id, and `mergeBodyWithFlags` writes every
  // non-`undefined` flag over the body field — the body's blank never reaches
  // the wire, and refusing it would refuse a valid child create.
  if (opts.parentConnectionId === undefined && isBlank(base?.apiKeyConnectionId)) {
    return refuse(
      "apiKeyConnectionId in --body is empty. A shell variable that expanded to nothing passes an empty value.",
      "Set the variable, or drop apiKeyConnectionId from --body — omitted, the connection is created top-level, not as a child."
    );
  }
  return null;
}
