/**
 * THE GATE between an SDK resource method and a command that can reach it.
 *
 * A Public API v1 endpoint arrives here in three steps — backend route, SDK
 * method, CLI command — and the third step is the one nothing checks. The first
 * two are typed against each other and guarded by
 * `packages/sdk/src/resources/multipart-routes-have-an-sdk-method.test.ts` and
 * `types-match-the-v1-contract.test.ts`. The third is a hand-written
 * `commander` registration that no type ever demands, so a feature can ship
 * complete on the server, complete in the SDK, and be unreachable from the
 * terminal — with `tsc`, ESLint and every suite green.
 *
 * `GET /public/v1/tickets/across-organizations` shipped that way and sat
 * unreachable for weeks. Its whole purpose is finding a ticket filed under
 * another organization before filing a duplicate, and the surface that files
 * tickets is this CLI, so the missing flag was the entire feature. Nobody
 * noticed, because the CLI kept answering `ticket list` perfectly — with one
 * organization's rows.
 *
 * ## Shape: an allowlist that has to shrink
 *
 * Every public method on every SDK resource must be CALLED somewhere in this
 * package's source, or be named in {@link SDK_METHODS_WITHOUT_A_CLI_COMMAND}
 * with the reason. Adding an SDK method and no command therefore fails until
 * someone writes down which of the two it is — a deliberate omission or the
 * defect above.
 *
 * The allowlist is checked in BOTH directions. An entry naming a method that no
 * longer exists, or one that has since gained a command, fails too: an
 * exemption list nobody prunes silently grows into a list of everything.
 *
 * The allowlist lives in `./sdk-methods-without-a-cli-command.ledger.ts` because a
 * second gate reads it: `test/unit/v1-methods-reach-a-hand-written-command.test.ts`
 * holds the GENERATED `client.v1` surface to the same rule, and a v1 route whose
 * hand-written twin is ledgered there inherits that row instead of repeating it.
 *
 * ## It scans text, and that bounds what it can prove
 *
 * A method counts as called only on ITS resource's receiver —
 * `client.apiKeyConnections.create(`, never any `.create(` —
 * `./sdk-resource-receivers.ts` owns the receiver map and the match. A
 * bare-name match lets `create`, `list`, `get`, `update` and `delete` on one
 * resource be "reached" by a call on another, so `apiKeyConnections.create`
 * reads as reached with no command calling it.
 *
 * It still proves a call site exists somewhere in `src/`, never that a
 * registered command reaches it; a resource first bound to a local reads as a
 * gap, never as a phantom reach.
 */
import { describe, expect, it } from "vitest";

import { SDK_METHODS_WITHOUT_A_CLI_COMMAND } from "./sdk-methods-without-a-cli-command.ledger";
import { calledOnReceiver, readSdkResourceReceivers } from "./sdk-resource-receivers";
import {
  PUBLIC_METHOD,
  readCliSources,
  readSdkResourceMethods as readSdkResourceMethodBodies
} from "./sdk-resource-scan";

/**
 * Resource name (`tickets`) → its public method names, de-duplicated so an
 * overload counts once. `./sdk-resource-scan.ts` owns the walk and why
 * `.conformance.` files are not resources.
 */
function readSdkResourceMethods(): Map<string, string[]> {
  const byResource = new Map<string, string[]>();
  for (const { resource, method } of readSdkResourceMethodBodies()) {
    const names = byResource.get(resource) ?? [];
    if (!names.includes(method)) names.push(method);
    byResource.set(resource, names);
  }
  return byResource;
}

const RECEIVERS = readSdkResourceReceivers();

/**
 * `(resource, method) → called on that resource's receiver`, over `sources`. A
 * resource with no receiver is never reached — a gap, never a phantom.
 */
function reachedIn(sources: readonly string[]): (resource: string, method: string) => boolean {
  const called = calledOnReceiver(sources, RECEIVERS.values());
  return (resource, method) => {
    const receiver = RECEIVERS.get(resource);
    return receiver !== undefined && called(receiver, method);
  };
}

/** Every SDK method no source calls on its own resource, sorted. Ledger rows NOT subtracted. */
function uncalledIn(sources: readonly string[]): string[] {
  const reached = reachedIn(sources);
  const uncalled: string[] = [];
  for (const [resource, methods] of readSdkResourceMethods()) {
    for (const method of methods) {
      if (!reached(resource, method)) uncalled.push(`${resource}.${method}`);
    }
  }
  return uncalled.sort();
}

const CLI_SOURCES = readCliSources();
const UNCALLED = uncalledIn(CLI_SOURCES);
const reachedByCli = reachedIn(CLI_SOURCES);

