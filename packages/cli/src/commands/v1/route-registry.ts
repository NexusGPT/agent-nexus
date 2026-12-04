import type { Command } from "commander";

/**
 * WHAT A GENERATED `nexus v1` COMMAND IS — written once, at registration.
 *
 * `v1-routes-reach-the-cli.test.ts` builds the real command tree and reads the
 * route off every leaf, so it counts commands that actually REGISTERED, never rows
 * in a table that a registrar might have skipped. WeakMaps keyed on the `Command`
 * for the reason `contract-binding.registry.ts` gives: a gate builds a throwaway
 * tree per run, and a module-level array would carry one tree's leaves into the
 * next.
 */
export interface V1RouteMark {
  /** The contract descriptor — the `ZPublicApiV1` key. */
  readonly route: string;
  readonly method: string;
  /** Path relative to `/api/public/v1`. */
  readonly path: string;
}

const V1_ROUTES = new WeakMap<Command, V1RouteMark>();
const ROUTE_INDEXES = new WeakSet<Command>();

export function rememberV1Route(command: Command, mark: V1RouteMark): void {
  V1_ROUTES.set(command, mark);
}

export function v1RouteMarkOf(command: Command): V1RouteMark | undefined {
  return V1_ROUTES.get(command);
}

export function v1RouteOf(command: Command): string | undefined {
  return V1_ROUTES.get(command)?.route;
}

/**
 * Declare a namespace a ROUTE INDEX: its commands are generated one per route, so
 * its docs page lists them instead of repeating every `--help` screen.
 */
export function markRouteIndex(namespace: Command): void {
  ROUTE_INDEXES.add(namespace);
}

export function isRouteIndex(command: Command): boolean {
  return ROUTE_INDEXES.has(command);
}
