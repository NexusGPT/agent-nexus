/**
 * THE GATE between a Public API v1 route and a command that calls it.
 *
 * `client.v1` gives every v1 route a typed SDK method, generated from the
 * contract, so the SDK cannot fall behind the server. This is the same promise
 * for the terminal: every route has a `nexus v1` leaf, and a route added to the
 * contract with no leaf turns this red until the tables are regenerated.
 *
 * ── What it counts, and why there is no text scan anywhere in it ────────────
 *
 * The POPULATION is the contract itself — `loadV1Domains()`, the loader the SDK
 * generator uses, which refuses unless its domain files partition `ZPublicApiV1`
 * exactly. The REACHED set is read off the REAL command tree: the root program is
 * rebuilt with `registerNamespaces` — what the binary wires — and every leaf is
 * asked which route it calls through the registry `registerV1Route` writes at
 * registration. So a route counts as reached only when a leaf for it actually
 * REGISTERED; a table row a registrar skipped is a miss, not a hit.
 *
 * `sdk-methods-reach-the-cli.test.ts` is a different gate and stays: it holds the
 * hand-written SDK resources to a CLI caller, by name, with its own stated
 * ceiling. This one needs no name matching and claims more: every route, by the
 * contract's own key.
 */
import { Command } from "commander";
import { describe, expect, it } from "vitest";

import { loadV1Domains } from "../../../sdk/scripts/v1-codegen/contract-domains";
import { resetV1LeafScope, scopeV1LeavesToArgv } from "../../src/commands/v1/leaf-scope";
import { v1RouteOf } from "../../src/commands/v1/route-registry";
import { registerNamespaces } from "../../src/root-namespace-registrars";
import {
  applyBodySatisfiesRequired,
  findDeferredRequirements
} from "../../src/util/body-satisfies-required";

/**
 * The size the v1 contract had when this gate was written: 500 routes across 62
 * contract files. A FLOOR at the measured value, not a target — the contract
 * grows, and a new route raises the population past it without touching this
 * line. Falling below it means the loader or the walk stopped reaching what it
 * used to, OR routes were deleted from the contract; the second is a deliberate
 * contract change, and lowering this number in the same diff is then part of
 * making it.
 */
const POPULATION_FLOOR = 500;

/** Routes in `population` that no leaf in `reached` calls. Pure, so the planted control below can feed it. */
function uncovered(population: readonly string[], reached: ReadonlyMap<string, number>): string[] {
  return population.filter((route) => (reached.get(route) ?? 0) === 0).sort();
}

async function contractRoutes(): Promise<string[]> {
  return (await loadV1Domains()).flatMap((domain) => domain.descriptors.map((d) => d.name));
}

function walk(command: Command): Command[] {
  return [command, ...command.commands.flatMap(walk)];
}

/** Route name → how many registered leaves call it. */
function reachedRoutes(): Map<string, number> {
  const program = new Command();
  program.name("nexus").exitOverride();
  registerNamespaces(program);
  const reached = new Map<string, number>();
  for (const command of walk(program)) {
    const route = v1RouteOf(command);
    if (route !== undefined) reached.set(route, (reached.get(route) ?? 0) + 1);
  }
  return reached;
}