describe("every SDK resource method reaches the CLI", () => {
  it("has a caller for each SDK method, or a written reason it has none", () => {
    const unreachable = UNCALLED.filter(
      (qualified) => !(qualified in SDK_METHODS_WITHOUT_A_CLI_COMMAND)
    );

    expect(
      unreachable,
      "These SDK methods have no caller anywhere in the CLI, so the endpoint behind each is " +
        "unreachable from the terminal. REMEDY: add the command or flag that calls it — or, if " +
        "it is deliberately unexposed, add it to SDK_METHODS_WITHOUT_A_CLI_COMMAND with the " +
        "reason. Do not delete this assertion: a shipped-but-unreachable endpoint is the defect " +
        "it exists to catch."
    ).toEqual([]);
  });

  it("keeps the exemption list honest — every entry names a real, still-unexposed method", () => {
    const methodsByResource = readSdkResourceMethods();

    // Reads the SAME receiver-qualified verdict as the gate above. Reverting
    // this to `called.has(method)` makes the `me.get` row read stale — every
    // `.get(` on another resource (`client.agents.get(`) satisfies a bare name.
    const stale = Object.keys(SDK_METHODS_WITHOUT_A_CLI_COMMAND).filter((qualified) => {
      const [resource, method] = qualified.split(".");
      const exists = methodsByResource.get(resource)?.includes(method) ?? false;
      return !exists || !UNCALLED.includes(qualified);
    });

    expect(
      stale.sort(),
      "Each of these exemptions is no longer true — the method was renamed or removed, or it " +
        "now has a CLI caller. REMEDY: delete the entry. An exemption list nobody prunes grows " +
        "into a list of everything and the gate above stops gating."
    ).toEqual([]);
  });

  it("CONTROL: the scan reads the SDK's real resource tree", () => {
    const methodsByResource = readSdkResourceMethods();
    const total = [...methodsByResource.values()].reduce((sum, names) => sum + names.length, 0);

    expect(
      methodsByResource.size,
      "Far fewer resources than the SDK ships. The walk is not reaching the tree, so an empty " +
        "result above would mean nothing."
    ).toBeGreaterThan(20);
    expect(
      total,
      "Far fewer methods than the SDK ships. The method regex is broken, and a broken scan " +
        "satisfies the assertion above vacuously."
    ).toBeGreaterThan(200);
  });

  /**
   * The population, asserted directly. Without this the `.conformance.` exclusion
   * is one character from being dropped again, and the symptom would arrive as a
   * demand to expose a method nobody wrote.
   */
  it("CONTROL: the scan reads only RESOURCES, never a conformance helper", () => {
    const methodsByResource = readSdkResourceMethods();

    expect(
      [...methodsByResource.keys()].filter((name) => name.toLowerCase().includes("conformance")),
      "A .conformance.ts file entered the resource population. It is not a resource, and " +
        "PUBLIC_METHOD is a regex, so it contributes whatever sits at class-body indentation."
    ).toEqual([]);

    expect(
      [...methodsByResource.values()].flat(),
      "`for` is a keyword, not a method. Its presence means a non-class file is being parsed " +
        "as a resource."
    ).not.toContain("for");
  });

  it("CONTROL: the scan finds the method this gate was written for", () => {
    // Cross-org ticket listing is the worked example: it existed in the SDK
    // with no CLI flag. Both halves must be visible to this scan, or the gate
    // cannot see the very case that motivated it.
    expect(
      readSdkResourceMethods().get("tickets") ?? [],
      "The tickets resource did not parse. Check PUBLIC_METHOD against its current shape."
    ).toContain("listAcrossOrganizations");
    expect(
      reachedByCli("tickets", "listAcrossOrganizations"),
      "`nexus ticket list --all-orgs` no longer calls listAcrossOrganizations. The cross-org " +
        "search is gone and single-org results are silently back."
    ).toBe(true);
  });

  it("CONTROL: a private method is not counted as public surface", () => {
    // The gate would demand a CLI caller for internals otherwise, and the
    // pressure to relieve that is to widen the exemption list until it exempts
    // everything.
    const names = [
      ...`  private async hidden(): Promise<void> {}\n  async shown(): Promise<void> {}\n`.matchAll(
        PUBLIC_METHOD
      )
    ].map(([, name]) => name);

    expect(names, "The method regex is matching modifiers or private members.").toEqual(["shown"]);
  });

  it("CONTROL: a namesake on ANOTHER resource does not reach a method", () => {
    // Runs the gate's own accounting over a planted source. Reverting the
    // match to a bare method name (`.create(` anywhere) makes
    // `apiKeyConnections.create` count as reached via `client.agents.create(`.
    expect(uncalledIn(["client.agents.create(body);"])).toContain("apiKeyConnections.create");
  });

  it("CONTROL: a call on the method's own resource reaches it, line-broken or not", () => {
    // Deleting the `\s*` around the receiver's dots reds the second source —
    // the chain shape the formatter writes once a call outgrows its line.
    for (const source of [
      "client.apiKeyConnections.create(body);",
      "client\n  .apiKeyConnections\n  .create(body);"
    ]) {
      expect(uncalledIn([source]), source).not.toContain("apiKeyConnections.create");
    }
  });

  it("CONTROL: a nested receiver is told apart from the top-level one it ends in", () => {
    // `client.agents.tools` (agentTools) ends in `tools`, which is also
    // `client.tools` (toolDiscovery), and both declare `get`. Deleting the
    // look-behind in `receiverCallPattern` makes the first source reach
    // `toolDiscovery.get`; a hand-written receiver table that drops
    // `agents.tools` makes it miss `agentTools.get`.
    const nested = reachedIn(["client.agents.tools.get(agentId, toolId);"]);
    expect(nested("agentTools", "get")).toBe(true);
    expect(nested("toolDiscovery", "get")).toBe(false);

    const topLevel = reachedIn(["client.tools.get(toolId);"]);
    expect(topLevel("toolDiscovery", "get")).toBe(true);
    expect(topLevel("agentTools", "get")).toBe(false);
  });

  it("CONTROL: every SDK resource resolves to a receiver", () => {
    // A resource with no receiver can never be reached, so a broken derivation
    // would surface as every one of its methods demanding a command. Breaking
    // `RESOURCE_PROPERTY` empties the map and reds this before that.
    const unresolved = [...readSdkResourceMethods().keys()].filter((r) => !RECEIVERS.has(r));
    expect(unresolved, "these resources hang off no client property the scan can find").toEqual([]);
    expect(RECEIVERS.get("accessCards")).toBe("credentials.cards");
  });
});
