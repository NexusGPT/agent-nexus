import { describe, expect, it } from "vitest";

import { buildDocsArtifacts, MINIMUM_PLAUSIBLE_ROUTES } from "./docs-artifacts";
import { buildDocNamespaces } from "./docs-page.model";
import { GENERATED_MARKER, renderNamespacePage } from "./docs-page.render";

/**
 * The published `dist/docs-artifacts.json` is what the docs site and the backend's
 * route labels regenerate from once they stop reading this package's source. Every
 * arm compares it with the in-repo projection, so a page, a screen or a route id that
 * the artifact drops or rewrites is a red here rather than a silent gap there.
 */
describe("the docs artifacts the CLI publishes", () => {
  it("carry every namespace page exactly as the docs generator renders it", async () => {
    const [artifacts, namespaces] = await Promise.all([buildDocsArtifacts(), buildDocNamespaces()]);

    expect(artifacts.generatedMarker).toBe(GENERATED_MARKER);
    expect(artifacts.pages.map((page) => page.name)).toEqual(namespaces.map((ns) => ns.name));
    expect(artifacts.pages.map((page) => page.name)).toContain("agent");
    for (const [index, namespace] of namespaces.entries()) {
      const page = artifacts.pages[index];
      expect({ name: page?.name, page: page?.page, help: page?.help }).toEqual({
        name: namespace.name,
        page: renderNamespacePage(namespace),
        help: namespace.help
      });
    }
  });

  // No command is hidden today, so `hidden` is carried but not yet exercised by data.
  it("carry every screen with its hidden flag, none dropped", async () => {
    const [artifacts, namespaces] = await Promise.all([buildDocsArtifacts(), buildDocNamespaces()]);
    const screens = artifacts.pages.flatMap((page) => page.commands);
    const expected = namespaces.flatMap((ns) =>
      ns.commands.map((command) => ({
        path: command.path,
        hidden: command.hidden,
        help: command.help
      }))
    );

    expect(screens.length).toBeGreaterThan(0);
    expect(screens).toEqual(expected);
  });

  it("carry the route id of every command, sorted and unique", async () => {
    const { routeIds } = await buildDocsArtifacts();

    expect(routeIds.length).toBeGreaterThanOrEqual(MINIMUM_PLAUSIBLE_ROUTES);
    expect(routeIds).toContain("agent.list");
    expect(routeIds).toEqual([...new Set(routeIds)].sort());
  });

  it("carry the line that runs each command, keyed by its route id", async () => {
    const { routeIds, invocations } = await buildDocsArtifacts();

    expect(Object.keys(invocations)).toEqual(routeIds);
    expect(invocations["tracks.task.claim"]).toBe(
      "nexus tracks task claim <taskId> --agent <agentId>"
    );
    // MANDATORY options only: `--task <taskId>` takes a value and is optional, so it
    // stays out, while the two `requiredOption`s ride along.
    expect(invocations["tracks.diary.append"]).toBe(
      "nexus tracks diary append <trackId> --kind <kind> --body-text <text>"
    );
  });

  it("survive the JSON file they are shipped as", async () => {
    const artifacts = await buildDocsArtifacts();

    expect(JSON.parse(JSON.stringify(artifacts))).toEqual(artifacts);
  });
});
