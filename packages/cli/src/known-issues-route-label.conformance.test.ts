import { describe, expect, it } from "vitest";

import { cliRouteIds } from "./docs-artifacts";
import { isKnownIssuesRouteLabel } from "./known-issues-route-label.conformance";

/**
 * Every command's route id must be one the known-issues read end accepts, or no
 * `route:` label can ever reach that command. This is judged HERE, on the pull request
 * that adds the command, and never inside `pnpm build`: the public mirror builds the CLI
 * without the private `@nexusgpt/types` this check reads.
 */
describe("every command can carry a known-issues route label", () => {
  it("the predicate refuses an id the read end rejects", () => {
    expect(isKnownIssuesRouteLabel("workflow.node.test")).toBe(true);
    expect(isKnownIssuesRouteLabel("Workflow Node")).toBe(false);
    expect(isKnownIssuesRouteLabel("workflow..node")).toBe(false);
  });

  it("accepts the route id of every command", async () => {
    const routeIds = await cliRouteIds();

    expect(routeIds.length).toBeGreaterThan(0);
    expect(routeIds.filter((id) => !isKnownIssuesRouteLabel(id))).toEqual([]);
  });
});
