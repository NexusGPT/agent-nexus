/**
 * How a v1 route is spelled on the command line: `nexus v1 <domain> <operation>`.
 *
 * The DOMAIN is the contract file stem (`analytics-reports`), because that is
 * what the SDK mounts as `client.v1.<domain>` — one command group per generated
 * resource class, so a reader holding either spelling can find the other.
 *
 * The OPERATION is the descriptor name with the leading words that spell the
 * domain removed, kebab-cased: `AnalyticsReportRunNow` under `analytics-reports`
 * is `run-now`. The strip is per DESCRIPTOR, never a prefix common to the whole
 * domain: `contract/roles.ts` mixes `RolesList` with `RoleJobTypesDelete`, so a
 * domain-wide common prefix is empty there and every operation would read
 * `roles-…`. Singular and plural are both accepted, because a descriptor names
 * one entity (`AgentWorkspaceAttach`) inside a file named for many
 * (`agent-workspaces`).
 *
 * Two descriptors that strip to the same operation inside one domain both keep
 * their FULL kebab name instead — deterministic, and neither wins by order. A
 * name that is still not unique after that, or that is `help`, is refused: a
 * commander tree with two leaves of one name registers the second silently and
 * the first becomes unreachable.
 */

function words(pascal: string): string[] {
  return (pascal.match(/[A-Z][a-z0-9]*|[0-9]+/g) ?? [pascal]).map((w) => w.toLowerCase());
}

function sameNoun(word: string, stem: string): boolean {
  if (word === stem) return true;
  if (`${word}s` === stem || word === `${stem}s`) return true;
  if (word.endsWith("y") && `${word.slice(0, -1)}ies` === stem) return true;
  return stem.endsWith("y") && `${stem.slice(0, -1)}ies` === word;
}

function kebab(parts: readonly string[]): string {
  return parts.join("-");
}

/** The operation name with the domain's own words stripped from the front. */
export function strippedOperation(descriptor: string, domainFile: string): string {
  const name = words(descriptor);
  const stem = domainFile.split("-");
  let k = 0;
  while (k < stem.length && k < name.length - 1 && sameNoun(name[k], stem[k])) k++;
  // A partial match is not a strip: `ChannelSetupGet` under `channels` strips
  // `channel`, but a descriptor matching only the first of two stem words keeps
  // that word — otherwise `agent-workspaces`' `AgentList…` would lose `agent`.
  if (k < stem.length && k > 0 && stem.length > 1) k = 0;
  return kebab(name.slice(k));
}

export function fullOperation(descriptor: string): string {
  return kebab(words(descriptor));
}

/**
 * Every operation name in one domain, keyed by descriptor.
 *
 * @throws when a name is reserved or two descriptors cannot be told apart.
 */
export function operationNames(
  domainFile: string,
  descriptors: readonly string[]
): Map<string, string> {
  const stripped = new Map(descriptors.map((d) => [d, strippedOperation(d, domainFile)]));
  const counts = new Map<string, number>();
  for (const op of stripped.values()) counts.set(op, (counts.get(op) ?? 0) + 1);

  const names = new Map<string, string>();
  for (const [descriptor, op] of stripped) {
    names.set(descriptor, (counts.get(op) ?? 0) > 1 ? fullOperation(descriptor) : op);
  }

  const seen = new Map<string, string>();
  for (const [descriptor, op] of names) {
    if (op === "help") {
      throw new Error(`${domainFile}: ${descriptor} would be named \`help\`, which commander owns`);
    }
    const prior = seen.get(op);
    if (prior !== undefined) {
      throw new Error(`${domainFile}: ${prior} and ${descriptor} are both named \`${op}\``);
    }
    seen.set(op, descriptor);
  }
  return names;
}
