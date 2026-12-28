import type { Descriptor } from "./descriptors";
import type { FieldIssue } from "./field-issues";
import type { ParseOutcome } from "./parse-example";
import type { ExampleInvocation } from "./printed-help";
import type { TreeNode } from "./walk-tree";

/** One command as every rule sees it. */
export interface JudgedCommand {
  readonly node: TreeNode;
  /** `workflow node create` — the command path a caller types. */
  readonly label: string;
  readonly help: string;
  /** Every v1 route the command's own source reaches. Empty: the contract arm is blind here. */
  readonly routes: readonly Descriptor[];
  readonly invocations: readonly ExampleInvocation[];
}

/** One example commander accepted, on a command whose route resolved. */
export interface JudgedExample extends ExampleInvocation {
  readonly command: JudgedCommand;
  readonly flags: Map<string, string>;
  readonly outcome: Extract<ParseOutcome, { kind: "ok" }>;
}

/** Flags that carry a request body rather than a single field value. */
export const BODY_FLAGS: ReadonlySet<string> = new Set(["body", "data"]);

/**
 * A finding only when EVERY route this command can reach refuses the
 * value. One command's source often names more than one route — a read
 * before a write, a lookup before a mutation — and a text scan cannot say
 * which one an argument belongs to. Requiring consensus turns that
 * ambiguity into an abstention instead of into a coin flip.
 */
export function agreedIssues(
  routes: readonly Descriptor[],
  issuesFor: (route: Descriptor) => FieldIssue[]
): FieldIssue[] {
  const [first, ...others] = routes.map(issuesFor);
  if (first === undefined || first.length === 0) return [];
  return others.every((issues) => issues.length > 0) ? first : [];
}

/** The route a finding names, and how many others agreed. */
export function routeName(routes: readonly Descriptor[]): string {
  const name = routes[0]?.name ?? "";
  return routes.length === 1 ? name : `${name} (+${routes.length - 1} route(s))`;
}