describe("every Public API v1 route reaches the CLI", () => {
  it("has a registered `nexus v1` leaf for every contract route", async () => {
    expect(
      uncovered(await contractRoutes(), reachedRoutes()),
      "These v1 routes have no CLI command. REMEDY: pnpm --filter @agent-nexus/cli run " +
        "gen:v1-commands — the tables under src/commands/v1/generated/ are stale. Do not " +
        "exempt a route here: a contract route the terminal cannot call is the defect this " +
        "gate exists to catch."
    ).toEqual([]);
  });

  it("registers no leaf for a route the contract does not declare", async () => {
    const population = new Set(await contractRoutes());
    expect(
      [...reachedRoutes().keys()].filter((route) => !population.has(route)).sort(),
      "A leaf calls a route the contract no longer has. REMEDY: regenerate; the generator " +
        "removes tables for routes that are gone."
    ).toEqual([]);
  });

  it("registers exactly one leaf per route", () => {
    expect(
      [...reachedRoutes()].filter(([, count]) => count !== 1).map(([route]) => route),
      "A route registered twice means two leaves call one route, and commander keeps only one " +
        "of any two same-named siblings."
    ).toEqual([]);
  });

  it("FLOOR: the population and the walk both reach the whole contract", async () => {
    const population = await contractRoutes();
    expect(
      population.length,
      "Fewer routes than the contract had when this gate was written. The loader is not " +
        "reaching the contract, or routes were deleted — see POPULATION_FLOOR."
    ).toBeGreaterThanOrEqual(POPULATION_FLOOR);
    expect(
      reachedRoutes().size,
      "Fewer reached routes than the floor. The walk is not reaching the registered tree, so " +
        "an empty `uncovered` above would mean nothing."
    ).toBeGreaterThanOrEqual(POPULATION_FLOOR);
  });

  it("CONTROL: a planted route with no leaf is reported, alone", async () => {
    const population = [...(await contractRoutes()), "PlantedRouteWithNoCommand"];
    expect(uncovered(population, reachedRoutes())).toEqual(["PlantedRouteWithNoCommand"]);
  });

  /**
   * A `nexus v1` leaf's JSON body and its query flags / `--file` are separate
   * slots of one request, so the deferred-requirement seam — which lets a body
   * key satisfy a mandatory flag of the same name — must never rewire one.
   * Asserted on the tree AFTER the seam has run, which is the state the binary
   * parses with.
   */
  it("keeps every v1 leaf's mandatory flags out of the body-satisfies-required seam", () => {
    const program = new Command();
    registerNamespaces(program);
    applyBodySatisfiesRequired(program);

    expect(
      findDeferredRequirements(program)
        .map((d) => d.command)
        .filter((command) => v1RouteOf(command) !== undefined)
        .map((command) => command.name()),
      "A v1 leaf entered the seam, so a body key could stand in for a query flag or --file."
    ).toEqual([]);

    const batch = walk(program).find((c) => v1RouteOf(c) === "WorkspaceUploadBatch");
    const mandatory = (batch?.options ?? []).filter((o) => o.mandatory).map((o) => o.long);
    expect(
      mandatory.sort(),
      "`v1 workspaces upload-batch` takes files AND a required fields body; both must stay " +
        "enforced by commander, before any request leaves."
    ).toEqual(["--body", "--file"]);
  });

  /**
   * The binary scopes `nexus v1` leaves to the domain its argv names
   * (`src/commands/v1/leaf-scope.ts`). Both directions matter: a scope that built
   * too little would refuse a real command, and a default that built less than
   * everything would shrink every gate's population — this one included.
   */
  it("scopes v1 leaves to the argv's domain, and defaults to the whole tree", () => {
    const leavesUnder = (argv: readonly string[] | null): string[] => {
      if (argv !== null) scopeV1LeavesToArgv(argv);
      try {
        const program = new Command();
        registerNamespaces(program);
        return walk(program)
          .map((c) => v1RouteOf(c))
          .filter((r): r is string => r !== undefined);
      } finally {
        resetV1LeafScope();
      }
    };
    const roles = leavesUnder(["v1", "roles", "get", "x"]);
    expect(roles.length, "`nexus v1 roles …` must build the roles domain").toBeGreaterThan(0);
    expect(roles.every((r) => r.startsWith("Role"))).toBe(true);
    expect(leavesUnder(["agent", "list"]), "a command line without `v1` builds no v1 leaf").toEqual(
      []
    );
    expect(leavesUnder(null).length, "the default must build every leaf").toBeGreaterThanOrEqual(
      POPULATION_FLOOR
    );
  });

  it("CONTROL: the walk is over the real tree, hand-written namespaces included", () => {
    const program = new Command();
    registerNamespaces(program);
    const names = program.commands.map((c) => c.name());
    expect(names).toContain("agent");
    expect(names).toContain("v1");
  });
});
