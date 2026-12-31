/**
 * THE GATE between a generated `client.v1` method and a HAND-WRITTEN command.
 *
 * `v1-routes-reach-the-cli.test.ts` proves every Public API v1 route has a
 * `nexus v1 <domain> <operation>` leaf. That namespace is generated, prints the
 * route's raw JSON and takes the request as `--body`, so it is the floor: a
 * route reachable ONLY there has no flags shaped for a person, no table, no
 * confirmation and no help checked against the backend. Nothing held the
 * hand-written commands to the contract until this file, so a route could ship
 * on the server, in `client.v1`, and in `nexus v1`, and still have no command a
 * person would find.
 *
 * `../../src/sdk-methods-reach-the-cli.test.ts` is the same rule over the
 * HAND-WRITTEN SDK resources. This is that rule over the GENERATED surface.
 *
 * ── What counts as reached ──────────────────────────────────────────────────
 *
 * The POPULATION is `V1_ROUTE_COMMANDS`, one entry per contract route naming its
 * `client.v1` resource and method — the table `v1-routes-reach-the-cli.test.ts`
 * already holds to the contract. A method counts as reached by hand-written
 * source (`src/`, minus generated files, specs and the generated namespace
 * `src/commands/v1/`) when ANY of these holds:
 *
 *   1. that source calls the method on its own receiver,
 *      `client.v1.<resource>.<method>(`;
 *   2. that source sends the route itself — `"GET", \`/path/${id}\``;
 *   3. a hand-written SDK resource method sends the route, and that method is
 *      called on ITS resource's receiver — the sibling gate's rule.
 *
 * Arms 1 and 3 match a call on its receiver, never a bare method name
 * (`../../src/sdk-resource-receivers.ts`): a bare `.create(` would reach
 * `apiKeyConnections.apiKeyConnectionCreate` through its twin
 * `apiKeyConnections.create` with no command calling either.
 *
 * A method that is none of the three is accounted for only by a row: in
 * {@link V1_METHODS_WITHOUT_A_HAND_WRITTEN_COMMAND} here, or — when a
 * hand-written SDK method sends the same route — by that twin's row in
 * `SDK_METHODS_WITHOUT_A_CLI_COMMAND`, which already carries the decision. One
 * decision, one row: closing the twin's gap clears both gates.
 *
 * ── Its ceiling ─────────────────────────────────────────────────────────────
 *
 * A route a command sends through a constant path, or with the full
 * `/api/public/v1` prefix, is not seen by arm 2 — those rows say so by name.
 * A resource first bound to a local is not followed by arms 1 and 3, and reads
 * as a gap. This catches the route with NO hand-written door at all, and
 * claims nothing beyond it.
 */
import { eachOrRefuse } from "@nexusgpt/types-testing/each-or-refuse";
import { shrinkOnlyLedger } from "@nexusgpt/types-testing/shrink-only-ledger";
import { describe, expect, it } from "vitest";

import { V1_ROUTE_COMMANDS } from "../../src/commands/v1/generated/index.generated";
import type { V1RouteCommand } from "../../src/commands/v1/route-command";
import { SDK_METHODS_WITHOUT_A_CLI_COMMAND } from "../../src/sdk-methods-without-a-cli-command.ledger";
import { calledOnReceiver, readSdkResourceReceivers } from "../../src/sdk-resource-receivers";
import {
  readCliSources,
  readSdkResourceMethods,
  routeCallPattern,
  type SdkResourceMethod
} from "../../src/sdk-resource-scan";
import { delegatesTo, readV1Mounts } from "./sdk-v1-delegation";

/**
 * `client.v1` methods no hand-written command reaches, on purpose or pending.
 * Each row says WHY — "unexposed" and "forgotten" look identical from here — and
 * a PENDING row says what would close it.
 *
 * Only rows for methods with NO hand-written SDK twin live here; a twin's row in
 * `SDK_METHODS_WITHOUT_A_CLI_COMMAND` covers its v1 method by itself.
 */
/**
 * PENDING, all fourteen for one reason: customer webhook endpoints and their deliveries are
 * behind the per-organization `OUTBOUND_WEBHOOKS` flag, which is off everywhere, and the service
 * they pass through has no production yet. `nexus v1 webhook-endpoints …` already reaches every
 * route. A hand-written `nexus webhooks` group, with contract-bound help and Examples, ships with
 * the change that opens the flag, as the public docs page does; that change deletes these rows.
 */
const WEBHOOKS_PENDING_THE_FLAG =
  "PENDING: dark behind OUTBOUND_WEBHOOKS; `nexus webhooks` ships with the change that opens it";

