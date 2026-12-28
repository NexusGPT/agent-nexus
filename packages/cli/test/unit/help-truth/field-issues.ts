import type { ZodLike } from "./descriptors";

/** One refusal of one field: zod's own code, and the sentence a reader sees. */
export interface FieldIssue {
  readonly code: string;
  readonly text: string;
}

/**
 * Validate ONE field against a schema and report only that field's issues.
 *
 * Never the whole object: a command builds its body from `--body` MERGED with its
 * own flags, so a payload missing a field the flag supplies is correct and a
 * whole-object `safeParse` would call it a defect. Filtering to the key under
 * test asks the only question the help can answer — is THIS value, spelled THIS
 * way, one the route accepts.
 */
export function fieldIssues(schema: ZodLike, key: string, value: unknown): FieldIssue[] {
  const result = schema.safeParse({ [key]: value });
  if (result.success) return [];
  const error = result.error as {
    issues?: { path: (string | number)[]; code?: string; message: string }[];
  };
  return (error.issues ?? [])
    .filter((i) => i.path[0] === key)
    .map((i) => ({ code: i.code ?? "unknown", text: `${i.path.join(".")}: ${i.message}` }));
}

/**
 * Is this issue about the SHAPE OF AN IDENTIFIER — a UUID the route demands?
 *
 * The discriminator matters because the two sides of an example are not equally
 * readable. A key inside `--body '{…}'` reaches the API untouched, so ANY refusal
 * of it is a true finding. A FLAG value does not: this CLI splits `--labels a,b`
 * into an array, parses `--metadata k=v` into a record, expands
 * `--time-period 7d` into `last_7_days`, and reads `--parent-id null` as the root
 * sentinel. Judging a raw flag against the field's full schema therefore fires on
 * CORRECT help — 8 measured false findings in 55 before this narrowing.
 *
 * An id has no such transform anywhere in this CLI, so the format arm is the part
 * of a flag that can be judged from the outside. That is why the ENUM arm of the
 * brief's rule 3 is NOT shipped for flags: it is not statically decidable here,
 * and a gate that cries wolf is switched off within the day.
 */
export function isIdFormatIssue(issue: FieldIssue): boolean {
  return issue.code === "invalid_format" || /\buuid\b/i.test(issue.text);
}