/**
 * PENDING, all five for one reason: the CLI moves to its own repository before its
 * hand-written commands are written, and the agent-memory group (`nexus memory …`, a
 * table of entries and an Examples block per schema verb) is built there.
 * `nexus v1 agent-memory …` already reaches every route. That command deletes these rows.
 */
const AGENT_MEMORY_PENDING_THE_GROUP =
  "PENDING: `nexus memory` is built in the CLI's own repository; `nexus v1 agent-memory` reaches it today";

const V1_METHODS_WITHOUT_A_HAND_WRITTEN_COMMAND: Record<string, string> = {
  "agentMemory.agentMemoryRead": AGENT_MEMORY_PENDING_THE_GROUP,
  "agentMemory.agentMemorySchemaList": AGENT_MEMORY_PENDING_THE_GROUP,
  "agentMemory.agentMemorySchemaDeclare": AGENT_MEMORY_PENDING_THE_GROUP,
  "agentMemory.agentMemorySchemaActivate": AGENT_MEMORY_PENDING_THE_GROUP,
  "agentMemory.agentMemorySchemaDeactivate": AGENT_MEMORY_PENDING_THE_GROUP,
  "webhookEndpoints.webhookEventTypeList": WEBHOOKS_PENDING_THE_FLAG,
  "webhookEndpoints.webhookEndpointCreate": WEBHOOKS_PENDING_THE_FLAG,
  "webhookEndpoints.webhookEndpointList": WEBHOOKS_PENDING_THE_FLAG,
  "webhookEndpoints.webhookEndpointGet": WEBHOOKS_PENDING_THE_FLAG,
  "webhookEndpoints.webhookEndpointUpdate": WEBHOOKS_PENDING_THE_FLAG,
  "webhookEndpoints.webhookEndpointDelete": WEBHOOKS_PENDING_THE_FLAG,
  "webhookEndpoints.webhookEndpointEnable": WEBHOOKS_PENDING_THE_FLAG,
  "webhookEndpoints.webhookEndpointDisable": WEBHOOKS_PENDING_THE_FLAG,
  "webhookEndpoints.webhookEndpointRotateSecret": WEBHOOKS_PENDING_THE_FLAG,
  "webhookEndpoints.webhookDeliveryList": WEBHOOKS_PENDING_THE_FLAG,
  "webhookEndpoints.webhookDeliveryGet": WEBHOOKS_PENDING_THE_FLAG,
  "webhookEndpoints.webhookDeliveryReplay": WEBHOOKS_PENDING_THE_FLAG,
  "webhookEndpoints.webhookEndpointReplay": WEBHOOKS_PENDING_THE_FLAG,
  "webhookEndpoints.webhookEndpointTest": WEBHOOKS_PENDING_THE_FLAG,
  // REACHED, invisibly to this scan. `nexus mcp` speaks JSON-RPC through
  // `src/util/mcp-rpc.transport.ts`, which names the path as a constant.
  "mcp.mcpRpc": "reached by `nexus mcp` through a constant path the text scan cannot follow",
  // REACHED, invisibly to this scan. `nexus apps register-as-tool` sends the
  // route with its full `/api/public/v1` prefix, which arm 2 does not match.
  "vibe.vibeRegisterAppAsTool":
    "reached by `nexus apps register-as-tool` with the full /api/public/v1 prefix",
  // REACHED the same way. `nexus apps git-project clone` and `pull` ask for the
  // pass when the caller may not push, through a path held in a constant.
  "vibe.vibeGetGitProjectCopyAccess":
    "reached by `nexus apps git-project clone` and `pull` with the full /api/public/v1 prefix",
  // REACHED THROUGH A TWIN ROUTE. Every `nexus apps` command speaks to the tenant
  // Vibe API (`/api/vibe/...`, `util/tenant-http`) with the same org API key, and
  // each of these v1 routes runs the same use case as its tenant twin. The v1
  // routes exist for SDK and MCP callers; the CLI's door is the tenant one.
  // What would close a row: the `apps` namespace moving onto `client.v1.vibe`.
  "vibe.vibeListApps": "reached by `nexus apps list` through the tenant twin GET /api/vibe/apps",
  "vibe.vibeGetApp": "reached by `nexus apps get` through the tenant twin GET /api/vibe/apps/:id",
  "vibe.vibeQuoteAppSize":
    "reached by `nexus apps update <size flags>`: without --confirm-price it prints the quote and changes nothing",
  "vibe.vibeResizeApp":
    "reached by `nexus apps update --confirm-price` through the tenant twin PATCH /api/vibe/apps/:id",
  "vibe.vibeGetSpendCeiling":
    "reached by `nexus apps spend-ceiling get` through the tenant twin GET /api/vibe/spend-ceiling",
  "vibe.vibeSetSpendCeiling":
    "reached by `nexus apps spend-ceiling set` through the tenant twin PUT /api/vibe/spend-ceiling",
  "vibe.vibeClearSpendCeiling":
    "reached by `nexus apps spend-ceiling clear` through the tenant twin DELETE /api/vibe/spend-ceiling",
  // A toolchain consumes these, never a person: they serve the skill bundles an
  // installer downloads and checks for.
  "claudeCodeSkills.claudeCodeSkillExists": "a toolchain's probe, not a terminal verb",
  "claudeCodeSkills.claudeCodeSkillDownload": "a toolchain's download, not a terminal verb",
  // The route exists for a caller with NO credential. `HttpClient` always sends
  // the org key the CLI holds, so a command would defeat the route's purpose.
  "deployments.deploymentAnonymousChatSessionCreate":
    "a no-credential route; the CLI always sends its org key",
  // Mints a browser voice session. Whether its credential shape matches the
  // anonymous chat route's is unestablished, and a terminal holds no audio.
  "deployments.deploymentVoiceSessionCreate":
    "mints a browser voice session; no terminal use is established",
  // Mints the one-use token a BROWSER opens a live call's audio socket with. It is
  // spent within a minute, by a WebSocket client that plays sound; a terminal is neither.
  "calls.callListenCreate": "mints a browser's live-listen credential; a terminal plays no audio"
};

/**
 * The ledger's size, held so a new row has to move it. Lower it with every row
 * that comes out; never raise it to admit a method that simply has no command.
 */
const LEDGER_CEILING = 34;

/** Everything one accounting needs, so the planted control can feed its own. */
interface ReachInput {
  readonly population: readonly V1RouteCommand[];
  readonly cliSources: readonly string[];
  readonly sdkMethods: readonly SdkResourceMethod[];
}

/** `src/commands/v1/` is the generated namespace — the floor, never the door. */
const isGeneratedNamespace = (relative: string): boolean => relative.startsWith("commands/v1/");

function realInput(): ReachInput {
  return {
    population: V1_ROUTE_COMMANDS,
    cliSources: readCliSources(isGeneratedNamespace),
    sdkMethods: readSdkResourceMethods()
  };
}

const qualifiedOf = (entry: V1RouteCommand): string => `${entry.sdkResource}.${entry.sdkMethod}`;

/** The population's entry for one v1 method; throws when the contract no longer carries it. */
function entryFor(population: readonly V1RouteCommand[], qualified: string): V1RouteCommand {
  const entry = population.find((e) => qualifiedOf(e) === qualified);
  if (!entry) throw new Error(`${qualified} left the contract — re-point this control`);
  return entry;
}

/** Hand-written resource → its receiver off the client (`agents.tools`). */
const RECEIVERS = readSdkResourceReceivers();

/** `client.v1.<resource>` → the generated class mounted there. */
const V1_MOUNTS = readV1Mounts();

/** How each v1 method stands: reached, or the hand-written twins that send its route. */
function accountFor(input: ReachInput): Map<string, { reached: boolean; twins: string[] }> {
  const called = calledOnReceiver(input.cliSources, RECEIVERS.values());
  const calledOnItsResource = (m: SdkResourceMethod): boolean => {
    const receiver = RECEIVERS.get(m.resource);
    return receiver !== undefined && called(receiver, m.method);
  };
  const verdicts = new Map<string, { reached: boolean; twins: string[] }>();
  for (const entry of input.population) {
    const route = routeCallPattern(entry.method, entry.path);
    const v1Class = V1_MOUNTS.get(entry.sdkResource);
    const senders = input.sdkMethods.filter(
      (m) => route.test(m.body) || delegatesTo(m, v1Class, entry.sdkMethod)
    );
    const reached =
      called(`v1.${entry.sdkResource}`, entry.sdkMethod) ||
      input.cliSources.some((source) => route.test(source)) ||
      senders.some(calledOnItsResource);
    verdicts.set(qualifiedOf(entry), {
      reached,
      twins: [...new Set(senders.map((m) => `${m.resource}.${m.method}`))]
    });
  }
  return verdicts;
}

/** Unreached methods no twin row already covers — what THIS ledger has to hold. */
function unaccounted(input: ReachInput): string[] {
  return [...accountFor(input)]
    .filter(([, { reached }]) => !reached)
    .filter(([, { twins }]) => !twins.some((twin) => twin in SDK_METHODS_WITHOUT_A_CLI_COMMAND))
    .map(([qualified]) => qualified)
    .sort();
}

const input = realInput();
const verdicts = accountFor(input);

const gate = shrinkOnlyLedger<string>({
  population: "generated client.v1 methods with no hand-written command and no ledgered twin",
  findings: unaccounted(input),
  keyOf: (qualified) => qualified,
  ledgerKeys: Object.keys(V1_METHODS_WITHOUT_A_HAND_WRITTEN_COMMAND),
  ceiling: LEDGER_CEILING,
  remedy:
    "Add a hand-written command that calls the client.v1 method (contract-bound help, an " +
    "Examples block, then regenerate contract-help, the surface and the docs). If the " +
    "method is deliberately unexposed, add a row with the reason AND raise LEDGER_CEILING " +
    "in the same diff — a reviewer then argues with the row.",
  drainProofControl: {
    name: "every generated client.v1 method",
    keys: [...verdicts.keys()],
    floor: 500
  }
});

describe("every generated client.v1 method reaches a hand-written command", () => {
  it.each(eachOrRefuse(gate.checks, "the shrink-only ledger gate's own checks"))(
    "$name",
    ({ actual, expected, message }) => {
      expect(actual, message).toEqual(expected);
    }
  );

  it("keeps the ledger honest — every row names a v1 method that is still unreached", () => {
    const stale = Object.keys(V1_METHODS_WITHOUT_A_HAND_WRITTEN_COMMAND).filter(
      (qualified) => verdicts.get(qualified)?.reached !== false
    );
    expect(
      stale.sort(),
      "These rows name a method that no longer exists or now has a hand-written caller. " +
        "REMEDY: delete the row and lower LEDGER_CEILING by one."
    ).toEqual([]);
  });

  it("CONTROL: a direct client.v1 call is read as reached", () => {
    // `nexus analytics report runs` is the one caller. Delete that call and this reds.
    expect(verdicts.get("analyticsReports.analyticsReportListRuns")?.reached).toBe(true);
  });

  it("CONTROL: a route sent by a called hand-written SDK method is read as reached", () => {
    // `nexus ticket list --all-orgs` → `tickets.listAcrossOrganizations` → this route.
    const verdict = verdicts.get("tickets.ticketListAcrossOrganizations");
    expect(verdict?.twins).toContain("tickets.listAcrossOrganizations");
    expect(verdict?.reached).toBe(true);
  });

  it("CONTROL: a hand-written method that delegates to client.v1 is that route's twin", () => {
    // `phoneNumbers.release` is `return this.v1.phoneNumberRelease(id)` and sends no
    // route of its own. Drop the delegation arm from `senders` and this reds.
    const verdict = verdicts.get("phoneNumbers.phoneNumberRelease");
    expect(verdict?.twins).toEqual(["phoneNumbers.release"]);
    expect(verdict?.reached).toBe(true);
  });

  it("CONTROL: the generated namespace is not counted as a hand-written door", () => {
    const withNamespace = readCliSources().length;
    expect(
      withNamespace,
      "`src/commands/v1/` holds hand-written files too; excluding it must drop some"
    ).toBeGreaterThan(input.cliSources.length);
  });

  it("CONTROL: a namesake call on another resource does not reach a method through its twin", () => {
    // Reverting arm 3 to a bare method name makes `client.agents.create(` reach
    // `apiKeyConnections.apiKeyConnectionCreate` through its twin
    // `apiKeyConnections.create`, with no command calling either.
    const entry = entryFor(input.population, "apiKeyConnections.apiKeyConnectionCreate");
    const plant = (source: string) =>
      accountFor({ ...input, population: [entry], cliSources: [source] }).get(
        "apiKeyConnections.apiKeyConnectionCreate"
      );
    expect(plant("client.agents.create(body);")?.twins).toEqual(["apiKeyConnections.create"]);
    expect(plant("client.agents.create(body);")?.reached).toBe(false);
    // The positive twin of the arm above — a call on the right receiver reaches.
    expect(plant("client.apiKeyConnections.create(body);")?.reached).toBe(true);
  });

  it("CONTROL: a v1 method name on another v1 resource does not reach it", () => {
    // Reverting arm 1 to a bare method name makes a call on the wrong v1
    // receiver count; on the right one it must still reach.
    const entry = entryFor(input.population, "analyticsReports.analyticsReportListRuns");
    const plant = (source: string) =>
      accountFor({ ...input, population: [entry], cliSources: [source], sdkMethods: [] }).get(
        "analyticsReports.analyticsReportListRuns"
      )?.reached;
    expect(plant("client.v1.agents.analyticsReportListRuns(id);")).toBe(false);
    expect(plant("client.v1.analyticsReports.analyticsReportListRuns(id);")).toBe(true);
  });

  it("CONTROL: a planted method with no caller and no twin is reported, alone", () => {
    const planted: V1RouteCommand = {
      ...input.population[0],
      sdkResource: "planted",
      sdkMethod: "plantedRouteWithNoCommand",
      path: "/planted/no-such-route"
    };
    expect(unaccounted({ ...input, population: [planted] })).toEqual([
      "planted.plantedRouteWithNoCommand"
    ]);
  });
});
